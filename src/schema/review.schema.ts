import { Static, Type } from '@sinclair/typebox'
import {
  addressSchema,
  emailSchema,
  nameSchema,
  numberSchema,
  passwordSchema,
  phoneNumberSchema
} from './common.schema'

export const createReviewSchema = Type.Object({
  rating: numberSchema,
  content: Type.Optional(nameSchema),
  order_detail_id: numberSchema
})
export type ICreateReview = Static<typeof createReviewSchema>

export const deleteReviewSchema = Type.Object({
  review_id: numberSchema
})
export type IDeleteReview = Static<typeof deleteReviewSchema>

export const getReviewSchema = Type.Object({
  product_id: Type.Optional(numberSchema),
  user_id: Type.Optional(numberSchema),
  page: Type.Optional(numberSchema),
  limit: Type.Optional(numberSchema)
})
export type IGetReview = Static<typeof getReviewSchema>

export const getReviewOfUserSchema = Type.Object({
  page: Type.Optional(numberSchema),
  limit: Type.Optional(numberSchema)
})
export type IGetReviewOfUser = Static<typeof getReviewOfUserSchema>

export const getReviewDetailForProductSchema = Type.Object({
  product_id: numberSchema
})
export type IGetReviewDetailForProduct = Static<typeof getReviewDetailForProductSchema>