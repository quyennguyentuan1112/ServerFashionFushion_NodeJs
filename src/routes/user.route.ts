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
  router.post('/create', validate({ schema: userSchema.createUserSchema, part: 'body' }), userController.createUser)
  router.post(
    '/create-staff',
    validateAdmin,
    validate({ schema: userSchema.createStaffSchema, part: 'body' }),
    userController.createStaff
  )
  router.post(
    '/create-staff',
    validateAdmin,
    validate({ schema: userSchema.createStaffSchema, part: 'body' }),
    userController.createStaff
  )
  router.post('/login', validate({ schema: userSchema.userLogin, part: 'body' }), userController.userLogin)
  router.post('/login-staff', validate({ schema: userSchema.staffLogin, part: 'body' }), userController.staffLogin)
  router.post(
    '/recipient',
    validateUser,
    validate({ schema: userSchema.createRecipientInformation, part: 'body' }),
    userController.createRecipientInformation
  )
  router.patch(
    '/recipient',
    validateUser,
    validate({ schema: userSchema.updateRecipientInformation, part: 'body' }),
    userController.updateRecipientInformation
  )
  router.delete(
    '/recipient',
    validateUser,
    validate({ schema: userSchema.removeRecipientInformation, part: 'query' }),
    userController.removeRecipientInformation
  )
  router.get('/recipient', validateUser, userController.getRecipientOfUser)

  return app.use('/user', router)
}

export default UserRoute
