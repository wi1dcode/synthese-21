import express from "express";
import authRoutes from "./auth.js";
import accountRoutes from "./account.js";

const router = express.Router();
router.use("/auth", authRoutes);
router.use("/accounts", accountRoutes);

export default router;
