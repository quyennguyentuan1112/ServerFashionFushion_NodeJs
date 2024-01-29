import { Static, Type } from '@sinclair/typebox'
import { nameSchema } from './common.schema'

//Declare type
export const createProductSchema = Type.Object({
  name: nameSchema,
  manufacturer: nameSchema,
  pattern: Type.Array(nameSchema, { minItems: 1 }),
  material: Type.Array(nameSchema, { minItems: 1 }),
  category_id: Type.Number()
})

//Export Type
export type ICreateProduct = Static<typeof createProductSchema>

export const createVariantSchema = Type.Object({
  image: Type.Array(nameSchema, { minItems: 0 }),
  size: Type.Optional(Type.String()),
  price_import: Type.Optional(Type.Number()),
  price_export: Type.Optional(Type.Number()),
  price_sale: Type.Optional(Type.Number()),
  remain_quantity: Type.Optional(Type.Number()),
  color_id: Type.Number()
})

export type ICreateVariant = Static<typeof createVariantSchema>
