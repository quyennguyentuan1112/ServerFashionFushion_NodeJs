import { Static, Type } from '@sinclair/typebox'
import {
  addressSchema,
  emailSchema,
  nameSchema,
  numberSchema,
  passwordSchema,
  phoneNumberSchema
} from './common.schema'

export const createUserSchema = Type.Object({
  name: Type.Optional(nameSchema),
  email: nameSchema,
  password: passwordSchema,
  phone_number: phoneNumberSchema
})

export type ICreateUser = Static<typeof createUserSchema>

export const createStaffSchema = Type.Object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  phone_number: phoneNumberSchema,
  role: nameSchema
})

export type ICreateStaff = Static<typeof createStaffSchema>

export const userLoginSchema = Type.Object({
  email: emailSchema,
  password: passwordSchema
})

export type IUserLogin = Static<typeof userLoginSchema>

export const staffLoginSchema = Type.Object({
  email: emailSchema,
  password: passwordSchema
})

export type IStaffLogin = Static<typeof staffLoginSchema>

export const createRecipientInformationSchema = Type.Object({
  name: nameSchema,
  address: addressSchema,
  phone_number: phoneNumberSchema
})

export type ICreateRecipientInformation = Static<typeof createRecipientInformationSchema>

export const updateRecipientInformationSchema = Type.Object({
  id_recipient: Type.Integer(),
  name: nameSchema,
  address: addressSchema,
  phone_number: phoneNumberSchema,
  default_recipient: Type.Boolean()
})

export type IUpdateRecipientInformation = Static<typeof updateRecipientInformationSchema>

export const removeRecipientInformationSchema = Type.Object({
  id_recipient: Type.String()
})

export type IRemoveRecipientInformation = Static<typeof removeRecipientInformationSchema>


