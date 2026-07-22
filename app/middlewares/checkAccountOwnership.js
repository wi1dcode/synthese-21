import mongoose from "mongoose";
import Account from "../models/account.js";

export default async (req, res, next) => {
    try {
        const accountId = req.params.accountId;

        if (!mongoose.isValidObjectId(accountId)) {
            return res.status(400).json({ message: "Invalid account ID." });
        }

        const account = await Account.findById(accountId);

        if (!account) {
            return res.status(404).json({ message: "Account not found." });
        }

        if (account.user_id.toString() !== req.auth.userId) {
            return res.status(403).json({ message: "Access forbidden." });
        }

        res.locals.account = account;

        next();
    } catch (err) {
        return res.status(err.status || 500).json({
            message: err.message || "An error occured while verifying permissions."
        })
    }
}
