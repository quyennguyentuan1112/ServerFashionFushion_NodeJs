import express, { Express } from 'express'
import * as categoryController from '../controllers/category.controller'
const router = express.Router()

const CategoryRoute = (app: Express) => {
  return app.use('/category', router)
}

export default CategoryRoute
