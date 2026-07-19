import saleService from "../services/saleService.js";

class SaleController {

    async createSale(req, res) {

        try {

            const sale = await saleService.createSale(req.body);

            res.status(201).json({
                success: true,
                data: sale
            });

        } catch (error) {

            res.status(400).json({
                success: false,
                message: error.message
            });

        }

    }

    async reconcileSale(req, res) {

        try {

            const sale = await saleService.reconcileSale(
                req.params.saleId,
                req.body.status
            );

            res.status(200).json({
                success: true,
                data: sale
            });

        } catch (error) {

            res.status(400).json({
                success: false,
                message: error.message
            });

        }

    }

}

export default new SaleController();