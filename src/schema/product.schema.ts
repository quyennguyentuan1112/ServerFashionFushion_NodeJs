import { Static, Type } from '@sinclair/typebox'

//Declare type
export const createProductSchema = Type.Object({
  name: Type.String({ minLength: 1 }),
  manufacturer: Type.String({ minLength: 1 }),
  pattern: Type.Array(Type.String({ minLength: 1 }), { minItems: 1 }),
  material: Type.Array(Type.String({ minLength: 1 }), { minItems: 1 })
})

//Export Type
export type ICreateProduct = Static<typeof createProductSchema>
