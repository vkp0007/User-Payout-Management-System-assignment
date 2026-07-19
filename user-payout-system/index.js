import express from "express";
import dotenv from "dotenv";

import { databaseConnection } from "./config/databaseConnection.js";

import userRoutes from "./routes/userRoutes.js";
import saleRoutes from "./routes/saleRoutes.js";
import advancePayoutRoutes from "./routes/advancePayoutRoutes.js";
import withdrawalRoutes from "./routes/withdrawalRoutes.js";

dotenv.config();

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 5000;

try {

    await databaseConnection();

    app.get("/", (req, res) => {
        res.status(200).json({
            success: true,
            message: "Affiliate Payout System API is running"
        });
    });

    app.use("/users", userRoutes);
    app.use("/sales", saleRoutes);
    app.use("/advance-payout", advancePayoutRoutes);
    app.use("/withdrawals", withdrawalRoutes);

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });

} catch (error) {

    console.error("Failed to start server:", error.message);
    process.exit(1);

}