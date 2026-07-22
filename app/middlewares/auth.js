import jwt from "jsonwebtoken";

export default (req, res, next) => {
    try {
        if (!req.headers.authorization) {
            return res.status(401).json({ message: "Missing token." })
        }

        const token = req.headers.authorization.split(" ")[1];

        const decodedToken = jwt.verify(token, process.env.TOKEN_SECRET);
        const userId = decodedToken.id;

        req.auth = { userId };

        next();
    } catch (err) {
        console.log(err);
        res.status(401).json({
            message: "Unauthorized request."
        })
    }
}
