import express, { Express } from 'express'
import { createReview, deleteReview, getReviewForAdmin, getReviewForUser } from '../controllers/review.controller'
import validate from '@/middlewares/validate.middleware'
import { validateUser } from '@/middlewares/user.middleware'
import { createReviewSchema, deleteReviewSchema, getReviewForAdminSchema, getReviewForUserSchema } from '@/schema/review.schema'
import { validateAdmin } from '@/middlewares/admin.middlewate'
const router = express.Router()

const ReviewRoute = (app: Express) => {
  router.post('/', validateUser, validate({ schema: createReviewSchema, part: 'body' }), createReview)
  router.delete('/', validate({ schema: deleteReviewSchema, part: 'query' }), deleteReview)
  router.get('/admin', validateAdmin, validate({schema: getReviewForAdminSchema, part: 'query'}), getReviewForAdmin)
  router.get('/user', validateUser, validate({schema: getReviewForUserSchema, part: 'query'}), getReviewForUser)
  return app.use('/review', router)
}

export default ReviewRoute
