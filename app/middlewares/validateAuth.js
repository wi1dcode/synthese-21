export default (req, res, next) => {
    const { email, password } = req.body;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        return res.status(422).json({
            message: "Validation failed: A valid email address is required"
        })
    }

    if (!password) {
        return res.status(422).json({
            message: "Validation failed: Password is required"
        })
    }

    if (req.path.includes("register")) {
        const passwordRegex = /^(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
        if (!passwordRegex.test(password)) {
            return res.status(422).json({
                message: "Validation failed: Password must be at least 8 characters long and contain at least one number and one special character."
            })
        }
    }

    next();
}
