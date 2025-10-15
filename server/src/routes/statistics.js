import express from "express";
const router = express.Router();
import Company from "../models/Company.js";
import User from "../models/User.js";
import Agency from "../models/Agency.js";
import Activity from "../models/Activity.js";

// Get all statistics
router.get("/statistics", async (req, res) => {
  try {
    const companies = await Company.countDocuments();
    const users = await User.countDocuments();
    const agencies = await Agency.countDocuments();

    res.json({
      companies,
      users,
      agencies,
    });
  } catch (error) {
    console.error("Error fetching statistics:", error);
    res.status(500).json({ error: "Failed to fetch statistics" });
  }
});

// Get statistics by date range
router.get("/statistics/range", async (req, res) => {
  const { startDate, endDate } = req.query;
  try {
    const companies = await Company.countDocuments({
      createdAt: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    });
    const users = await User.countDocuments({
      createdAt: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    });
    const agencies = await Agency.countDocuments({
      createdAt: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    });

    res.json({
      companies,
      users,
      agencies,
    });
  } catch (error) {
    console.error("Error fetching statistics by date range:", error);
    res.status(500).json({ error: "Failed to fetch statistics" });
  }
});
router.get("/activities", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit) || 5;
      const skip = parseInt(req.query.skip) || 0;
      const activities = await Activity.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('performedBy', 'fullName name'); 
      res.json(activities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

// Get activities by date range
router.get("/activities/range", async (req, res) => {
  const { startDate, endDate } = req.query;
  try {
    const activities = await Activity.find({
      createdAt: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("performedBy", "fullName");
    res.json(activities);
  } catch (error) {
    console.error("Error fetching activities by date range:", error);
    res.status(500).json({ error: "Failed to fetch activities" });
  }
});

export default router;
