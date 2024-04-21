import express, { Express } from 'express'
import validate from '@/middlewares/validate.middleware'
import { validateAdmin } from '@/middlewares/admin.middlewate'
import { validateUser } from '@/middlewares/user.middleware'
import {
  createOrder,
  getOrderDetail,
  getOrderOfUser,
  payosTransferHandler,
  updateOrderStateAdmin,
  updateOrderStateUser,
  orderDetailOfUserNotYetReview,
  getOrderAdmin
} from '@/controllers/order.controller'
import {
  createOrderSchema,
  getOrderAdminSchema,
  getOrderDetailSchema,
  getOrderOfUserFromAdminSchema,
  getOrderOfUserSchema,
  getOrderOfUserWithStateSchema,
  orderDetailOfUserNotYetReviewSchema,
  payosHandlePaymentSchema,
  updateOrderStateSchema
} from '@/schema/order.schema'

const router = express.Router()

const OrderRoute = (app: Express) => {
  router.post('/payment/transfer', payosTransferHandler)

  router.post('/create', validateUser, validate({ schema: createOrderSchema, part: 'body' }), createOrder)
  router.get('/user', validateUser, validate({ schema: getOrderOfUserSchema, part: 'query' }), getOrderOfUser)
  router.get('/admin', validateAdmin, validate({ schema: getOrderAdminSchema, part: 'query' }), getOrderAdmin)

  router.get('/detail', validate({ schema: getOrderDetailSchema, part: 'query' }), getOrderDetail)
  router.patch(
    '/state-user',
    validateUser,
    validate({ schema: updateOrderStateSchema, part: 'query' }),
    updateOrderStateUser
  )

  router.patch('/state-admin', validate({ schema: updateOrderStateSchema, part: 'query' }), updateOrderStateAdmin)
  router.get(
    '/not-review',
    validateUser,
    validate({ schema: orderDetailOfUserNotYetReviewSchema, part: 'query' }),
    orderDetailOfUserNotYetReview
  )
  return app.use('/order', router)
}

export default OrderRoute
