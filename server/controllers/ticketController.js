
import Ticket from "../models/Ticket.js";
import User from "../models/User.js";
import { getIO } from "../socket/socket.js";
import { sendNotification } from "../utils/sendNotification.js";
import Notification from "../models/Notification.js";
import ActivityLog from "../models/ActivityLog.js";
import mongoose from "mongoose";
// Generate unique ticket number
const generateTicketNumber = () => {
  return `SD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
};



// Create Ticket - Customer only
export const createTicket = async (req, res) => {
  try {
    const { subject, description, category, priority } = req.body;

    // Required field validation
    if (
      typeof subject !== "string" ||
      !subject.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Subject and description are required"
      });
    }

    // Category validation
    const allowedCategories = [
      "technical",
      "billing",
      "account",
      "general"
    ];

    if (
      category !== undefined &&
      !allowedCategories.includes(category)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket category"
      });
    }

    // Priority validation
    const allowedPriorities = [
      "low",
      "medium",
      "high",
      "urgent"
    ];

    if (
      priority !== undefined &&
      !allowedPriorities.includes(priority)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket priority"
      });
    }

    // Create ticket
    const ticket = await Ticket.create({
      ticketNumber: generateTicketNumber(),
      subject: subject.trim(),
      description: description.trim(),
      category,
      priority,
      customer: req.user._id
    });

    // Save activity log
    await ActivityLog.create({
      ticket: ticket._id,
      user: req.user._id,
      action: "ticket-created",
      details: `Ticket ${ticket.ticketNumber} was created`
    });

    // Find all active admins
    const admins = await User.find({
      role: "admin",
      isActive: true
    }).select("_id");

    // Create notifications
    if (admins.length > 0) {
      const notifications = admins.map((admin) => ({
        recipient: admin._id,
        sender: req.user._id,
        ticket: ticket._id,
        title: "New Ticket Created",
        message: `${req.user.name} created a new ticket: ${ticket.ticketNumber}`,
        type: "new-ticket"
      }));

      const savedNotifications =
        await Notification.insertMany(notifications);

      savedNotifications.forEach((notification) => {
        sendNotification(notification);
      });
    }

    return res.status(201).json({
      success: true,
      message: "Ticket created successfully",
      ticket
    });

  } catch (error) {
    console.error("Create Ticket Error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create ticket"
    });
  }
};


// Get All Tickets - Role Based Access
export const getTickets = async (req, res) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const { search, status, priority } = req.query;

    // Validate pagination
    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination values"
      });
    }

    const filter = {};

    // Role-based ticket access
    if (req.user.role === "customer") {
      filter.customer = req.user._id;
    } else if (req.user.role === "agent") {
      filter.assignedAgent = req.user._id;
    }

    // Search tickets
    if (search !== undefined) {
      if (typeof search !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid search value"
        });
      }

      const safeSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { ticketNumber: { $regex: safeSearch, $options: "i" } },
        { subject: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } }
      ];
    }

    // Validate status
    const allowedStatuses = [
      "open",
      "in-progress",
      "resolved",
      "closed"
    ];

    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid ticket status"
        });
      }

      filter.status = status;
    }

    // Validate priority
    const allowedPriorities = [
      "low",
      "medium",
      "high",
      "urgent"
    ];

    if (priority !== undefined) {
      if (!allowedPriorities.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid ticket priority"
        });
      }

      filter.priority = priority;
    }

    const skip = (page - 1) * limit;

    const [tickets, total] = await Promise.all([
      Ticket.find(filter)
        .populate("customer", "name email")
        .populate("assignedAgent", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Ticket.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      tickets
    });

  } catch (error) {
    console.error("Get Tickets Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch tickets"
    });
  }
};


// Get Ticket Messages
export const getTicketMessages = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate Ticket ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID"
      });
    }

    const ticket = await Ticket.findById(id)
      .populate("messages.sender", "name email role");

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    const isCustomer =
      req.user.role === "customer" &&
      ticket.customer.toString() === req.user._id.toString();

    const isAssignedAgent =
      req.user.role === "agent" &&
      ticket.assignedAgent?.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isCustomer && !isAssignedAgent && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view these messages"
      });
    }

    return res.status(200).json({
      success: true,
      count: ticket.messages.length,
      messages: ticket.messages
    });

  } catch (error) {
    console.error("Get Ticket Messages Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch ticket messages"
    });
  }
};


// Assign ticket - Admin only
export const assignTicket = async (req, res) => {
  try {
    const { agentId } = req.body;
    // Validate Ticket ID
if (!mongoose.isValidObjectId(req.params.id)) {
  return res.status(400).json({
    success: false,
    message: "Invalid ticket ID"
  });
}

// Validate Agent ID
if (!mongoose.isValidObjectId(agentId)) {
  return res.status(400).json({
    success: false,
    message: "Invalid agent ID"
  });
}

    const agent = await User.findOne({
      _id: agentId,
      role: "agent",
      isActive: true
    });

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Active agent not found"
      });
    }

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { assignedAgent: agent._id },
      { new: true, runValidators: true }
    )
      .populate("customer", "name email")
      .populate("assignedAgent", "name email");

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    // Save activity log
    await ActivityLog.create({
      ticket: ticket._id,
      user: req.user._id,
      action: "ticket-assigned",
      details: `Ticket assigned to ${ticket.assignedAgent.name}`
    });

    // Create notification for assigned agent
    const notification = await Notification.create({
      recipient: agent._id,
      sender: req.user._id,
      ticket: ticket._id,
      title: "New Ticket Assigned",
      message: `You have been assigned ticket ${ticket.ticketNumber}`,
      type: "ticket-assigned"
    });

    // Send real-time notification to assigned agent
    sendNotification(notification);

    return res.status(200).json({
      success: true,
      message: "Ticket assigned successfully",
      ticket
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Update Ticket Status - Admin and Assigned Agent
export const updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;
    // Validate Ticket ID
if (!mongoose.isValidObjectId(req.params.id)) {
  return res.status(400).json({
    success: false,
    message: "Invalid ticket ID"
  });
}

    const allowedStatuses = [
      "open",
      "in-progress",
      "resolved",
      "closed"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket status"
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    // Agent can update only assigned tickets
    if (
      req.user.role === "agent" &&
      ticket.assignedAgent?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update tickets assigned to you"
      });
    }

    const oldStatus = ticket.status;

    ticket.status = status;
    await ticket.save();

    await ticket.populate([
      { path: "customer", select: "name email" },
      { path: "assignedAgent", select: "name email" }
    ]);

    // Save activity log only when status changes
    if (oldStatus !== status) {
      await ActivityLog.create({
        ticket: ticket._id,
        user: req.user._id,
        action: "status-updated",
        details: `Ticket status changed from ${oldStatus} to ${status}`
      });

      // Create notification for customer
      const notification = await Notification.create({
        recipient: ticket.customer._id,
        sender: req.user._id,
        ticket: ticket._id,
        title: "Ticket Status Updated",
        message: `Your ticket ${ticket.ticketNumber} status changed from ${oldStatus} to ${status}`,
        type: "status-updated"
      });

      // Send real-time notification to customer
      sendNotification(notification);
    }

    return res.status(200).json({
      success: true,
      message: "Ticket status updated successfully",
      ticket
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Add Message to Ticket
export const addTicketMessage = async (req, res) => {
  try {
    const { message } = req.body;

// Validate message
if (typeof message !== "string" || !message.trim()) {
  return res.status(400).json({
    success: false,
    message: "Message is required"
  });
}

// Validate Ticket ID
if (!mongoose.isValidObjectId(req.params.id)) {
  return res.status(400).json({
    success: false,
    message: "Invalid ticket ID"
  });
}

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    // Customer can reply only to own ticket
    if (
      req.user.role === "customer" &&
      ticket.customer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only reply to your own tickets"
      });
    }

    // Agent can reply only to assigned tickets
    if (
      req.user.role === "agent" &&
      ticket.assignedAgent?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only reply to tickets assigned to you"
      });
    }

    if (ticket.status === "closed") {
      return res.status(400).json({
        success: false,
        message: "Cannot reply to a closed ticket"
      });
    }

    // Save message
    ticket.messages.push({
      sender: req.user._id,
      message: message.trim()
    });

    await ticket.save();

    // Save activity log
    await ActivityLog.create({
      ticket: ticket._id,
      user: req.user._id,
      action: "message-added",
      details: "A new message was added to the ticket"
    });

    await ticket.populate(
      "messages.sender",
      "name email role"
    );

    const newMessage = ticket.messages[ticket.messages.length - 1];

    // Real-time Socket.IO broadcast
    getIO().to(`ticket-${ticket._id}`).emit("new-message", {
      ticketId: ticket._id,
      message: newMessage
    });

    // Determine notification recipients
    let recipients = [];

    if (req.user.role === "customer") {
      if (ticket.assignedAgent) {
        recipients.push(ticket.assignedAgent);
      }
    } else if (req.user.role === "agent") {
      recipients.push(ticket.customer);
    } else if (req.user.role === "admin") {
      recipients.push(ticket.customer);

      if (ticket.assignedAgent) {
        recipients.push(ticket.assignedAgent);
      }
    }

    // Remove sender and duplicate recipients
    const recipientIds = [
      ...new Set(
        recipients
          .map((id) => id.toString())
          .filter((id) => id !== req.user._id.toString())
      )
    ];

    // Create notifications
    if (recipientIds.length > 0) {
      const notifications = recipientIds.map((recipientId) => ({
        recipient: recipientId,
        sender: req.user._id,
        ticket: ticket._id,
        title: "New Ticket Message",
        message: `${req.user.name} sent a message on ticket ${ticket.ticketNumber}`,
        type: "new-message"
      }));

      const savedNotifications = await Notification.insertMany(notifications);

      // Send real-time notifications to recipients
      savedNotifications.forEach((notification) => {
        sendNotification(notification);
      });
    }

    return res.status(201).json({
      success: true,
      message: "Message added successfully",
      messages: ticket.messages
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
