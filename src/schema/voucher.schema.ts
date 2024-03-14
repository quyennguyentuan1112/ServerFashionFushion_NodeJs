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
  categories_id: Type.Array(Type.Number()),
  users_id: Type.Optional(Type.Array(Type.Number()))
})
export type ICreateVoucherCategory = Static<typeof createVoucherCategory>
export const createVoucher = Type.Union([createVoucherCategory, createVoucherProduct, createVoucherVariant])
export type ICreateVoucher = Static<typeof createVoucher>

export const deleteVoucher = Type.Object({
  voucher_id: numberSchema
})
export type IDeleteVoucher = Static<typeof deleteVoucher>

export const updateVoucherInfo = Type.Object({
  voucher_id: Type.Number(),
  name: nameSchema,
  started_at: Type.Number(),
  expired_at: Type.Number(),
  quantity: Type.Number({ minimum: 1 }),
  max_price: Type.Number({ minimum: 0 }),
  min_price_apply: Type.Number({ minimum: 0 }),
  percent_discount: Type.Number({ minimum: 0, maximum: 100 })
})
export type IUpdateVoucherInfo = Static<typeof updateVoucherInfo>

export const updateVoucherVariant = Type.Object({
  variants_id: Type.Array(Type.Number()),
  voucher_id: Type.Number()
})
export type IUpdateVoucherVariant = Static<typeof updateVoucherVariant>
export const updateVoucherProduct = Type.Object({
  products_id: Type.Array(Type.Number()),
  voucher_id: Type.Number()
})
export type IUpdateVoucherProduct = Static<typeof updateVoucherProduct>
export const updateVoucherCategory = Type.Object({
  categories_id: Type.Array(Type.Number()),
  voucher_id: Type.Number()
})
export type IUpdateVoucherCategory = Static<typeof updateVoucherCategory>
export const updateVoucherRange = Type.Union([updateVoucherVariant, updateVoucherProduct, updateVoucherCategory])
export type IUpdateVoucherRange = Static<typeof updateVoucherRange>

export const updateUserOwnVoucher = Type.Object({
  voucher_id: Type.Number(),
  users_id: Type.Array(Type.Number())
})
export type IUpdateUserOwnVoucher = Static<typeof updateUserOwnVoucher>
