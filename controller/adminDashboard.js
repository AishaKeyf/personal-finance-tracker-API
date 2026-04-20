import Transaction from "../models/transactions.js";
import User from "../models/users.js";
import mongoose from "mongoose"


export const getDashboardAnalytics = async (req, res, next) => {
    try {
        const SIX_MONTHS_AGO = new Date();
        SIX_MONTHS_AGO.setMonth(SIX_MONTHS_AGO.getMonth() - 6);

        const [userCount, analytics] = await Promise.all([
            User.countDocuments({ isDeleted: false }),

            Transaction.aggregate([
                {
                    $match: {
                        isDeleted: false,
                        createdAt: { $gte: SIX_MONTHS_AGO }
                    }
                },

                {
                    $facet: {

                        // 🔹 totals by type (income, expense, loan, debt, etc.)
                        totalsByType: [
                            {
                                $group: {
                                    _id: "$type",
                                    total: { $sum: "$amount" }
                                }
                            },
                            {
                                $project: {
                                    _id: 0,
                                    k: "$_id",
                                    v: { $round: ["$total", 2] }
                                }
                            }
                        ],

                        // 🔹 monthly trend (compressed)
                        monthlyTrend: [
                            {
                                $group: {
                                    _id: {
                                        y: { $year: "$createdAt" },
                                        m: { $month: "$createdAt" }
                                    },
                                    total: { $sum: "$amount" }
                                }
                            },
                            {
                                $project: {
                                    _id: 0,
                                    label: {
                                        $concat: [
                                            { $toString: "$_id.y" },
                                            "-",
                                            {
                                                $cond: [
                                                    { $lt: ["$_id.m", 10] },
                                                    { $concat: ["0", { $toString: "$_id.m" }] },
                                                    { $toString: "$_id.m" }
                                                ]
                                            }
                                        ]
                                    },
                                    value: { $round: ["$total", 2] }
                                }
                            },
                            { $sort: { label: 1 } }
                        ],

                        // 🔹 total transaction count
                        totalTransactions: [
                            { $count: "count" }
                        ],

                        // 🔹 average transaction
                        avgTransaction: [
                            {
                                $group: {
                                    _id: null,
                                    avg: { $avg: "$amount" }
                                }
                            },
                            {
                                $project: {
                                    _id: 0,
                                    value: { $round: ["$avg", 2] }
                                }
                            }
                        ],

                        // 🔹 top categories by amount
                        topCategoriesByAmount: [
                            {
                                $group: {
                                    _id: "$categories",
                                    total: { $sum: "$amount" }
                                }
                            },
                            { $sort: { total: -1 } },
                            { $limit: 5 },

                            {
                                $lookup: {
                                    from: "categories",
                                    localField: "_id",
                                    foreignField: "_id",
                                    as: "cat"
                                }
                            },
                            { $unwind: { path: "$cat", preserveNullAndEmptyArrays: true } },

                            {
                                $project: {
                                    _id: 0,
                                    name: "$cat.name",
                                    value: { $round: ["$total", 2] }
                                }
                            }
                        ],

                        // 🔹 top categories by count
                        topCategoriesByCount: [
                            {
                                $group: {
                                    _id: "$categories",
                                    count: { $sum: 1 }
                                }
                            },
                            { $sort: { count: -1 } },
                            { $limit: 5 },

                            {
                                $lookup: {
                                    from: "categories",
                                    localField: "_id",
                                    foreignField: "_id",
                                    as: "cat"
                                }
                            },
                            { $unwind: { path: "$cat", preserveNullAndEmptyArrays: true } },

                            {
                                $project: {
                                    _id: 0,
                                    name: "$cat.name",
                                    value: "$count"
                                }
                            }
                        ]
                    }
                }
            ])
        ]);

        const data = analytics[0];

        // convert [{k,v}] → [[k,v]] (compact)
        const totals = data.totalsByType.map(i => [i.k, i.v]);

        res.json({
            users: userCount,
            txCount: data.totalTransactions[0]?.count || 0,
            avg: data.avgTransaction[0]?.value || 0,

            totals, // supports income, expense, loan, debt dynamically

            trend: data.monthlyTrend,

            topCatAmount: data.topCategoriesByAmount,
            topCatCount: data.topCategoriesByCount
        });

    } catch (err) {
        console.log(err);
        next(err);
    }
};