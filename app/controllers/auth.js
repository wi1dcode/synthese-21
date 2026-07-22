import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

export const register = async (req, res) => {
    try {
        const user = await User.create({
            email: req.body.email,
            password: req.body.password
        });

        res.status(201).json({
            id: user._id,
            email: user.email
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: "E-mail is already taken" });
        }
        res.status(err.status || 500).json({
            message: err.message || "Some error occured while creating user."
        })
    }
}

export const login = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });

        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        const passwordMatch = await bcrypt.compare(req.body.password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ message: "Invalid Credentials" });
        }

        const token = jwt.sign({ id: user._id }, process.env.TOKEN_SECRET, {
            expiresIn: Number(process.env.JWT_EXPIRATION)
        });

        return res.status(200).json({
            accessToken: token,
            user: {
                id: user._id,
                email: user.email
            }
        });
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message || `Some error occured while retrieving user with email ${req.body.email}.`
        })
    }
}
