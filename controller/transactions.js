import Categories from "../models/categories.js"
import Transaction from "../models/transactions.js"
import mongoose from "mongoose";
import { logAudit } from '../utils/logAudit.js'

export const getTransactions = async (req, res) => {
    const transactions = await Transaction.find({
        userId: req.user._id,
        isDeleted: false
    })
    res.json(transactions)
}

export const createTransaction = async (req, res, next) => {
    try {
        const { title, description, categoryId, amount, type } = req.body

        // Validate category exists and belongs to user
        const exists = await Categories.findOne({
            _id: categoryId,
            userId: req.user._id
        })

        if (!exists) {
            return res.status(404).json({
                message: "Category not found or unauthorized"
            })
        }

        const transaction = await Transaction.create({
            title,
            description,
            amount,
            type,
            categories: categoryId,
            userId: req.user._id
        })

        //track actions to know what is happening in the system
        await logAudit({
            userId: req.user._id,
            action: "CREATE_TRANSACTION",
            targetId: transaction._id,
            targetType: "Transaction",
            details: `Created ${transaction.type} transaction: ${transaction.title}`,
            metadata: {
                amount: transaction.amount,
                category: transaction.categories
            },
            req
        });

        res.status(201).json(transaction)

    } catch (error) {
        next(error)
        console.log(error)
    }
}

export const transactionStatics = async (req, res) => {
    const result = await Transaction.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(req.user._id),
                isDeleted: false
            }
        },
        {
            $group: {
                _id: "$categories",
                totalAmount: { $sum: "$amount" },
                count: { $sum: 1 } // optional but useful
            }
        },
        {
            $lookup: {
                from: "categories",
                localField: "_id",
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
        {
            $project: {
                _id: 0,
                categoryId: "$_id",
                category: "$category.name",
                totalAmount: 1,
                count: 1
            }
        },
        {
            $sort: { totalAmount: -1 }
        }
    ])

    res.json(result)
}

export const balance = async (req, res, next) => {
    const balance = await Transaction.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(req.user._id),
                isDeleted: false
            }
        },
        {
            $group: {
                _id: null,
                totalIncome: {
                    $sum: {
                        $switch: {
                            branches: [
                                { case: { $eq: ["$type", "income"] }, then: "$amount" },
                            ],
                            default: 0
                        }
                    }
                },
                totalExpense: {
                    $sum: {
                        $switch: {
                            branches: [
                                { case: { $eq: ["$type", "expense"] }, then: "$amount" },
                            ],
                            default: 0
                        }
                    }
                },
                totalLoan: {
                    $sum: {
                        $switch: {
                            branches: [
                                { case: { $eq: ["$type", "loan"] }, then: "$amount" },
                            ],
                            default: 0
                        }
                    }
                },
                totalDebt: {
                    $sum: {
                        $switch: {
                            branches: [
                                { case: { $eq: ["$type", "debt"] }, then: "$amount" },
                            ],
                            default: 0
                        }
                    }
                },
            },
        },
        {
            $project: {
                totalIncome: 1,
                totalExpense: 1,
                totalLoan: 1,
                totalDebt: 1,
                balance: {
                    $subtract: [
                        { $add: ["$totalIncome", "$totalLoan"] },
                        { $add: ["$totalExpense", "$totalDebt"] }
                    ]
                }
            }
        }
    ])
    res.json(balance)
}

export const monthlyReport = async (req, res) => {
    const monthlyReport = await Transaction.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(req.user._id),
                isDeleted: false
            }
        },
        {
            $group: {
                _id: { month: { $month: "$date" }, year: { $year: "$date" } },
                totalIncome: {
                    $sum: {
                        $cond: [
                            { $eq: ["$type", "income"] },
                            "$amount",
                            0
                        ]
                    }
                },
                totalExpense: {
                    $sum: {
                        $cond: [
                            { $eq: ["$type", "expense"] },
                            "$amount",
                            0
                        ]
                    }
                },
                totalLoan: {
                    $sum: {
                        $cond: [
                            { $eq: ["$type", "loan"] },
                            "$amount",
                            0
                        ]
                    }
                },
                totalDebt: {
                    $sum: {
                        $cond: [
                            { $eq: ["$type", "debt"] }, "$amount", 0
                        ]
                    }
                },
            }
        },
        {
            $project: {
                month: "$_id.month",
                year: "$_id.year",
                _id: 0,
                totalIncome: 1,
                totalExpense: 1,
                totalLoan: 1,
                totalDebt: 1

            }

        }
    ])
    res.json(monthlyReport)
}

