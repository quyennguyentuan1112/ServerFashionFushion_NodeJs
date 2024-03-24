import { uploadImage } from './../services/s3.service'
import express, { Express } from 'express'
import validate from '@/middlewares/validate.middleware'
import multer from 'multer'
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
  getVariantSchema,
  updateVariantSchema,
  deleteVariantImageSchema,
  createVariantImageSchema
} from '@/schema/product.schema'
import {
  createProduct,
  createVariant,
  createVariantImage,
  deleteProduct,
  deleteVariant,
  deleteVariantImage,
  filterProduct,
  getAllProduct,
  getColor,
  getNewProduct,
  getProductDetailData,
  getProductDetailReview,
  getProducts,
  getVariant,
  searchByImage,
  searchProductByName,
  updateProduct,
  updateVariant
} from '@/controllers/product.controller'
const router = express.Router()
const storage = multer.memoryStorage()
const upload = multer({ storage: storage })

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
  router.patch('/variant', validate({ schema: updateVariantSchema, part: 'body' }), updateVariant)
  router.delete('/variant', validate({ schema: deleteProductSchema, part: 'query' }), deleteVariant)
  router.patch(
    '/variant/image',
    uploadImage('product', 3).array('image'),
    validate({ schema: createVariantImageSchema, part: 'body' }),
    createVariantImage
  )
  router.delete('/variant/image', validate({ schema: deleteVariantImageSchema, part: 'query' }), deleteVariantImage)
  router.post('/search-by-image', upload.single('image'), searchByImage)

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
