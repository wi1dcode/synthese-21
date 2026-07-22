import express from "express";
const router = express.Router();
import * as accountController from "../controllers/account.js";
import auth from "../middlewares/auth.js";
import validateAccount from "../middlewares/validateAccount.js";
import checkAccountAccess from "../middlewares/checkAccountAccess.js";
import transactionRoutes from "./transaction.js";

router.get("/global-balance", auth, accountController.globalBalance);

router.post("/", auth, validateAccount, accountController.create);
router.get("/", auth, accountController.readAll);

router.patch("/:accountId", auth, checkAccountAccess, validateAccount, accountController.update);
router.delete("/:accountId", auth, checkAccountAccess, accountController.destroy);

router.use("/:accountId/transactions", transactionRoutes);

router.get("/:accountId/:month/:category", auth, checkAccountAccess, accountController.monthlyStats);

export default router;
