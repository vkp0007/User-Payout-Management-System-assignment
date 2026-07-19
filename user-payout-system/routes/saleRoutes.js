import express from "express";
import saleController from "../controllers/saleController.js";

const router = express.Router();

router.post("/", saleController.createSale);

router.put("/:saleId/reconcile", saleController.reconcileSale);

export default router;