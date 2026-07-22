import express from "express";
const router = express.Router({ mergeParams: true });
import * as transactionController from "../controllers/transaction.js";
import auth from "../middlewares/auth.js";
import validateTransaction from "../middlewares/validateTransaction.js";
import checkAccountOwnership from "../middlewares/checkAccountOwnership.js";
import checkTransactionOwnership from "../middlewares/checkTransactionOwnership.js";

router.post("/", auth, checkAccountOwnership, validateTransaction, transactionController.create);
router.get("/", auth, checkAccountOwnership, transactionController.readAll);
router.get("/pending", auth, checkAccountOwnership, transactionController.readPending);
router.get("/populated", auth, checkAccountOwnership, transactionController.readPopulated);
router.put("/:transactionId", auth, checkTransactionOwnership, validateTransaction, transactionController.update);
router.delete("/:transactionId", auth, checkTransactionOwnership, transactionController.destroy);

export default router;
