import express, { Express } from 'express'
import * as productController from '@/controllers/product.controller'
import validate from '@/middlewares/validate'
import { createProductSchema } from '@/schema/product.schema'
const router = express.Router()

const ProductRoute = (app: Express) => {
  router.post('', [validate({ schema: createProductSchema, part: 'body' })], productController.createProduct)
  return app.use('/product', router)
}

export default ProductRoute
