import { Static, Type } from '@sinclair/typebox'
import {
  addressSchema,
  emailSchema,
  nameSchema,
  numberSchema,
  passwordSchema,
  phoneNumberSchema
} from './common.schema'

export const createVoucherVariant = Type.Object({
  name: nameSchema,
  started_at: Type.Number(),
  expired_at: Type.Number(),
  quantity: Type.Number({ minimum: 1 }),
  max_price: Type.Number({ minimum: 0 }),
  min_price_apply: Type.Number({ minimum: 0 }),
  percent_discount: Type.Number({ minimum: 0, maximum: 100 }),
  variants_id: Type.Array(Type.Number()),
  users_id: Type.Optional(Type.Array(Type.Number()))
})
export type ICreateVoucherVariant = Static<typeof createVoucherVariant>
export const createVoucherProduct = Type.Object({
  name: nameSchema,
  started_at: Type.Number(),
  expired_at: Type.Number(),
  quantity: Type.Number({ minimum: 1 }),
  max_price: Type.Number({ minimum: 0 }),
  min_price_apply: Type.Number({ minimum: 0 }),
  percent_discount: Type.Number({ minimum: 0, maximum: 100 }),
  products_id: Type.Array(Type.Number()),
  users_id: Type.Optional(Type.Array(Type.Number()))
})
export type ICreateVoucherProduct = Static<typeof createVoucherProduct>
export const createVoucherCategory = Type.Object({
  name: nameSchema,
  started_at: Type.Number(),
  expired_at: Type.Number(),
  quantity: Type.Number({ minimum: 1 }),
  max_price: Type.Number({ minimum: 0 }),
  min_price_apply: Type.Number({ minimum: 0 }),
  percent_discount: Type.Number({ minimum: 0, maximum: 100 }),
  categorys_id: Type.Array(Type.Number()),
  users_id: Type.Optional(Type.Array(Type.Number()))
})
export type ICreateVoucherCategory = Static<typeof createVoucherCategory>
export const createVoucher = Type.Union([createVoucherCategory, createVoucherProduct, createVoucherVariant])
export type ICreateVoucher = Static<typeof createVoucher>
