import express, { Express } from 'express'
import * as reviewController from '../controllers/review.controller'
import validate from '@/middlewares/validate.middleware'
import { validateUser } from '@/middlewares/user.middleware'
import { createReviewSchema } from '@/schema/review.schema'
import { createReview } from '../controllers/review.controller'
const router = express.Router()

const ReviewRoute = (app: Express) => {
  router.post('/', validateUser, validate({schema: createReviewSchema, part: 'body'}), createReview)
  return app.use('/review', router)
}

export default ReviewRoute
