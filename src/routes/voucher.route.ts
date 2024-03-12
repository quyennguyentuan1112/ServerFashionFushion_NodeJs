import express, { Express } from 'express'
import validate from '@/middlewares/validate.middleware'
import { validateAdmin } from '@/middlewares/admin.middlewate'
import { validateUser } from '@/middlewares/user.middleware'
import * as voucherController from '@/controllers/voucher.controller'
import * as voucherSchema from '@/schema/voucher.schema'




const router = express.Router()

const VoucherRoute = (app: Express) => {
    router.get('/', validateAdmin, voucherController.getAllVoucher)
    router.post('/',validateAdmin ,validate({schema: voucherSchema.createVoucher, part: "body"}), voucherController.createVoucher)
    return app.use('/voucher', router)
}

export default VoucherRoute