import express, { Express } from 'express'
import * as reviewController from '../controllers/review.controller'
const router = express.Router()

const ReviewRoute = (app: Express) => {
  return app.use('/review', router)
}

export default ReviewRoute
