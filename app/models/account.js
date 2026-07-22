import mongoose from "mongoose";

const accountSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        maxlength: 50
    },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {
    timestamps: true,
    toJSON: {
        transform: (doc, ret) => {
            const base = `/api/accounts/${ret._id}`;
            ret.links = [
                { rel: "update", method: "PUT", href: base },
                { rel: "delete", method: "DELETE", href: base },
                { rel: "create_transaction", method: "POST", href: `${base}/transactions` },
                { rel: "transactions", method: "GET", href: `${base}/transactions` },
                { rel: "pending_transactions", method: "GET", href: `${base}/transactions/pending` }
            ];
            return ret;
        }
    }
});

export default mongoose.model("Account", accountSchema);
