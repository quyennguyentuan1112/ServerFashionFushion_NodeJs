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
    order_detail_id: Type.Number(),
})
export type ICreateReview = Static <typeof createReviewSchema>

export const deleteReviewSchema = Type.Object({
  review_id: numberSchema
})
export type IDeleteReview = Static <typeof deleteReviewSchema>

export const getReviewByProductSchema = Type.Object({
  product_id: numberSchema
})
export type IGetReviewsByProduct = Static<typeof getReviewByProductSchema>

export const getReviewByUserSchema = Type.Object ({
  user_id: numberSchema
})
export type IGetReviewsByUser = Static <typeof getReviewByUserSchema>
