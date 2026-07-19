import mongoose from "mongoose";

import User from "../models/User.js";
import Sale from "../models/Sale.js";
import Wallet from "../models/Wallet.js";
import Payout from "../models/Payout.js";

import {
    SALE_STATUS,
    PAYOUT_TYPE
} from "../utils/constants.js";

class SaleService {

    async createSale(data) {

        const { userId, product, brand, earning } = data;

        const user = await User.findById(userId);

        if (!user) {
            throw new Error("User not found");
        }

        if (earning <= 0) {
            throw new Error("Earning must be greater than 0");
        }

        return await Sale.create({
            userId,
            product,
            brand,
            earning
        });

    }

    async reconcileSale(saleId, status) {

        if (
            status !== SALE_STATUS.APPROVED &&
            status !== SALE_STATUS.REJECTED
        ) {
            throw new Error("Invalid status");
        }

        const session = await mongoose.startSession();

        try {

            session.startTransaction();

            const sale = await Sale.findById(saleId).session(session);

            if (!sale) {
                throw new Error("Sale not found");
            }

            if (sale.status !== SALE_STATUS.PENDING) {
                throw new Error("Sale is already reconciled");
            }

            const wallet = await Wallet.findOne({
                userId: sale.userId
            }).session(session);

            if (!wallet) {
                throw new Error("Wallet not found");
            }

            switch (status) {

                case SALE_STATUS.APPROVED: {

                    const finalAmount = Number(
                        (sale.earning - sale.advanceAmount).toFixed(2)
                    );

                    wallet.withdrawableBalance += finalAmount;
                    wallet.withdrawableBalance = Number(
                        wallet.withdrawableBalance.toFixed(2)
                    );

                    await wallet.save({ session });

                    await Payout.create(
                        [
                            {
                                userId: sale.userId,
                                saleId: sale._id,
                                amount: finalAmount,
                                type: PAYOUT_TYPE.FINAL
                            }
                        ],
                        { session }
                    );

                    sale.status = SALE_STATUS.APPROVED;

                    break;
                }

                case SALE_STATUS.REJECTED: {

                    if (sale.advancePaid) {

                        wallet.withdrawableBalance -= sale.advanceAmount;
                        wallet.withdrawableBalance = Number(
                            wallet.withdrawableBalance.toFixed(2)
                        );

                        await wallet.save({ session });

                        await Payout.create(
                            [
                                {
                                    userId: sale.userId,
                                    saleId: sale._id,
                                    amount: sale.advanceAmount,
                                    type: PAYOUT_TYPE.ADJUSTMENT
                                }
                            ],
                            { session }
                        );

                    }

                    sale.status = SALE_STATUS.REJECTED;

                    break;
                }

            }

            await sale.save({ session });

            await session.commitTransaction();

            return sale;

        } catch (error) {

            await session.abortTransaction();
            throw error;

        } finally {

            await session.endSession();

        }

    }

}

export default new SaleService();