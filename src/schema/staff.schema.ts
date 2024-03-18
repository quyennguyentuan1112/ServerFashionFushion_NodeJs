import { Static, Type } from '@sinclair/typebox'
import {
  addressSchema,
  emailSchema,
  nameSchema,
  numberSchema,
  passwordSchema,
  phoneNumberSchema
} from './common.schema'

export const getUserDetailSchema = Type.Object({
    user_id: numberSchema
})
export type IGetUserDetail = Static <typeof getUserDetailSchema>

export const deleteUserSchema = Type.Object({
    user_id: numberSchema
})
export type IDeleteUser = Static<typeof deleteUserSchema>