
import mongoose from "mongoose";
import ActivityLog from "../models/ActivityLog.js";
import Ticket from "../models/Ticket.js";

export const getTicketActivity = async (req, res) => {
  try {
    const { ticketId } = req.params;

    // Validate Ticket ID
    if (!mongoose.isValidObjectId(ticketId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID"
      });
    }

    // Find Ticket
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    // Check user access
    const isAdmin = req.user.role === "admin";

    const isCustomer =
      req.user.role === "customer" &&
      ticket.customer.toString() === req.user._id.toString();

    const isAssignedAgent =
      req.user.role === "agent" &&
      ticket.assignedAgent?.toString() === req.user._id.toString();

    if (!isAdmin && !isCustomer && !isAssignedAgent) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to view this ticket activity"
      });
    }

    // Get Activity History
    const activities = await ActivityLog.find({
      ticket: ticketId
    })
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: activities.length,
      activities
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch ticket activity"
    });
  }
};
