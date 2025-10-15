import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import { dataUser } from "./data/index.js";
import dotenv from "dotenv";

dotenv.config();

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(
      process.env.MONGO_URL || "mongodb://localhost:27017/admin-dashboard"
    );
    console.log("Connected to MongoDB");

    // Clear existing users
    await User.deleteMany({});
    console.log("Cleared existing users");

    // Process real user data
    const processedUsers = await Promise.all(
      dataUser.map(async (userData) => {
        // Hash the password
        const hashedPassword = await bcrypt.hash(userData.password, 10);

        // Map the old role to new role system
        let newRole = "AGENT"; // default
        if (userData.role === "superadmin") {
          newRole = "SUPER_ADMIN_ABSHORE";
        } else if (userData.role === "admin") {
          newRole = "ADMIN_ABSHORE";
        } else if (userData.role === "user") {
          newRole = "AGENT";
        }

        return {
          fullName: userData.name,
          email: userData.email,
          password: hashedPassword,
          phoneNumber: userData.phoneNumber,
          city: userData.city,
          state: userData.state,
          country: userData.country,
          occupation: userData.occupation,
          transactions: userData.transactions || [],
          role: newRole,
          isActive: true,
          verified: true,
        };
      })
    );

    // Insert users
    const createdUsers = await User.insertMany(processedUsers);
    console.log(`Created ${createdUsers.length} real users from your data`);

    // Display first 10 users as examples
    console.log("\nFirst 10 users created:");
    createdUsers.slice(0, 10).forEach((user) => {
      console.log(`- ${user.fullName} (${user.email}) - Role: ${user.role}`);
    });

    if (createdUsers.length > 10) {
      console.log(`... and ${createdUsers.length - 10} more users`);
    }

    console.log("\nSeed completed successfully!");
    console.log("\nYou can now login with any of your real user credentials!");
    console.log("Example users from your data:");
    console.log("Email: kranstead0@narod.ru, Password: omMDCh");
    console.log("Email: mdonlon1@hostgator.com, Password: XRYBnKAfm");
    console.log("Email: oveneur2@marketwatch.com, Password: WwDjOlH");

    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
};

seedDatabase();
