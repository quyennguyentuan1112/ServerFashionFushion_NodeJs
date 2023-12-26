import {Static, Type} from "@sinclair/typebox"


//Declare type
export const createProductSchema = Type.Object({
    name: Type.String({minLength: 1}),

})

//Export Type
export type ICreateProduct = Static<typeof createProductSchema>;



