import AuditLog from "../models/auditLog.js";
import mongoose from "mongoose";

export const getAuditLogs = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            action,
            userId,
            search
        } = req.query;

        let filter = {};

        // filter by action
        if (action) {
            filter.action = action;
        }

        // filter by user
        if (userId) {
            filter.userId = new mongoose.Types.ObjectId(userId);
        }

        // search in details
        if (search) {
            filter.details = { $regex: search.trim(), $options: "i" };
        }

        const skip = (page - 1) * limit;

        const logs = await AuditLog.find(filter)
            .populate("userId", "name email")
            .sort({ createdAt: -1 })
            .skip(Number(skip))
            .limit(Number(limit));

        const total = await AuditLog.countDocuments(filter);

        res.json({
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
            logs
        });

    } catch (error) {
        next(error);
        console.log(error);
    }
};