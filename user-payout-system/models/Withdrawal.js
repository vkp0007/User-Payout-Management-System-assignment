import mongoose from "mongoose";
import { WITHDRAWAL_STATUS } from "../utils/constants.js";

const withdrawalSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: Object.values(WITHDRAWAL_STATUS),
            default: WITHDRAWAL_STATUS.PENDING
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model("Withdrawal", withdrawalSchema);