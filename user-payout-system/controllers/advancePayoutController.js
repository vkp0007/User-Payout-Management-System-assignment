import advancePayoutService from "../services/advancePayoutService.js";

class AdvancePayoutController {

    async run(req, res) {

        try {

            const result = await advancePayoutService.runAdvancePayout();

            res.status(200).json({
                success: true,
                data: result
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: error.message
            });

        }

    }

}

export default new AdvancePayoutController();