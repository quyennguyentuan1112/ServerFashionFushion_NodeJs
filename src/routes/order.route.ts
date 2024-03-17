import express, { Express } from 'express'
import validate from '@/middlewares/validate.middleware'
import { validateAdmin } from '@/middlewares/admin.middlewate'
import { validateUser } from '@/middlewares/user.middleware'
import { createOrder, getVoucherPreOrder, preOrderInfo } from '@/controllers/order.controller'
import { createOrderSchema } from '@/schema/order.schema'

const router = express.Router()

const VoucherRoute = (app: Express) => {
  router.get('/pre-order', validateUser, preOrderInfo)
  router.get('/voucher', validateUser, getVoucherPreOrder)
  router.post('/create', validateUser, validate({ schema: createOrderSchema, part: 'body' }), createOrder)

  return app.use('/order', router)
}

export default VoucherRoute
