import { Static, Type } from '@sinclair/typebox'

export const addToCartSchema = Type.Object({
  variant_id: Type.Number({ minimum: 1 }),
  quantity: Type.Number({ minimum: 1 })
})

export type IAddToCart = Static<typeof addToCartSchema>

export const updateToCartSchema = Type.Object({
  variant_id: Type.Number({ minimum: 1 }),
  quantity: Type.Number({ minimum: 1 })
})

export type IUpdateToCart = Static<typeof updateToCartSchema>

export const deleteFromCartSchema = Type.Object({
  variant_id: Type.Number({ minimum: 1 })
})

export type IDeleteFromCart = Static<typeof deleteFromCartSchema>
