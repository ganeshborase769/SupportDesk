
import { getIO } from "../socket/socket.js";

export const sendNotification = (notification) => {
  try {
    const io = getIO();

    io.to(`user-${notification.recipient}`).emit(
      "new-notification",
      notification
    );
  } catch (error) {
    console.error("Real-time notification error:", error.message);
  }
};
