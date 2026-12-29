import express from "express";

import {
  createTicket,
  getTickets,
  assignTicket,
  updateTicketStatus,
  addTicketMessage,
  getTicketMessages
} from "../controllers/ticketController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import { uploadTicketAttachments } from "../controllers/attachmentController.js";

const router = express.Router();

// Customer creates ticket
router.post(
  "/",
  protect,
  authorize("customer"),
  createTicket
);

// Admin, Agent and Customer view permitted tickets
router.get(
  "/",
  protect,
  authorize("admin", "agent", "customer"),
  getTickets
);

// Admin assigns ticket to agent
router.patch(
  "/:id/assign",
  protect,
  authorize("admin"),
  assignTicket
);
// Admin and Agent update ticket status
router.patch(
  "/:id/status",
  protect,
  authorize("admin", "agent"),
  updateTicketStatus
);
// Add message to ticket - Admin, Agent and Customer
router.post(
  "/:id/messages",
  protect,
  authorize("admin", "agent", "customer"),
  addTicketMessage
);

// Get ticket messages - Admin, Assigned Agent and Ticket Customer
router.get(
  "/:id/messages",
  protect,
  authorize("admin", "agent", "customer"),
  getTicketMessages
);
router.post(
  "/:id/attachments",
  protect,
  upload.array("files", 5),
  uploadTicketAttachments
);

export default router;