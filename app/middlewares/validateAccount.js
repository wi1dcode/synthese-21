export default (req, res, next) => {
    const { name } = req.body;

    if (!name || typeof name !== "string" || name.trim().length < 1 || name.trim().length > 50) {
        return res.status(422).json({
            message: "Validation failed: Name is required and must be less than 50 characters long."
        })
    }

    req.body.name = name.trim();

    next();
}
