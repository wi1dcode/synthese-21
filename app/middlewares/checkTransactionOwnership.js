import mongoose from "mongoose";
import Transaction from "../models/transaction.js";

export default async (req, res, next) => {
    try {
        const transactionId = req.params.transactionId;

        if (!mongoose.isValidObjectId(transactionId)) {
            return res.status(400).json({ message: "Invalid transaction ID." });
        }

        const transaction = await Transaction.findById(transactionId).populate("account_id");

        if (!transaction || !transaction.account_id) {
            return res.status(404).json({ message: "Transaction not found." });
        }

        if (transaction.account_id._id.toString() !== req.params.accountId) {
            return res.status(404).json({ message: "Transaction not found." });
        }

        if (transaction.account_id.user_id.toString() !== req.auth.userId) {
            return res.status(403).json({ message: "Access forbidden." });
        }

        transaction.account_id = transaction.account_id._id;

        res.locals.transaction = transaction;

        next();
    } catch (err) {
        return res.status(err.status || 500).json({
            message: err.message || "An error occured while verifying permissions."
        })
    }
}
