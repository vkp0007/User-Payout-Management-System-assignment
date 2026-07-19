import mongoose from "mongoose";

import Sale from "../models/Sale.js";
import Wallet from "../models/Wallet.js";
import Payout from "../models/Payout.js";

import {
    PAYOUT_TYPE,
    SALE_STATUS
} from "../utils/constants.js";

class AdvancePayoutService {

    async runAdvancePayout() {

        const session = await mongoose.startSession();

        try {

            session.startTransaction();

            const sales = await Sale.find({
                status: SALE_STATUS.PENDING,
                advancePaid: false
            }).session(session);

            if (sales.length === 0) {

                await session.commitTransaction();

                return {
                    processed: 0,
                    totalSales: 0
                };

            }

            let processed = 0;

            for (const sale of sales) {

                const advanceAmount = Number(
                    (sale.earning * 0.10).toFixed(2)
                );

                const wallet = await Wallet.findOne({
                    userId: sale.userId
                }).session(session);

                if (!wallet) {
                    throw new Error(`Wallet not found for user ${sale.userId}`);
                }

                wallet.withdrawableBalance += advanceAmount;
                wallet.withdrawableBalance = Number(
                    wallet.withdrawableBalance.toFixed(2)
                );

                await wallet.save({ session });

                await Payout.create(
                    [
                        {
                            userId: sale.userId,
                            saleId: sale._id,
                            amount: advanceAmount,
                            type: PAYOUT_TYPE.ADVANCE
                        }
                    ],
                    { session }
                );

                sale.advancePaid = true;
                sale.advanceAmount = advanceAmount;

                await sale.save({ session });

                processed++;

            }

            await session.commitTransaction();

            return {
                processed,
                totalSales: sales.length
            };

        } catch (error) {

            await session.abortTransaction();
            throw error;

        } finally {

            await session.endSession();

        }

    }

}

export default new AdvancePayoutService();