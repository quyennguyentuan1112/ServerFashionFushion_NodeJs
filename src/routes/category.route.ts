import express, { Express } from 'express'
import * as categoryController from '../controllers/category.controller'
import validate from '@/middlewares/validate'
import { createCategorySchema, getCategorySchema } from '@/schema/category.schema'
const router = express.Router()

const CategoryRoute = (app: Express) => {
  router.get('/', validate({ schema: getCategorySchema, part: 'query' }), categoryController.getCategory)
  router.get('/root', categoryController.getRootCategory)
  router.post('/', validate({ schema: createCategorySchema, part: 'body' }), categoryController.addCategory)
  router.delete('/', categoryController.deleteCategory)

  return app.use('/category', router)
}

export default CategoryRoute
