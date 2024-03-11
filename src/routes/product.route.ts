import { uploadImage } from './../services/s3.service'
import express, { Express, query } from 'express'
import * as productController from '@/controllers/product.controller'
import validate from '@/middlewares/validate.middleware'
import {
  createProductSchema,
  createVariantSchema,
  getProductSchema,
  searchProductByNameSchema,
  filterProductSchema,
  getProductDetail,
  getAllProduct,
  getProductNew
} from '@/schema/product.schema'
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
  router.post(
    '/name',
    validate({ schema: searchProductByNameSchema, part: 'body' }),
    productController.searchProductByName
  )
  router.post('/filter', validate({ schema: filterProductSchema, part: 'body' }), productController.filterProduct)
  router.get('/detail', validate({ schema: getProductDetail, part: 'query' }), productController.getProductDetailData)
  router.get('/review', validate({ schema: getProductDetail, part: 'query' }), productController.getProductDetailReview)
  router.get('/all', validate({ schema: getAllProduct, part: 'query' }), productController.getAllProduct)
  router.get('/new', validate({ schema: getProductNew, part: 'query' }), productController.getProductNew)
  router.get('/color', productController.getColor)
  return app.use('/product', router)
}

export default ProductRoute
