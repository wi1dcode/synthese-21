import mongoose from "mongoose";
import Account from "../models/account.js";
import Transaction from "../models/transaction.js";

export const create = async (req, res) => {
    try {
        const account = await Account.create({
            name: req.body.name,
            user_id: req.auth.userId
        });

        res.status(201).json(account);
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

        const accountsWithBalance = accounts.map(account => {
            const hydrated = Account.hydrate(account).toJSON();
            hydrated.balance = account.balance;
            return hydrated;
        });

        res.status(200).json(accountsWithBalance);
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

        res.status(200).json(account);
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
