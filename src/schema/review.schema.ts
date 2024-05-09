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
  rating: Type.Number(),
  content: Type.Optional(nameSchema),
  order_detail_id: Type.Number()
})
export type ICreateReview = Static<typeof createReviewSchema>

export const deleteReviewSchema = Type.Object({
  review_id: numberSchema
})
export type IDeleteReview = Static<typeof deleteReviewSchema>

export const getReviewForAdminSchema = Type.Object({
  product_id: Type.Optional(numberSchema),
  user_id: Type.Optional(numberSchema),
  page: Type.Optional(numberSchema),
  limit: Type.Optional(numberSchema)
})
export type IGetReviewForAdmin = Static<typeof getReviewForAdminSchema>

export const getReviewForUserSchema = Type.Object({
  product_id: Type.Optional(numberSchema),
  page: Type.Optional(numberSchema),
  limit: Type.Optional(numberSchema)
})
export type IGetReviewForUser = Static<typeof getReviewForUserSchema>
