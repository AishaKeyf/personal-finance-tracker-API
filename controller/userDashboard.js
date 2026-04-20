import Transaction from "../models/transactions.js";
import mongoose from "mongoose";

export const getUserDashboard = async (req, res, next) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user._id);

        const result = await Transaction.aggregate([
            {
                $match: {
                    userId,
                    isDeleted: false
                }
            },

            {
                $facet: {

                    //TOTALS + BALANCE/NET
                    totals: [
                        {
                            $group: {
                                _id: null,

                                income: {
                                    $sum: {
                                        $cond: [{ $eq: ["$type", "income"] }, "$amount", 0]
                                    }
                                },

                                expense: {
                                    $sum: {
                                        $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0]
                                    }
                                },

                                loan: {
                                    $sum: {
                                        $cond: [{ $eq: ["$type", "loan"] }, "$amount", 0]
                                    }
                                },

                                debt: {
                                    $sum: {
                                        $cond: [{ $eq: ["$type", "debt"] }, "$amount", 0]
                                    }
                                }
                            }
                        },

                        {
                            $project: {
                                _id: 0,
                                income: 1,
                                expense: 1,
                                loan: 1,
                                debt: 1,

                                balance: {
                                    $subtract: [
                                        { $add: ["$income", "$loan"] },
                                        { $add: ["$expense", "$debt"] }
                                    ]
                                }
                            }
                        }
                    ],

                    //RECENT TRANSACTIONS
                    recentTransactions: [
                        { $sort: { createdAt: -1 } },
                        { $limit: 5 },
                        {
                            $project: {
                                _id: 0,
                                title: 1,
                                amount: 1,
                                type: 1
                            }
                        }
                    ],

                    //MONTHLY TREND
                    monthlyTrend: [
                        {
                            $group: {
                                _id: {
                                    year: { $year: "$date" },
                                    month: { $month: "$date" }
                                },
                                value: { $sum: "$amount" }
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                label: {
                                    $concat: [
                                        { $toString: "$_id.year" },
                                        "-",
                                        { $toString: "$_id.month" }
                                    ]
                                },
                                value: 1
                            }
                        },
                        { $sort: { label: 1 } }
                    ],

                    //TOP CATEGORIES (AMOUNT + COUNT)
                    topCategories: [
                        {
                            $group: {
                                _id: "$categories",
                                totalAmount: { $sum: "$amount" },
                                count: { $sum: 1 }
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

                        { $unwind: "$category" },

                        {
                            $project: {
                                _id: 0,
                                name: "$category.name",
                                totalAmount: 1,
                                count: 1
                            }
                        }
                    ]
                }
            }
        ]);

        const data = result[0];

        const totals = data.totals[0] || {
            income: 0,
            expense: 0,
            loan: 0,
            debt: 0,
            balance: 0
        };

        const topCatAmount = data.topCategories
            .sort((a, b) => b.totalAmount - a.totalAmount)
            .slice(0, 5)
            .map(c => ({ name: c.name, value: c.totalAmount }));

        const topCatCount = data.topCategories
            .sort((a, b) => b.count - a.count)
            .slice(0, 5)
            .map(c => ({ name: c.name, value: c.count }));

        res.json({
            ...totals,
            monthlyTrend: data.monthlyTrend,
            recentTransactions: data.recentTransactions,
            topCatAmount,
            topCatCount
        });

    } catch (error) {
        next(error);
    }
}

