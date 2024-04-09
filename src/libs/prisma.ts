import { PrismaClient } from '@prisma/client'
import logger from './logger'

const DATABASE_URL = process.env.DATABASE_URL

if (!DATABASE_URL) {
  logger.error('DATABASE_URL is not defined.')
}
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: DATABASE_URL
    }
  }
}).$extends({
  result: {
    variant: {
      sale_percent: {
        // the dependencies
        needs: { price_sale: true, price_export: true },
        compute({ price_sale, price_export }) {
          // the computation logic
          return price_sale && price_export ? (price_export - price_sale) / price_export : 0
        }
      }
    }
  }
})

export default prisma
