import express, { Express } from 'express'
import validate from '@/middlewares/validate.middleware'
import { validateAdmin } from '@/middlewares/admin.middlewate'
import { validateUser } from '@/middlewares/user.middleware'
import * as voucherController from '@/controllers/voucher.controller'
import * as voucherSchema from '@/schema/voucher.schema'




const router = express.Router()

const VoucherRoute = (app: Express) => {
    router.get('/', voucherController.getAllVoucher)
    router.post('/',validate({schema: voucherSchema.createVoucher, part: "body"}), voucherController.createVoucher)
    router.get('/user', validateUser, voucherController.userGetAllVoucher)
    router.delete('/',validate({schema: voucherSchema.deleteVoucher, part: 'query'}) , voucherController.deleteVoucher)
    router.patch('/update-info',validate({schema: voucherSchema.updateVoucherInfo, part: 'body'}), voucherController.updateVoucherInfo)
    router.patch('/update-range',validate({schema: voucherSchema.updateVoucherRange, part: 'body'}), voucherController.updateVoucherRange)
    router.patch('/user',validate({schema: voucherSchema.updateUserOwnVoucher, part: 'body'}), voucherController.updateUserOwnVoucher)
    return app.use('/voucher', router)
}

export default VoucherRoute