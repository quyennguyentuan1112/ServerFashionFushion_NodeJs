import express, { Express } from 'express'
import * as neo4jController from '../controllers/neo4j.controller'
import * as userController from '@/controllers/user.controller'
import * as userSchema from '@/schema/user.schema'
import validate from '@/middlewares/validate.middleware'
import { validateAdmin } from '@/middlewares/admin.middlewate'
import { validateUser } from '@/middlewares/user.middleware'

const router = express.Router()

const UserRoute = (app: Express) => {
  router.get('', neo4jController.testApi)

  return app.use('/user', router)
}

export default UserRoute
