import mongoose from "mongoose";
import { SALE_STATUS } from "../utils/constants.js";

const saleSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        product: {
            type: String,
            required: true,
            trim: true
        },

        brand: {
            type: String,
            required: true,
            trim: true
        },

        earning: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: Object.values(SALE_STATUS),
            default: SALE_STATUS.PENDING
        },

        advancePaid: {
            type: Boolean,
            default: false
        },

        advanceAmount: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model("Sale", saleSchema);