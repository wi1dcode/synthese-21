import express from "express";
const router = express.Router();
import * as accountController from "../controllers/account.js";
import auth from "../middlewares/auth.js";
import validateAccount from "../middlewares/validateAccount.js";
import checkAccountOwnership from "../middlewares/checkAccountOwnership.js";
import transactionRoutes from "./transaction.js";

router.get("/global-balance", auth, accountController.globalBalance);

router.post("/", auth, validateAccount, accountController.create);
router.get("/", auth, accountController.readAll);

router.put("/:accountId", auth, checkAccountOwnership, validateAccount, accountController.update);
router.delete("/:accountId", auth, checkAccountOwnership, accountController.destroy);

router.use("/:accountId/transactions", transactionRoutes);

export default router;
