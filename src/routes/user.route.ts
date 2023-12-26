import express, { Express } from 'express'
import * as neo4jController from '../controllers/neo4j.controller'
const router = express.Router()

const UserRoute = (app: Express) => {
  router.get('', neo4jController.testApi)

  return app.use('/user', router)
}

export default UserRoute
