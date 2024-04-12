import express, { Express } from 'express'
import validate from '@/middlewares/validate.middleware'
import { validateAdmin } from '@/middlewares/admin.middlewate'
import { validateUser } from '@/middlewares/user.middleware'
import {
  createOrder,
  getAllOrder,
  getOrderDetail,
  getOrderOfUser,
  getOrderOfUserFromAdmin,
  getOrderOfUserWithState,
  payosTransferHandler,
  updateOrderStateAdmin,
  updateOrderStateUser,
  orderDetailOfUserNotYetReview
} from '@/controllers/order.controller'
import {
  createOrderSchema,
  getOrderDetailSchema,
  getOrderOfUserFromAdminSchema,
  getOrderOfUserWithStateSchema,
  orderDetailOfUserNotYetReviewSchema,
  payosHandlePaymentSchema,
  updateOrderStateSchema
} from '@/schema/order.schema'

const router = express.Router()

const OrderRoute = (app: Express) => {
  router.post('/payment/transfer', payosTransferHandler)

  router.post('/create', validateUser, validate({ schema: createOrderSchema, part: 'body' }), createOrder)
  router.get('/user', validateUser, getOrderOfUser)
  router.get('/detail', validate({ schema: getOrderDetailSchema, part: 'query' }), getOrderDetail)
  router.patch(
    '/state-user',
    validateUser,
    validate({ schema: updateOrderStateSchema, part: 'query' }),
    updateOrderStateUser
  )
  router.get(
    '/user-state',
    validateUser,
    validate({ schema: getOrderOfUserWithStateSchema, part: 'query' }),
    getOrderOfUserWithState
  )
  router.patch('/state-admin', validate({ schema: updateOrderStateSchema, part: 'query' }), updateOrderStateAdmin)
  router.get('/', getAllOrder)
  router.get('/not-review', validateUser, validate({schema: orderDetailOfUserNotYetReviewSchema, part: 'query'}), orderDetailOfUserNotYetReview)
  router.get('/admin/user', validate({ schema: getOrderOfUserFromAdminSchema, part: 'query' }), getOrderOfUserFromAdmin)
  return app.use('/order', router)
}

export default OrderRoute
