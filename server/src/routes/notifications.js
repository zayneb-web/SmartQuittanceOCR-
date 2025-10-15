import express from "express";
import NotificationService from "../services/notificationService.js";
import { verifyToken } from "../middleware/authentification.js";
import User from "../models/User.js";

const router = express.Router();

// Endpoint to send notifications to admins (called from Laravel)
router.post("/send-to-admins", async (req, res) => {
  try {
    const { type, title, message, data } = req.body;

    console.log("=== RECEIVED NOTIFICATION FROM LARAVEL ===");
    console.log("Type:", type);
    console.log("Title:", title);
    console.log("Message:", message);
    console.log("Data:", data);

    await NotificationService.sendToAdmins({
      type,
      title,
      message,
      data,
    });

    res
      .status(200)
      .json({ success: true, message: "Notification sent to admins" });
  } catch (error) {
    console.error("Error sending notification to admins:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint to send notifications to company managers and finance managers (called from Laravel)
router.post("/send-to-company-managers", async (req, res) => {
  try {
    const { type, title, message, data } = req.body;

    console.log("=== RECEIVED COMPANY MANAGER NOTIFICATION FROM LARAVEL ===");
    console.log("Type:", type);
    console.log("Title:", title);
    console.log("Message:", message);
    console.log("Data:", data);
    console.log("Mongo Company ID:", data.mongoCompanyId);

    // Send to company managers and finance managers of the specific company
    if (data.mongoCompanyId) {
      console.log("✅ Mongo Company ID found, sending notifications...");
      await NotificationService.sendToCompanyManagersAndFinanceManagers(
        data.mongoCompanyId,
        {
          type,
          title,
          message,
          data,
        }
      );
    } else {
      console.error("❌ No mongoCompanyId provided in notification data");
      console.log("Available data fields:", Object.keys(data));
    }

    res.status(200).json({
      success: true,
      message: "Notification sent to company managers and finance managers",
    });
  } catch (error) {
    console.error("❌ Error sending notification to company managers:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Test endpoint to manually trigger a notification
router.post("/test-notification", verifyToken, async (req, res) => {
  try {
    console.log("=== TEST NOTIFICATION TRIGGERED ===");
    console.log("User ID:", req.user.id);
    console.log("User Role:", req.user.role);

    await NotificationService.sendToAdmins({
      type: "info",
      title: "Test Notification",
      message: "This is a test notification from the server",
      data: {
        test: true,
        timestamp: new Date().toISOString(),
        userId: req.user.id,
      },
    });

    res.status(200).json({
      success: true,
      message: "Test notification sent",
      user: {
        id: req.user.id,
        role: req.user.role,
      },
    });
  } catch (error) {
    console.error("Test notification error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Debug endpoint to check admin users
router.get("/debug-admins", async (req, res) => {
  try {
    const adminUsers = await User.find({
      role: { $in: ["SUPER_ADMIN_ABSHORE", "ADMIN_ABSHORE"] },
      isActive: true,
    }).select("_id role fullName email");

    res.json({
      success: true,
      adminUsers: adminUsers.map((user) => ({
        id: user._id.toString(),
        role: user.role,
        fullName: user.fullName,
        email: user.email,
      })),
      total: adminUsers.length,
    });
  } catch (error) {
    console.error("Debug error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
