import { Static, Type } from '@sinclair/typebox'
import { nameSchema, numberSchema } from './common.schema'

//Declare type
export const createProductSchema = Type.Object({
  name: nameSchema,
  manufacturer: Type.Optional(nameSchema),
  pattern: Type.Optional(nameSchema),
  material: Type.Optional(nameSchema),
  style: Type.Optional(nameSchema),
  others: Type.Optional(
    Type.Array(
      Type.Object({
        name: nameSchema,
        value: nameSchema
      })
    )
  ),
  category_id: Type.Number()
})

//Export Type
export type ICreateProduct = Static<typeof createProductSchema>

export const updateProductSchema = Type.Object({
  id: Type.Number(),
  name: Type.Optional(nameSchema),
  manufacturer: Type.Optional(nameSchema),
  pattern: Type.Optional(nameSchema),
  material: Type.Optional(nameSchema),
  style: Type.Optional(nameSchema),
  others: Type.Optional(
    Type.Array(
      Type.Object({
        name: nameSchema,
        value: nameSchema
      })
    )
  ),
  category_id: Type.Optional(Type.Number())
})

export type IUpdateProduct = Static<typeof updateProductSchema>

export const deleteProductSchema = Type.Object({
  id: numberSchema
})

export const getVariantSchema = Type.Object({
  product_id: Type.Optional(numberSchema),
  color_id: Type.Optional(numberSchema),
  size: Type.Optional(Type.String())
})

export type IGetVariant = Static<typeof getVariantSchema>

export const createVariantSchema = Type.Object({
  size: Type.Optional(Type.String()),
  price_import: Type.Optional(numberSchema),
  price_export: Type.Optional(numberSchema),
  price_sale: Type.Optional(numberSchema),
  remain_quantity: Type.Optional(numberSchema),
  color_id: numberSchema,
  product_id: numberSchema
})

export type ICreateVariant = Static<typeof createVariantSchema>

export const updateVariantSchema = Type.Object({
  id: Type.Number({ minimum: 1 }),
  size: Type.Optional(Type.String()),
  price_import: Type.Optional(Type.Number({ minimum: 1 })),
  price_export: Type.Optional(Type.Number({ minimum: 1 })),
  price_sale: Type.Optional(Type.Number({ minimum: 1 })),
  remain_quantity: Type.Optional(Type.Number({ minimum: 0 })),
  color_id: Type.Optional(Type.Number({ minimum: 1 })),
  product_id: Type.Optional(Type.Number({ minimum: 1 }))
})

export type IUpdateVariant = Static<typeof updateVariantSchema>

export const createVariantImageSchema = Type.Object({
  id: numberSchema
})
export type ICreateVariantImage = Static<typeof createVariantImageSchema>

export const deleteVariantImageSchema = Type.Object({
  id: numberSchema
})

export type IDeleteVariantImage = Static<typeof deleteVariantImageSchema>

export const getProductSchema = Type.Object({
  product_id: Type.Optional(numberSchema),
  category_id: Type.Optional(numberSchema),
  search: Type.Optional(Type.String()),
  rating: Type.Optional(numberSchema),
  sort_by: Type.Optional(Type.String()),
  minPrice: Type.Optional(numberSchema),
  maxPrice: Type.Optional(numberSchema),
  page: Type.Optional(numberSchema),
  limit: Type.Optional(numberSchema)
})

export type IGetProduct = Static<typeof getProductSchema>

export const searchProductByNameSchema = Type.Object({
  search_string: nameSchema
})

export type ISearchProductByName = Static<typeof searchProductByNameSchema>

export const filterProductSchema = Type.Object({
  list_category_id: Type.Optional(Type.Array(Type.Integer())),
  min_price: Type.Optional(Type.Number()),
  max_price: Type.Optional(Type.Number()),
  min_avg_rating: Type.Optional(Type.Integer()),
  list_material: Type.Optional(Type.Array(nameSchema)),
  list_color_id: Type.Optional(Type.Array(Type.Integer())),
  list_pattern: Type.Optional(Type.Array(nameSchema))
})

export type IFilterProduct = Static<typeof filterProductSchema>

export const getProductDetailSchema = Type.Object({
  product_id: nameSchema,
  star: Type.Optional(numberSchema)
})

export type IGetProductDetail = Static<typeof getProductDetailSchema>

export const getAllProductSchema = Type.Object({
  page: Type.Optional(numberSchema),
  limit: Type.Optional(numberSchema)
})
export type IGetAllProduct = Static<typeof getAllProductSchema>

export const getNewProductSchema = Type.Object({
  page: Type.Optional(numberSchema),
  limit: Type.Optional(numberSchema),
  root_category_id: Type.Optional(numberSchema)
})
export type IGetProductNew = Static<typeof getNewProductSchema>
