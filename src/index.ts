import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import '@/neo4j/configDbNeo4j'
import UserRoute from '@/routes/user.route'
import ProductRoute from '@/routes/product.route'
import logger from '@/libs/logger'
import VoucherRoute from '@/routes/voucher.route'
import { appErrorHandler, errorHandler } from '@/config/errorHandler'
import CategoryRoute from '@/routes/category.route'
import { loggingRequest } from './config/loggingRequest'
import StaffRoute from './routes/staff.route'
import OrderRoute from '@/routes/order.route'
import ReviewRoute from '@/routes/review.route'
var bodyParser = require('body-parser')

dotenv.config()

const app = express()
const port = process.env.PORT_BACKEND || 8080

app.use(cors())
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }))
app.use(bodyParser.json({ limit: '10mb' }))

app.use(loggingRequest)
CategoryRoute(app)
UserRoute(app)
ProductRoute(app)
VoucherRoute(app)
StaffRoute(app)
OrderRoute(app)
ReviewRoute(app)

app.listen(port, () => {
  logger.info(`🚀 Server ready at http://localhost:${port}`)
  logger.info('Press CTRL-C to stop\n')
})
app.get('/', (req, res) => {
  res.json('Hello World!')
})

app.use(appErrorHandler)
app.use(errorHandler)
