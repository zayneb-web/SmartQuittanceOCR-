import express from "express";
import {
  getActivityByUser,
  getAllActivities,
} from "../controllers/management.js";
import { verifyToken } from "../middleware/authentification.js";

const router = express.Router();

// Get activities for a specific user
router.get("/user/:userId/activities", verifyToken, getActivityByUser);

// Get all activities (for SUPER_ADMIN_ABSHORE and ADMIN_ABSHORE only)
router.get("/all", verifyToken, getAllActivities);

export default router;
