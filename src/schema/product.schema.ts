import { Static, Type } from '@sinclair/typebox'
import { nameSchema } from './common.schema'

//Declare type
export const createProductSchema = Type.Object({
  name: nameSchema,
  manufacturer: nameSchema,
  pattern: Type.Optional(nameSchema),
  material: Type.Optional(nameSchema),
  collar: Type.Optional(nameSchema),
  sleeve_length: Type.Optional(nameSchema),
  sleeve_type: Type.Optional(nameSchema),
  length: Type.Optional(nameSchema),
  fit_type: Type.Optional(nameSchema),
  fabric: Type.Optional(nameSchema),
  composition: Type.Optional(nameSchema),
  care_instructions: Type.Optional(nameSchema),
  thin: Type.Optional(nameSchema),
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
