import express, { Express } from 'express'
import validate from '@/middlewares/validate.middleware'
import { validateUser } from '@/middlewares/user.middleware'
import {
  createRecipientInformationSchema,
  createUserSchema,
  removeRecipientInformationSchema,
  updateRecipientInformationSchema,
  userLoginSchema
} from '@/schema/user.schema'
import {
  createRecipientInformation,
  createUser,
  getRecipientOfUser,
  removeRecipientInformation,
  updateRecipientInformation,
  userLogin
} from '@/controllers/user.controller'

const router = express.Router()

const UserRoute = (app: Express) => {
  router.post('/create', validate({ schema: createUserSchema, part: 'body' }), createUser)
  router.post('/login', validate({ schema: userLoginSchema, part: 'body' }), userLogin)

  router.use(validateUser)
  router.get('/recipient', getRecipientOfUser)
  router.post(
    '/recipient',
    validate({ schema: createRecipientInformationSchema, part: 'body' }),
    createRecipientInformation
  )
  router.patch(
    '/recipient',
    validate({ schema: updateRecipientInformationSchema, part: 'body' }),
    updateRecipientInformation
  )
  router.delete(
    '/recipient',
    validate({ schema: removeRecipientInformationSchema, part: 'query' }),
    removeRecipientInformation
  )

  return app.use('/user', router)
}

export default UserRoute
