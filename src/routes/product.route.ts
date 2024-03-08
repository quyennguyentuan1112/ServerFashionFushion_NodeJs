import { uploadImage } from './../services/s3.service'
import express, { Express } from 'express'
import * as productController from '@/controllers/product.controller'
import validate from '@/middlewares/validate.middleware'
import { createProductSchema, createVariantSchema, getProductSchema, searchProductByNameSchema, filterProductSchema } from '@/schema/product.schema'
const router = express.Router()

const ProductRoute = (app: Express) => {
  router.post('/', validate({ schema: createProductSchema, part: 'body' }), productController.createProduct)
  router.post(
    '/variant',
    uploadImage('product', 3).array('image'),
    validate({ schema: createVariantSchema, part: 'body' }),
    productController.createVariant
  )
  router.get('/', validate({ schema: getProductSchema, part: 'body' }), productController.getProducts)
  router.post('/search-product-by-name', validate({ schema: searchProductByNameSchema, part: 'body' }), productController.searchProductByName)
  router.post('/filter-product', validate({ schema: filterProductSchema, part: 'body'}), productController.filterProduct)

  return app.use('/product', router)
}

export default ProductRoute
