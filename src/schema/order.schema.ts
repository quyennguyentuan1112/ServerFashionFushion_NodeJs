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
    voucher_id: Type.Number(),
    variant_order: Type.Array(Type.Object({
        variant_id: Type.Number(),
        quantity: Type.Number(),
        price: Type.Number(),
    }))
})
export type ICreateOrder = Static<typeof createOrderSchema>
