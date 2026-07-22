import mongoose from "mongoose";
import Transaction from "../models/transaction.js";

const getTransactionLinks = (req, accountId, transactionId) => {
    const baseUrl = `${req.protocol}://${req.get("host")}/api/accounts/${accountId}/transactions`;
    return [
        {
            rel: "self",
            method: "GET",
            href: `${baseUrl}`,
        },
        {
            rel: "update",
            method: "PUT",
            href: `${baseUrl}/${transactionId}`,
        },
        {
            rel: "delete",
            method: "DELETE",
            href: `${baseUrl}/${transactionId}`,
        }
    ]
}

const computeBalance = async (accountId) => {
    const result = await Transaction.aggregate([
        { $match: { account_id: new mongoose.Types.ObjectId(accountId) } },
        {
            $group: {
                _id: null,
                balance: {
                    $sum: {
                        $cond: [
                            { $eq: ["$type", "credit"] },
                            "$amount",
                            { $multiply: ["$amount", -1] }
                        ]
                    }
                }
            }
        }
    ]);

    return result.length > 0 ? result[0].balance : 0;
}

export const create = async (req, res) => {
    try {
        const account = res.locals.account;

        const transaction = await Transaction.create({
            ...req.body,
            account_id: account._id
        });

        const balance = await computeBalance(account._id);

        res.status(201).json({
            transaction: {
                ...transaction.toObject(),
                links: getTransactionLinks(req, account._id, transaction._id)
            },
            balance
        });
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while creating transaction."
        })
    }
}

export const readAll = async (req, res) => {
    try {
        const account = res.locals.account;

        const transactions = await Transaction.find({ account_id: account._id });

        const transactionsWithLinks = transactions.map(transaction => ({
            ...transaction.toObject(),
            links: getTransactionLinks(req, account._id, transaction._id)
        }));

        const balance = await computeBalance(account._id);

        res.status(200).json({
            transactions: transactionsWithLinks,
            balance
        });
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while retrieving transactions."
        })
    }
}

export const readPending = async (req, res) => {
    try {
        const account = res.locals.account;

        const transactions = await Transaction.find({ account_id: account._id, is_pending: true });

        const transactionsWithLinks = transactions.map(transaction => ({
            ...transaction.toObject(),
            links: getTransactionLinks(req, account._id, transaction._id)
        }));

        res.status(200).json(transactionsWithLinks);
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while retrieving transactions."
        })
    }
}

export const readPopulated = async (req, res) => {
    try {
        const account = res.locals.account;

        const transactions = await Transaction.find({ account_id: account._id }).populate("account_id");

        res.status(200).json(transactions);
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while retrieving transactions."
        })
    }
}

export const update = async (req, res) => {
    try {
        const transaction = res.locals.transaction;
        const accountId = transaction.account_id._id;

        transaction.set(req.body);
        await transaction.save();

        const balance = await computeBalance(accountId);

        res.status(200).json({
            transaction: {
                ...transaction.toObject(),
                account_id: accountId,
                links: getTransactionLinks(req, accountId, transaction._id)
            },
            balance
        });
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while updating transaction."
        })
    }
}

export const destroy = async (req, res) => {
    try {
        const transaction = res.locals.transaction;

        await transaction.deleteOne();

        res.status(204).send();
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while deleting transaction."
        })
    }
}
