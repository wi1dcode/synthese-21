import express from "express";
const router = express.Router({ mergeParams: true });
import * as transactionController from "../controllers/transaction.js";
import auth from "../middlewares/auth.js";
import validateTransaction from "../middlewares/validateTransaction.js";
import checkAccountAccess from "../middlewares/checkAccountAccess.js";
import checkTransactionAccess from "../middlewares/checkTransactionAccess.js";

router.post("/", auth, checkAccountAccess, validateTransaction, transactionController.create);
router.get("/", auth, checkAccountAccess, transactionController.readAll);
router.get("/pending", auth, checkAccountAccess, transactionController.readPending);
router.get("/populated", auth, checkAccountAccess, transactionController.readPopulated);
router.put("/:transactionId", auth, checkTransactionAccess, validateTransaction, transactionController.update);
router.delete("/:transactionId", auth, checkTransactionAccess, transactionController.destroy);

export default router;
