import { Static, Type } from '@sinclair/typebox'
import { nameSchema } from './common.schema'

export const createCategorySchema = Type.Object({
  name: nameSchema,
  parentsCategoryId: Type.Optional(Type.Array(Type.Number())),
  childsCategoryId: Type.Optional(Type.Array(Type.Number()))
})

export type ICreateCategory = Static<typeof createCategorySchema>

export const getCategorySchema = Type.Object({
  parent_category_id: Type.Optional(Type.String({ pattern: '^[1-9][0-9]*$' })),
  child_category_id: Type.Optional(Type.String({ pattern: '^[1-9][0-9]*$' }))
})

export type IGetCategory = Static<typeof getCategorySchema>
