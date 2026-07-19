import mongoose from "mongoose";
import { PAYOUT_TYPE } from "../utils/constants.js";

const payoutSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        saleId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Sale",
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },

        type: {
            type: String,
            enum: Object.values(PAYOUT_TYPE),
            required: true
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model("Payout", payoutSchema);