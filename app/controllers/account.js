import mongoose from "mongoose";
import Account from "../models/account.js";
import Transaction from "../models/transaction.js";

const getAccountLinks = (req, accountId) => {
    const baseUrl = `${req.protocol}://${req.get("host")}/api/accounts`;
    return [
        {
            rel: "self",
            method: "GET",
            href: `${baseUrl}/${accountId}/transactions`,
        },
        {
            rel: "update",
            method: "PATCH",
            href: `${baseUrl}/${accountId}`,
        },
        {
            rel: "delete",
            method: "DELETE",
            href: `${baseUrl}/${accountId}`,
        }
    ]
}

export const create = async (req, res) => {
    try {
        const account = await Account.create({
            name: req.body.name,
            user_id: req.auth.userId
        });

        res.status(201).json({
            ...account.toObject(),
            links: getAccountLinks(req, account._id)
        });
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while creating account."
        })
    }
}

export const readAll = async (req, res) => {
    try {
        const accounts = await Account.aggregate([
            { $match: { user_id: new mongoose.Types.ObjectId(req.auth.userId) } },
            {
                $lookup: {
                    from: "transactions",
                    localField: "_id",
                    foreignField: "account_id",
                    as: "transactions"
                }
            },
            {
                $addFields: {
                    balance: {
                        $reduce: {
                            input: "$transactions",
                            initialValue: 0,
                            in: {
                                $add: [
                                    "$$value",
                                    {
                                        $cond: [
                                            { $eq: ["$$this.type", "credit"] },
                                            "$$this.amount",
                                            { $multiply: ["$$this.amount", -1] }
                                        ]
                                    }
                                ]
                            }
                        }
                    }
                }
            },
            { $project: { transactions: 0 } }
        ]);

        const accountsWithLinks = accounts.map(account => ({
            ...account,
            links: getAccountLinks(req, account._id)
        }));

        res.status(200).json(accountsWithLinks);
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while retrieving accounts."
        })
    }
}

export const update = async (req, res) => {
    try {
        const account = res.locals.account;
        account.name = req.body.name;
        await account.save();

        res.status(200).json({
            ...account.toObject(),
            links: getAccountLinks(req, account._id)
        });
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while updating account."
        })
    }
}

export const destroy = async (req, res) => {
    try {
        const account = res.locals.account;

        await Transaction.deleteMany({ account_id: account._id });
        await account.deleteOne();

        res.status(204).send();
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while deleting account."
        })
    }
}

export const globalBalance = async (req, res) => {
    try {
        const result = await Account.aggregate([
            { $match: { user_id: new mongoose.Types.ObjectId(req.auth.userId) } },
            {
                $lookup: {
                    from: "transactions",
                    localField: "_id",
                    foreignField: "account_id",
                    as: "transactions"
                }
            },
            { $unwind: { path: "$transactions", preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: null,
                    globalBalance: {
                        $sum: {
                            $cond: [
                                { $eq: ["$transactions.type", "credit"] },
                                "$transactions.amount",
                                { $multiply: ["$transactions.amount", -1] }
                            ]
                        }
                    }
                }
            }
        ]);

        const globalBalance = result.length > 0 ? result[0].globalBalance : 0;

        res.status(200).json({ globalBalance });
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while retrieving global balance."
        })
    }
}

export const monthlyStats = async (req, res) => {
    try {
        const account = res.locals.account;
        const [year, month] = req.params.month.split("-").map(Number);

        const start = new Date(year, month - 1, 1);
        const end = new Date(year, month, 1);

        const result = await Transaction.aggregate([
            {
                $match: {
                    account_id: account._id,
                    category: req.params.category,
                    type: "debit",
                    date: { $gte: start, $lt: end }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const total = result.length > 0 ? result[0].total : 0;

        res.status(200).json({
            account: account.name,
            month: req.params.month,
            category: req.params.category,
            total
        });
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while retrieving statistics."
        })
    }
}
