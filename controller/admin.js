import Transactions from "../models/transactions.js";
import Categories from "../models/categories.js"
import mongoose from "mongoose";
import { logAudit } from '../utils/logAudit.js'
import User from "../models/users.js";

export const getAllUsers = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, search = "" } = req.query;

        let filter = { isDeleted: false };

        //search by name or email
        if (search) {
            filter.$or = [
                { name: { $regex: search.trim(), $options: "i" } },
                { email: { $regex: search.trim(), $options: "i" } }
            ];
        }

        const skip = (page - 1) * limit;

        const users = await User.find(filter)
            .select("-password")
            .sort({ createdAt: -1 })
            .skip(Number(skip))
            .limit(Number(limit));

        const total = await User.countDocuments(filter);

        res.json({
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
            users
        });

    } catch (error) {
        next(error);
        console.log(error);
    }
};

export const deleteUser = async (req, res, next) => {
    try {

        //Prevent deleting yourself(super admin)
        if (req.user._id.toString() === req.params.id) {
            return res.status(400).json({
                message: "You cannot delete your own account"
            });
        }


        const user = await User.findByIdAndDelete(req.params.id)

        //don't delete other admins in the system
        if (user.role === "admin") {
            return res.status(403).json({
                message: "Cannot delete another admin"
            });
        }

        if (!user || user.isDeleted) {
            return res.status(404).json({ message: "User not found" });
        }

        //SOFT DELETE
        user.isDeleted = true;
        user.deletedAt = new Date();

        await user.save();


        res.json({ message: 'User soft deleted successfully' })

        await logAudit({
            userId: req.user._id,
            action: "DELETE_USER",
            targetId: user._id,
            targetType: "User",
            details: `soft deleted user: ${user.email}`,
            req
        });

    } catch (error) {
        next(error)
        console.log(error)
    }
}

export const getAllTransactions = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = "",
            user,
            type,
            min,
            max,
            startDate,
            endDate,
            sort = "desc"
        } = req.query;

        const skip = (page - 1) * limit;

        let matchStage = {
            isDeleted: false
        };

        // 🔍 Search (title + description)
        if (search) {
            matchStage.$or = [
                { title: { $regex: search.trim(), $options: "i" } },
                { description: { $regex: search.trim(), $options: "i" } }
            ];
        }

        // 👤 Filter by user
        if (user) {
            matchStage.userId = new mongoose.Types.ObjectId(user);
        }

        // 💸 Filter by type
        if (type) {
            matchStage.type = type;
        }

        // 💰 Amount filter
        if (min || max) {
            matchStage.amount = {};
            if (min) matchStage.amount.$gte = Number(min);
            if (max) matchStage.amount.$lte = Number(max);
        }

        // 📅 Date filter
        if (startDate || endDate) {
            matchStage.date = {};
            if (startDate) matchStage.date.$gte = new Date(startDate);
            if (endDate) matchStage.date.$lte = new Date(endDate);
        }

        const transactions = await Transactions.aggregate([
            {
                $match: matchStage
            },

            // 🔗 Join user
            {
                $lookup: {
                    from: "users",
                    localField: "userId",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: {
                    path: "$user",
                    preserveNullAndEmptyArrays: true
                }
            },

            // 🔗 Join category
            {
                $lookup: {
                    from: "categories",
                    localField: "categories",
                    foreignField: "_id",
                    as: "category"
                }
            },
            {
                $unwind: {
                    path: "$category",
                    preserveNullAndEmptyArrays: true
                }
            },

            // 🎯 Clean response
            {
                $project: {
                    _id: 1,
                    title: 1,
                    description: 1,
                    amount: 1,
                    type: 1,
                    date: 1,
                    createdAt: 1,
                    user: {
                        _id: "$user._id",
                        name: "$user.name",
                        email: "$user.email"
                    },
                    category: {
                        _id: "$category._id",
                        name: "$category.name"
                    }
                }
            },

            // 🔽 Sorting
            {
                $sort: {
                    createdAt: sort === "asc" ? 1 : -1
                }
            },

            // 📄 Pagination
            { $skip: Number(skip) },
            { $limit: Number(limit) }
        ]);

        // 📊 Total count for pagination
        const total = await Transactions.countDocuments(matchStage);

        res.json({
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
            transactions
        });

    } catch (err) {
        next(err);
        console.log(err);
    }
};



export const getAllCategories = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, search = "", sort = "desc" } = req.query;

        const skip = (page - 1) * limit;

        //Match stage (search by category name)
        const matchStage = {
            isDeleted: false
        };
        if (search) {
            matchStage.name = { $regex: search.trim(), $options: "i" };
        }

        const categories = await Categories.aggregate([
            {
                $match: matchStage
            },

            //Join transactions
            {
                $lookup: {
                    from: "transactions",
                    localField: "_id",
                    foreignField: "categories",
                    as: "transactions"
                }
            },

            //Add stats
            {
                $addFields: {
                    transactionCount: { $size: "$transactions" },
                    totalAmount: { $sum: "$transactions.amount" }
                }
            },

            //Join user info
            {
                $lookup: {
                    from: "users",
                    localField: "userId",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: {
                    path: "$user",
                    preserveNullAndEmptyArrays: true
                }
            },

            //Clean output
            {
                $project: {
                    _id: 1,
                    name: 1,
                    createdAt: 1,
                    transactionCount: 1,
                    totalAmount: 1,
                    user: {
                        _id: "$user._id",
                        name: "$user.name",
                        email: "$user.email"
                    }
                }
            },

            //Sorting
            {
                $sort: {
                    createdAt: sort === "asc" ? 1 : -1
                }
            },

            //Pagination
            { $skip: Number(skip) },
            { $limit: Number(limit) }
        ]);

        //Total count (for pagination)
        const total = await Categories.countDocuments(matchStage);

        res.json({
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
            categories
        });

    } catch (err) {
        next(err)
        console.log(err)
    }
};

export const restoreUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user || !user.isDeleted) {
            return res.status(404).json({ message: "User not found or not deleted" });
        }

        user.isDeleted = false;
        user.deletedAt = null;

        await user.save();

        res.json({ message: "User restored successfully" });

        await logAudit({
            userId: req.user._id,
            action: "RESTORE_USER",
            targetId: user._id,
            targetType: "User",
            details: `Restored user: ${user.email}`,
            req
        });

    } catch (error) {
        next(error);
        console.log(error);
    }
};

export const getDeletedUsers = async (req, res, next) => {
    try {
        const users = await User.find({ isDeleted: true })
            .select("-password")
            .sort({ deletedAt: -1 });

        res.json({
            count: users.length,
            users
        });

    } catch (error) {
        next(error);
        console.log(error);
    }
};