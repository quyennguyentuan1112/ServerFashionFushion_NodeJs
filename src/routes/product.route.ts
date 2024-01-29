import { uploadImage } from './../services/s3.service'
import express, { Express } from 'express'
import * as productController from '@/controllers/product.controller'
import validate from '@/middlewares/validate'
import { createProductSchema, createVariantSchema } from '@/schema/product.schema'
const router = express.Router()

const ProductRoute = (app: Express) => {
  router.post('/product', validate({ schema: createProductSchema, part: 'body' }), productController.createProduct)
  router.post(
    '/variant',
    validate({ schema: createVariantSchema, part: 'body' }),
    uploadImage('product').array('image'),
    productController.createVariant
  )
  return app.use('/', router)
}

export default ProductRoute
