import express, { Express } from 'express'
import validate from '@/middlewares/validate.middleware'
import { validateAdmin } from '@/middlewares/admin.middlewate'
import { validateUser } from '@/middlewares/user.middleware'
import {
  createOrder,
  getOrderDetail,
  getOrderOfUser,
  getVoucherPreOrder,
  preOrderInfo,
  updateOrderStateAdmin,
  updateOrderStateUser
} from '@/controllers/order.controller'
import { createOrderSchema, getOrderDetailSchema, updateOrderStateSchema } from '@/schema/order.schema'

const router = express.Router()

const VoucherRoute = (app: Express) => {
  router.get('/pre-order', validateUser, preOrderInfo)
  router.get('/voucher', validateUser, getVoucherPreOrder)
  router.post('/create', validateUser, validate({ schema: createOrderSchema, part: 'body' }), createOrder)
  router.get('/user', validateUser, getOrderOfUser)
  router.get('/detail', validateUser, validate({ schema: getOrderDetailSchema, part: 'query' }), getOrderDetail)
  router.patch('/state-user', validateUser, validate({schema: updateOrderStateSchema, part: 'query'}), updateOrderStateUser)
  router.patch('/state-admin', validateAdmin, validate({schema: updateOrderStateSchema, part: 'query'}), updateOrderStateAdmin)

  return app.use('/order', router)
}

export default VoucherRoute
