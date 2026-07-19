import mongoose from "mongoose";

import Wallet from "../models/Wallet.js";
import Withdrawal from "../models/Withdrawal.js";

import { WITHDRAWAL_STATUS } from "../utils/constants.js";

class WithdrawalService {

    async withdraw(userId, amount) {

        const session = await mongoose.startSession();

        try {

            session.startTransaction();

            const wallet = await Wallet.findOne({
                userId
            }).session(session);

            if (!wallet) {
                throw new Error("Wallet not found");
            }

            if (amount <= 0) {
                throw new Error("Amount must be greater than 0");
            }

            if (wallet.withdrawableBalance < amount) {
                throw new Error("Insufficient wallet balance");
            }

            if (wallet.lastWithdrawalAt) {

                const hours =
                    (Date.now() - wallet.lastWithdrawalAt.getTime()) /
                    (1000 * 60 * 60);

                if (hours < 24) {
                    throw new Error(
                        "Withdrawal allowed only once every 24 hours"
                    );
                }

            }

            wallet.withdrawableBalance -= amount;
            wallet.withdrawableBalance = Number(
                wallet.withdrawableBalance.toFixed(2)
            );

            wallet.lastWithdrawalAt = new Date();

            await wallet.save({ session });

            const [withdrawal] = await Withdrawal.create(
                [
                    {
                        userId,
                        amount
                    }
                ],
                { session }
            );

            await session.commitTransaction();

            return withdrawal;

        } catch (error) {

            await session.abortTransaction();
            throw error;

        } finally {

            await session.endSession();

        }

    }

    async recoverWithdrawal(withdrawalId, status) {

        const session = await mongoose.startSession();

        try {

            session.startTransaction();

            const withdrawal = await Withdrawal.findById(
                withdrawalId
            ).session(session);

            if (!withdrawal) {
                throw new Error("Withdrawal not found");
            }

            if (
                ![
                    WITHDRAWAL_STATUS.FAILED,
                    WITHDRAWAL_STATUS.REJECTED,
                    WITHDRAWAL_STATUS.CANCELLED
                ].includes(status)
            ) {
                throw new Error("Invalid recovery status");
            }

            if (withdrawal.status !== WITHDRAWAL_STATUS.PENDING) {
                throw new Error("Withdrawal already processed");
            }

            const wallet = await Wallet.findOne({
                userId: withdrawal.userId
            }).session(session);

            if (!wallet) {
                throw new Error("Wallet not found");
            }

            wallet.withdrawableBalance += withdrawal.amount;
            wallet.withdrawableBalance = Number(
                wallet.withdrawableBalance.toFixed(2)
            );

            await wallet.save({ session });

            withdrawal.status = status;

            await withdrawal.save({ session });

            await session.commitTransaction();

            return withdrawal;

        } catch (error) {

            await session.abortTransaction();
            throw error;

        } finally {

            await session.endSession();

        }

    }

}

export default new WithdrawalService();