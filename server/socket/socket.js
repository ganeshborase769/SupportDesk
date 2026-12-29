
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Ticket from "../models/Ticket.js";

let io;

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"]
    }
  });

  // Authenticate Socket Connection
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication token required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id).select("-password");

      if (!user || !user.isActive) {
        return next(new Error("Unauthorized user"));
      }

      socket.user = user;
      next();

    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    console.log("Authenticated user connected:", socket.user.name);

    // Join Personal Notification Room
    socket.join(`user-${socket.user._id}`);

    console.log(`User ${socket.user.name} joined notification room`);

    // Join Ticket Room
    socket.on("join-ticket", async (ticketId) => {
      try {
        const ticket = await Ticket.findById(ticketId);

        if (!ticket) {
          return socket.emit("socket-error", {
            message: "Ticket not found"
          });
        }

        const isCustomer =
          socket.user.role === "customer" &&
          ticket.customer.toString() === socket.user._id.toString();

        const isAssignedAgent =
          socket.user.role === "agent" &&
          ticket.assignedAgent?.toString() === socket.user._id.toString();

        const isAdmin = socket.user.role === "admin";

        if (!isCustomer && !isAssignedAgent && !isAdmin) {
          return socket.emit("socket-error", {
            message: "You cannot access this ticket"
          });
        }

        socket.join(`ticket-${ticketId}`);

        socket.emit("joined-ticket", {
          message: "Successfully joined ticket room",
          ticketId
        });

      } catch (error) {
        socket.emit("socket-error", {
          message: "Unable to join ticket room"
        });
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.user.name);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO is not initialized");
  }

  return io;
};