export const updateTransaction = async (req, res, next) => {
    try {
        const { id } = req.params
        const { title, description, categoryId, amount, type } = req.body

        const transaction = await Transaction.findOne({
            _id: id,
            userId: req.user._id
        })

        if (!transaction) {
            return res.status(404).json({ message: "Transaction not found" })
        }

        // If categoryId is provided, validate it
        if (categoryId) {
            const exists = await Categories.findOne({
                _id: categoryId,
                userId: req.user._id
            })

            if (!exists) {
                return res.status(404).json({
                    message: "Category not found or unauthorized"
                })
            }

            transaction.categories = categoryId
        }

        // Partial updates
        if (title !== undefined) transaction.title = title
        if (description !== undefined) transaction.description = description
        if (amount !== undefined) transaction.amount = amount
        if (type !== undefined) transaction.type = type

        const updatedTransaction = await transaction.save()

        //track actions
        await logAudit({
            userId: req.user._id,
            action: "UPDATE_TRANSACTION",
            targetId: updatedTransaction._id,
            targetType: "Transaction",
            details: `Updated transaction: ${updatedTransaction.title}`,
            metadata: {
                amount: updatedTransaction.amount,
                type: updatedTransaction.type
            },
            req
        });

        res.json(updatedTransaction)

    } catch (error) {
        next(error)
        console.log(error)
    }
}

export const deleteTransaction = async (req, res, next) => {
    try {
        const { id } = req.params;

        const transaction = await Transaction.findOneAndUpdate(
            {
                _id: id,
                userId: new mongoose.Types.ObjectId(req.user._id),
                isDeleted: false
            },
            {
                isDeleted: true,
                deletedAt: null
            },
            { returnDocument: 'after' }
        );

        if (!transaction) {
            return res.status(404).json({
                message: "Transaction not found or already deleted"
            });
        }

        await logAudit({
            userId: req.user._id,
            action: "DELETE_TRANSACTION",
            targetId: transaction._id,
            targetType: "Transaction",
            details: `Soft deleted transaction: ${transaction.title}`,
            metadata: {
                amount: transaction.amount,
                type: transaction.type
            },
            req
        });

        res.json({
            message: "Transaction moved to trash successfully"
        });

    } catch (error) {
        next(error);
        console.log(error);
    }
};

export const restoreTransaction = async (req, res, next) => {
    try {
        const { id } = req.params;

        const transaction = await Transaction.findOneAndUpdate(
            {
                _id: id,
                userId: req.user._id,
                isDeleted: true
            },
            {
                isDeleted: false,
                deletedAt: null
            },
            { new: true }
        );

        if (!transaction) {
            return res.status(404).json({
                message: "Transaction not found or not deleted"
            });
        }

        await logAudit({
            userId: req.user._id,
            action: "RESTORE_TRANSACTION",
            targetId: transaction._id,
            targetType: "Transaction",
            details: `Restored transaction: ${transaction.title}`,
            req
        });

        res.json({
            message: "Transaction restored successfully"
        });

    } catch (error) {
        next(error);
        console.log(error);
    }
}


export const getTransactionById = async (req, res, next) => {
    try {
        const { id } = req.params

        const transaction = await Transaction.findOne({
            _id: id,
            userId: req.user._id,
            isDeleted: false
        })

        if (!transaction) {
            return res.status(404).json({
                message: "Transaction not found"
            })
        }

        res.json(transaction)

    } catch (error) {
        next(error)
        console.log(error)
    }
}
