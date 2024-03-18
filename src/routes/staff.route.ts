import express, { Express } from 'express'
import validate from '@/middlewares/validate.middleware'
import { validateAdmin } from '@/middlewares/admin.middlewate'
import { createStaffSchema, staffLoginSchema } from '@/schema/user.schema'
import { createStaff, deleteUser, getUserDetail, staffLogin } from '@/controllers/staff.controller'
import { deleteUserSchema, getUserDetailSchema } from '@/schema/staff.schema'

const router = express.Router()

const StaffRoute = (app: Express) => {
  router.post('/login', validate({ schema: staffLoginSchema, part: 'body' }), staffLogin)
  //   router.use(validateAdmin)
  router.post('/create', validate({ schema: createStaffSchema, part: 'body' }), createStaff)
  router.get('/user', validate({schema: getUserDetailSchema, part: 'query'}), getUserDetail)
  router.delete('/user', validate({schema: deleteUserSchema, part: 'query'}), deleteUser)

  return app.use('/staff', router)
}

export default StaffRoute
