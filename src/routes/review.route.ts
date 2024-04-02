import express, { Express } from 'express'
import { createReview, deleteReview, getReviewByProduct, getReviewByUser } from '../controllers/review.controller'
import validate from '@/middlewares/validate.middleware'
import { validateUser } from '@/middlewares/user.middleware'
import { createReviewSchema, deleteReviewSchema } from '@/schema/review.schema'
const router = express.Router()

const ReviewRoute = (app: Express) => {
  router.post('/', validateUser, validate({ schema: createReviewSchema, part: 'body' }), createReview)
  router.delete('/', validate({ schema: deleteReviewSchema, part: 'query' }), deleteReview)
  router.get('/product', getReviewByProduct)
  router.get('/user', getReviewByUser)
  return app.use('/review', router)
}

export default ReviewRoute
