import { Static, Type } from '@sinclair/typebox'
import {
  addressSchema,
  emailSchema,
  nameSchema,
  numberSchema,
  passwordSchema,
  phoneNumberSchema
} from './common.schema'

export const createOrderSchema = Type.Object({
    description: Type.Optional(Type.String()),
    webhook_data: Type.Optional(Type.String()),
    amount: Type.Number(),
    recipient_information_id: Type.Number(),
    shipping_method_id: Type.Number(),
    payment_method_id: Type.Number(),
    voucher_id: Type.Optional(Type.Number()),
    variant_order: Type.Array(Type.Object({
        variant_id: Type.Number(),
        quantity: Type.Number(),
        price: Type.Number(),
    }))
})
export type ICreateOrder = Static<typeof createOrderSchema>

export const getOrderDetailSchema = Type.Object({
  order_id: numberSchema,
})
export type IGetOrderDetail = Static<typeof getOrderDetailSchema>

export const updateOrderStateSchema = Type.Object({
  order_id: numberSchema,
  new_state: Type.String()
})
export type IUpdateOrderState = Static<typeof updateOrderStateSchema>

export const getOrderOfUserFromAdminSchema = Type.Object({
  user_id: numberSchema
})
export type IGetOrderOfUserFromAdmin = Static<typeof getOrderOfUserFromAdminSchema>
