import express from "express";
import withdrawalController from "../controllers/withdrawalController.js";

const router = express.Router();

router.post("/", withdrawalController.withdraw);

router.put(
    "/:withdrawalId/recover",
    withdrawalController.recoverWithdrawal
);

export default router;