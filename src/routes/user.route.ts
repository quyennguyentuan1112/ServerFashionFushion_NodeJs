import express, { Express } from 'express'
import { createUser } from '../controllers/user.controller'
const router = express.Router()

const UserRoute = (app: Express) => {
  router.post('/', createUser)

  return app.use('/user', router)
}

export default UserRoute
