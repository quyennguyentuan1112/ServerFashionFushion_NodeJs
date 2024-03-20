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