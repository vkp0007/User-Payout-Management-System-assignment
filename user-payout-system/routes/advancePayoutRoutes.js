import express from "express";
import advancePayoutController from "../controllers/advancePayoutController.js";

const router = express.Router();

router.post("/run", advancePayoutController.run);

export default router;