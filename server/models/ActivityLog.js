import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    action: {
      type: String,
      required: true,
      enum: [
        "ticket-created",
        "ticket-assigned",
        "status-updated",
        "message-added",
        "attachment-uploaded",
      ],
    },

    details: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

activityLogSchema.index({ ticket: 1, createdAt: -1 });

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

export default ActivityLog;