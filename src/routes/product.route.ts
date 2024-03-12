import { uploadImage } from './../services/s3.service'
import express, { Express, query } from 'express'
import validate from '@/middlewares/validate.middleware'
import {
  createProductSchema,
  createVariantSchema,
  getProductSchema,
  searchProductByNameSchema,
  filterProductSchema,
  updateProductSchema,
  getNewProductSchema,
  getAllProductSchema,
  getProductDetailSchema,
  deleteProductSchema,
  getVariantSchema
} from '@/schema/product.schema'
import {
  createProduct,
  createVariant,
  deleteProduct,
  filterProduct,
  getAllProduct,
  getColor,
  getNewProduct,
  getProductDetailData,
  getProductDetailReview,
  getProducts,
  getVariant,
  searchProductByName,
  updateProduct
} from '@/controllers/product.controller'
const router = express.Router()

const ProductRoute = (app: Express) => {
  router.post('/', validate({ schema: createProductSchema, part: 'body' }), createProduct)
  router.patch('/', validate({ schema: updateProductSchema, part: 'body' }), updateProduct)
  router.delete('/', validate({ schema: deleteProductSchema, part: 'query' }), deleteProduct)
  router.get('/variant', validate({ schema: getVariantSchema, part: 'query' }), getVariant)
  router.post(
    '/variant',
    uploadImage('product', 3).array('image'),
    validate({ schema: createVariantSchema, part: 'body' }),
    createVariant
  )

  router.get('/', validate({ schema: getProductSchema, part: 'body' }), getProducts)
  router.post('/name', validate({ schema: searchProductByNameSchema, part: 'body' }), searchProductByName)
  router.post('/filter', validate({ schema: filterProductSchema, part: 'body' }), filterProduct)
  router.get('/detail', validate({ schema: getProductDetailSchema, part: 'query' }), getProductDetailData)
  router.get('/review', validate({ schema: getProductDetailSchema, part: 'query' }), getProductDetailReview)
  router.get('/all', validate({ schema: getAllProductSchema, part: 'query' }), getAllProduct)
  router.get('/new', validate({ schema: getNewProductSchema, part: 'query' }), getNewProduct)
  router.get('/color', getColor)
  return app.use('/product', router)
}

export default ProductRoute
