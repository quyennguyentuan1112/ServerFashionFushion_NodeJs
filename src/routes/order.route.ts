import express, { Express } from 'express'
import validate from '@/middlewares/validate.middleware'
import { validateAdmin } from '@/middlewares/admin.middlewate'
import { validateUser } from '@/middlewares/user.middleware'
import {
  createOrder,
  createPaymentLink,
  getAllOrder,
  getOrderDetail,
  getOrderOfUser,
  getOrderOfUserFromAdmin,
  payosTransferHandler,
  updateOrderStateAdmin,
  updateOrderStateUser
} from '@/controllers/order.controller'
import {
  createOrderSchema,
  createPaymentLinkSchema,
  getOrderDetailSchema,
  getOrderOfUserFromAdminSchema,
  payosHandlePaymentSchema,
  updateOrderStateSchema
} from '@/schema/order.schema'

const router = express.Router()

const OrderRoute = (app: Express) => {
  router.post('/payment/create', validate({ schema: createPaymentLinkSchema, part: 'body' }), createPaymentLink)
  router.post('/payment/transfer', validate({ schema: payosHandlePaymentSchema, part: 'body' }), payosTransferHandler)

  router.post('/create', validateUser, validate({ schema: createOrderSchema, part: 'body' }), createOrder)
  router.get('/user', validateUser, getOrderOfUser)
  router.get('/detail', validate({ schema: getOrderDetailSchema, part: 'query' }), getOrderDetail)
  router.patch(
    '/state-user',
    validateUser,
    validate({ schema: updateOrderStateSchema, part: 'query' }),
    updateOrderStateUser
  )
  router.patch('/state-admin', validate({ schema: updateOrderStateSchema, part: 'query' }), updateOrderStateAdmin)
  router.get('/', getAllOrder)
  router.get('/admin/user', validate({ schema: getOrderOfUserFromAdminSchema, part: 'query' }), getOrderOfUserFromAdmin)
  return app.use('/order', router)
}

export default OrderRoute
