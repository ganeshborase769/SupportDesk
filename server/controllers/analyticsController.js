
import Ticket from "../models/Ticket.js";

export const getAdminAnalytics = async (req, res) => {
  try {
    const [
      totalTickets,
      statusStats,
      priorityStats,
      agentWorkload
    ] = await Promise.all([
      Ticket.countDocuments(),

      Ticket.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 }
          }
        }
      ]),

      Ticket.aggregate([
        {
          $group: {
            _id: "$priority",
            count: { $sum: 1 }
          }
        }
      ]),

      Ticket.aggregate([
        {
          $match: {
            assignedAgent: { $ne: null }
          }
        },
        {
          $group: {
            _id: "$assignedAgent",
            totalTickets: { $sum: 1 },
            openTickets: {
              $sum: {
                $cond: [{ $eq: ["$status", "open"] }, 1, 0]
              }
            },
            inProgressTickets: {
              $sum: {
                $cond: [{ $eq: ["$status", "in-progress"] }, 1, 0]
              }
            },
            resolvedTickets: {
              $sum: {
                $cond: [{ $eq: ["$status", "resolved"] }, 1, 0]
              }
            },
            closedTickets: {
              $sum: {
                $cond: [{ $eq: ["$status", "closed"] }, 1, 0]
              }
            }
          }
        },
        {
          $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "_id",
            as: "agent"
          }
        },
        { $unwind: "$agent" },
        {
          $project: {
            _id: 0,
            agentId: "$_id",
            name: "$agent.name",
            email: "$agent.email",
            totalTickets: 1,
            openTickets: 1,
            inProgressTickets: 1,
            resolvedTickets: 1,
            closedTickets: 1
          }
        }
      ])
    ]);

    const statuses = ["open", "in-progress", "resolved", "closed"];
    const priorities = ["low", "medium", "high", "urgent"];

    const formatStats = (items, keys) =>
      Object.fromEntries(
        keys.map((key) => [
          key,
          items.find((item) => item._id === key)?.count || 0
        ])
      );

    return res.status(200).json({
      success: true,
      data: {
        totalTickets,
        statusStats: formatStats(statusStats, statuses),
        priorityStats: formatStats(priorityStats, priorities),
        agentWorkload
      }
    });
  } catch (error) {
    console.error("Admin analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch analytics"
    });
  }
};
