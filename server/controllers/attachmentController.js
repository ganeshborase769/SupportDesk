
import Ticket from "../models/Ticket.js";
import ActivityLog from "../models/ActivityLog.js";
import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";

const deleteUploadedFiles = async (files = []) => {
  await Promise.all(
    files.map((file) =>
      fs.unlink(file.path).catch(() => {})
    )
  );
};

export const uploadTicketAttachments = async (req, res) => {
  const files = req.files || [];
  let ticket = null;
  let originalAttachments = null;
  let attachmentsSaved = false;

  try {
    if (files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one file"
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      await deleteUploadedFiles(files);

      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID"
      });
    }

    ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      await deleteUploadedFiles(files);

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
      await deleteUploadedFiles(files);

      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this ticket"
      });
    }

    if (ticket.status === "closed") {
      await deleteUploadedFiles(files);

      return res.status(400).json({
        success: false,
        message: "Cannot upload files to a closed ticket"
      });
    }

    originalAttachments = ticket.attachments.map((item) => ({
      ...item.toObject()
    }));

    const attachments = files.map((file) => ({
      originalName: file.originalname,
      fileName: file.filename,
      filePath: path.posix.join("uploads", file.filename),
      mimeType: file.mimetype,
      size: file.size,
      uploadedBy: req.user._id
    }));

    ticket.attachments.push(...attachments);
    await ticket.save();
    attachmentsSaved = true;

    await ActivityLog.create({
      ticket: ticket._id,
      user: req.user._id,
      action: "attachment-uploaded",
      details: `${files.length} file(s) uploaded: ${files
        .map((file) => file.originalname)
        .join(", ")}`
    });

    return res.status(201).json({
      success: true,
      message: "Files uploaded successfully",
      attachments: ticket.attachments.slice(-files.length)
    });

  } catch (error) {
    console.error("Attachment upload error:", error);

    if (attachmentsSaved && ticket && originalAttachments) {
      try {
        ticket.attachments = originalAttachments;
        await ticket.save();
      } catch (rollbackError) {
        console.error("Attachment rollback failed:", rollbackError.message);
      }
    }

    await deleteUploadedFiles(files);

    return res.status(500).json({
      success: false,
      message: "Unable to upload files"
    });
  }
};
