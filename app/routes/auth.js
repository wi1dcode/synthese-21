import express from "express";
const router = express.Router();
import * as authController from "../controllers/auth.js";
import validateAuth from "../middlewares/validateAuth.js";

router.post("/register", validateAuth, authController.register);
router.post("/login", validateAuth, authController.login);

export default router;
