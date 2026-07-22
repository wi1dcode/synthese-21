export default (req, res, next) => {
    const { label, type, amount, date, payment_method, is_pending, category } = req.body;

    if (!label || typeof label !== "string" || label.trim().length < 2 || label.trim().length > 50) {
        return res.status(422).json({
            message: "Validation failed: Label is required and must be between 2 and 50 characters long."
        })
    }

    if (!type || !["credit", "debit"].includes(type)) {
        return res.status(422).json({
            message: "Validation failed: Type is required and must be either credit or debit."
        })
    }

    if (amount === undefined || typeof amount !== "number" || isNaN(amount)) {
        return res.status(422).json({
            message: "Validation failed: Amount is required and must be a number."
        })
    }

    if (!date || isNaN(new Date(date).getTime())) {
        return res.status(422).json({
            message: "Validation failed: A valid date is required."
        })
    }

    if (!payment_method || !["Credit Card", "Direct Deposit", "Cash", "Bank Transfer"].includes(payment_method)) {
        return res.status(422).json({
            message: "Validation failed: Payment method is required and must be a valid value."
        })
    }

    if (typeof is_pending !== "boolean") {
        return res.status(422).json({
            message: "Validation failed: is_pending is required and must be a boolean."
        })
    }

    if (!category || !["Food", "Income", "Shopping", "Housing", "Travel"].includes(category)) {
        return res.status(422).json({
            message: "Validation failed: Category is required and must be a valid value."
        })
    }

    req.body.label = label.trim();

    next();
}
