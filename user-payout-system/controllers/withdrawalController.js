import withdrawalService from "../services/withdrawalService.js";

class WithdrawalController {

    async withdraw(req, res) {

        try {

            const { userId, amount } = req.body;

            const withdrawal = await withdrawalService.withdraw(
                userId,
                amount
            );

            res.status(201).json({
                success: true,
                data: withdrawal
            });

        } catch (error) {

            res.status(400).json({
                success: false,
                message: error.message
            });

        }

    }

    async recoverWithdrawal(req, res) {

        try {

            const withdrawal = await withdrawalService.recoverWithdrawal(
                req.params.withdrawalId,
                req.body.status
            );

            res.status(200).json({
                success: true,
                data: withdrawal
            });

        } catch (error) {

            res.status(400).json({
                success: false,
                message: error.message
            });

        }

    }

}

export default new WithdrawalController();