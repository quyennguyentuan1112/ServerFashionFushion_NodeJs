import express, { Express } from 'express'
import validate from '@/middlewares/validate.middleware'
import { validateAdmin } from '@/middlewares/admin.middlewate'
import { createStaffSchema, staffLoginSchema } from '@/schema/user.schema'
import { createStaff, staffLogin } from '@/controllers/staff.controller'

const router = express.Router()

const StaffRoute = (app: Express) => {
  router.post('/login', validate({ schema: staffLoginSchema, part: 'body' }), staffLogin)
  //   router.use(validateAdmin)
  router.post('/create', validate({ schema: createStaffSchema, part: 'body' }), createStaff)

  return app.use('/staff', router)
}

export default StaffRoute
