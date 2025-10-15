import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Proxy configuration
const expressServiceProxy = createProxyMiddleware({
  target: process.env.EXPRESS_SERVICE_URL || "http://express-server:9000",
  changeOrigin: true,
  pathRewrite: {
    "^/api/express": "",
  },
  onProxyReq: (proxyReq, req, res) => {
    if (
      req.body &&
      (req.method === "POST" || req.method === "PUT" || req.method === "PATCH")
    ) {
      const contentType = proxyReq.getHeader("Content-Type");
      if (contentType && contentType.includes("application/json")) {
        const bodyData = JSON.stringify(req.body);
        proxyReq.setHeader("Content-Length", Buffer.byteLength(bodyData));
        proxyReq.write(bodyData);
      }
    }
  },
  onError: (err, req, res) => {
    console.error("Express Service Proxy Error:", err);
    console.error("Request URL:", req.url);
    console.error("Request Body:", req.body);
    console.error(
      "Target URL:",
      process.env.EXPRESS_SERVICE_URL || "http://express-server:9000"
    );
    res.status(500).json({
      error: "Express Service is not available",
      details: err.message,
      target: process.env.EXPRESS_SERVICE_URL || "http://express-server:9000",
    });
  },
  logLevel: "debug",
});

const licenseServiceProxy = createProxyMiddleware({
  target: process.env.LICENSE_SERVICE_URL || "http://laravel-service:8000",
  changeOrigin: true,
  pathRewrite: {
    "^/api/license": "/api",
  },
  onError: (err, req, res) => {
    console.error("License Service Proxy Error:", err);
    console.error("Request URL:", req.url);
    console.error(
      "Target URL:",
      process.env.LICENSE_SERVICE_URL || "http://laravel-service:8000"
    );
    res.status(500).json({
      error: "License Service is not available",
      details: err.message,
      target: process.env.LICENSE_SERVICE_URL || "http://laravel-service:8000",
    });
  },
  logLevel: "debug",
});

// Routes
app.use("/api/express", expressServiceProxy);
app.use("/api/license", licenseServiceProxy);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "API Gateway is running",
    services: {
      express: process.env.EXPRESS_SERVICE_URL || "http://express-server:9000",
      license: process.env.LICENSE_SERVICE_URL || "http://laravel-service:8000",
    },
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Gateway Error:", err);
  res
    .status(500)
    .json({ error: "Internal Server Error", details: err.message });
});

app.listen(port, () => {
  console.log(`API Gateway running on port ${port}`);
  console.log(
    "Express Service URL:",
    process.env.EXPRESS_SERVICE_URL || "http://express-server:9000"
  );
  console.log(
    "License Service URL:",
    process.env.LICENSE_SERVICE_URL || "http://laravel-service:8000"
  );
});
