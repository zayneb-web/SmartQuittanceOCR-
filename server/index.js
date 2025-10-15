import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Configuration de dotenv en premier
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });

console.log("Environment variables loaded:", {
  MAIL_HOST: process.env.MAIL_HOST,
  MAIL_PORT: process.env.MAIL_PORT,
  MAIL_USERNAME: process.env.MAIL_USERNAME ? "✓" : "✗",
  MAIL_PASSWORD: process.env.MAIL_PASSWORD ? "✓" : "✗",
  MAIL_FROM_ADDRESS: process.env.MAIL_FROM_ADDRESS ? "✓" : "✗",
});

import express from "express";
import bodyParser from "body-parser";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { createServer } from "http";
import { Server } from "socket.io";
import clientRoutes from "./src/routes/client.js";
import generalRoutes from "./src/routes/general.js";
import managementRoutes from "./src/routes/management.js";
import salesRoutes from "./src/routes/sales.js";
import authRoutes from "./src/routes/auth.js";
import licenseRoutes from "./src/routes/license.js";
import paymentRoutes from "./src/routes/payment.js";
import statisticsRoutes from "./src/routes/statistics.js";
import emailRoutes from "./src/routes/email.js";
import quittanceRoutes from "./src/routes/quittance.js";
import activityRoutes from "./src/routes/activity.js";
import notificationRoutes from "./src/routes/notifications.js";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";

const app = express();
const server = createServer(app);

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:3500"],
    credentials: true,
    methods: ["GET", "POST"],
  },
  pingTimeout: 60000,
  pingInterval: 25000,
  transports: ["websocket", "polling"],
  allowEIO3: true,
  maxHttpBufferSize: 1e8,
});

// Socket.IO connection handling
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join a room for notifications
  socket.on("join-notifications", (userId) => {
    socket.join(`user-${userId}`);
    console.log(`User ${userId} joined notifications room`);
  });

  // Handle disconnection
  socket.on("disconnect", (reason) => {
    console.log("User disconnected:", socket.id, "Reason:", reason);
  });

  // Handle errors
  socket.on("error", (error) => {
    console.error("Socket error:", error);
  });
});

// Make io available globally
global.io = io;

const swaggerDocument = YAML.load("./swagger.yaml");
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

/* CONFIGURATION */
app.use(express.json());
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use(morgan("common"));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:3500"],
    credentials: true,
  })
);
/* ROUTES */
app.use("/client", clientRoutes);
app.use("/general", generalRoutes);
app.use("/management", managementRoutes);
app.use("/api/management", managementRoutes); // Also register under /api for frontend compatibility
app.use("/sales", salesRoutes);
app.use("/auth", authRoutes);
app.use("/api/quittances", quittanceRoutes);
app.use("/api", licenseRoutes);
app.use("/api", paymentRoutes);
app.use("/api", statisticsRoutes);
app.use("/api/emails", emailRoutes);
app.use("/api", activityRoutes);
app.use("/api/notifications", notificationRoutes);
app.get("/test-notification", (req, res) => {
  if (global.io) {
    global.io.emit("notification", {
      type: "test",
      title: "Bienvenue !",
      message:
        "Ceci est une notification de test envoyée à tous les utilisateurs connectés.",
      data: {},
      timestamp: new Date(),
    });
    res.json({ success: true, message: "Notification envoyée !" });
  } else {
    res
      .status(500)
      .json({ success: false, message: "Socket.IO non initialisé" });
  }
});

// Socket.IO status endpoint for debugging
app.get("/socket-status", (req, res) => {
  res.json({
    socketIO: !!global.io,
    connectedClients: global.io ? global.io.engine.clientsCount : 0,
    serverTime: new Date().toISOString(),
    cors: {
      origin: ["http://localhost:3000", "http://localhost:3500"],
      credentials: true,
    },
  });
});

// Route de test pour simuler la réception d'un email
app.post("/test-email-received", (req, res) => {
  if (global.io) {
    const { userId, from, subject } = req.body;

    global.io.to(`user-${userId}`).emit("notification", {
      type: "email_received",
      title: "Nouvel email reçu",
      message: `Nouvel email de ${from}: ${subject}`,
      data: {
        emailId: "test-email-id",
        from: from,
        subject: subject,
      },
      timestamp: new Date(),
    });

    res.json({ success: true, message: "Notification d'email reçu envoyée !" });
  } else {
    res
      .status(500)
      .json({ success: false, message: "Socket.IO non initialisé" });
  }
});

/* MONGOOSE SETUP */
const PORT = process.env.PORT || 9000;

// MongoDB connection options
const mongooseOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
};

// Function to connect to MongoDB with retry
const connectWithRetry = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL, mongooseOptions);
    console.log("MongoDB connected successfully");

    // Start the server only after successful MongoDB connection
    server.listen(PORT, () => console.log(`Server Port: ${PORT}`));

    // Handle graceful shutdown
    const gracefulShutdown = async () => {
      console.log("Received shutdown signal");
      server.close(async () => {
        console.log("HTTP server closed");
        try {
          await mongoose.connection.close();
          console.log("MongoDB connection closed");
          process.exit(0);
        } catch (err) {
          console.error("Error during shutdown:", err);
          process.exit(1);
        }
      });
    };

    // Listen for termination signals
    process.on("SIGTERM", gracefulShutdown);
    process.on("SIGINT", gracefulShutdown);

    /* ONLY ADD DATA ONE TIME */
    // AffiliateStat.insertMany(dataAffiliateStat);
    // OverallStat.insertMany(dataOverallStat);
    // Product.insertMany(dataProduct);
    // ProductStat.insertMany(dataProductStat);
    // Transaction.insertMany(dataTransaction);
    // User.insertMany(dataUser);
  } catch (error) {
    console.error("MongoDB connection error:", error);
    console.log("Retrying connection in 5 seconds...");
    setTimeout(connectWithRetry, 5000);
  }
};

// Initial connection attempt
connectWithRetry();

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Promise Rejection:", err);
  // Don't exit the process, let it continue running
});
