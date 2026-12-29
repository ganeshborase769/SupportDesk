
import Ticket from "../models/Ticket.js";
import User from "../models/User.js";

export const getTicketReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (
            (startDate && Number.isNaN(Date.parse(startDate))) ||
            (endDate && Number.isNaN(Date.parse(endDate)))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid date format",
            });
        }

        if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
            return res.status(400).json({
                success: false,
                message: "Start date cannot be after end date",
            });
        }
        const filter = {};

        if (startDate || endDate) {
            filter.createdAt = {};

            if (startDate) {
                filter.createdAt.$gte = new Date(startDate);
            }

            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                filter.createdAt.$lte = end;
            }
        }

        const [
            totalTickets,
            statusReport,
            priorityReport,
            categoryReport,
            agentReport,
        ] = await Promise.all([
            Ticket.countDocuments(filter),

            Ticket.aggregate([
                { $match: filter },
                { $group: { _id: "$status", count: { $sum: 1 } } },
            ]),

            Ticket.aggregate([
                { $match: filter },
                { $group: { _id: "$priority", count: { $sum: 1 } } },
            ]),

            Ticket.aggregate([
                { $match: filter },
                { $group: { _id: "$category", count: { $sum: 1 } } },
            ]),

            Ticket.aggregate([
                { $match: filter },
                {
                    $group: {
                        _id: "$assignedAgent",
                        totalTickets: { $sum: 1 },
                        resolvedTickets: {
                            $sum: {
                                $cond: [{ $eq: ["$status", "resolved"] }, 1, 0],
                            },
                        },
                    },
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "_id",
                        foreignField: "_id",
                        as: "agent",
                    },
                },
                { $unwind: { path: "$agent", preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        _id: 0,
                        agentName: { $ifNull: ["$agent.name", "Unassigned"] },
                        totalTickets: 1,
                        resolvedTickets: 1,
                    },
                },
            ]),
        ]);

        res.status(200).json({
            success: true,
            report: {
                totalTickets,
                statusReport,
                priorityReport,
                categoryReport,
                agentReport,
            },
        });
    } catch (error) {
        console.error("Report error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to generate ticket report",
        });
    }
};
