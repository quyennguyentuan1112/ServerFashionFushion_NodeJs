import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import configDbNeo4j from '@/neo4j/configDbNeo4j'
import UserRoute from '@/routes/user.route'
import ProductRoute from '@/routes/product.route'
import logger from '@/libs/logger'
import { appErrorHandler, errorHandler } from '@/config/errorHandler'
import CategoryRoute from '@/routes/category.route'
dotenv.config()

const app = express()
const port = process.env.PORT_BACKEND || 8080

configDbNeo4j()

app.use(cors())
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
CategoryRoute(app)
UserRoute(app)
ProductRoute(app)

app.listen(port, () => {
  logger.info(`🚀 Server ready at http://localhost:${port}`)
  logger.info('Press CTRL-C to stop\n')
})

app.use(appErrorHandler);
app.use(errorHandler);

