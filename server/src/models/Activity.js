// models/Activity.js
import mongoose from "mongoose";

const activitySchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: [
      "admin_deleted",
      "admin_added",
      "admin_updated",
      "company_manager_added",
      "company_manager_deleted",
      "company_manager_updated",
      "finance_manager_added",
      "finance_manager_deleted",
      "finance_manager_updated",
      "company_added",
      "company_deleted",
      "company_updated",
      "agency_added",
      "agency_deleted",
      "agency_updated",
      "license_added",
      "license_updated",
      "license_deleted",
      "license_updated",
      "license_activated",
      "license_deactivated",
      "license_expired",
      "license_renewed",
      "email_sent",
      "email_received",
      "email_replied",
      "email_forwarded",
      "email_deleted",
      "agency_manager_assigned",
    ],
  },
  description: {
    type: String,
    required: true,
  },
  performedBy: {
    _id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    fullName: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Activity", activitySchema);
