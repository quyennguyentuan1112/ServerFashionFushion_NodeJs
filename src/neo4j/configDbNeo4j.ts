import { Model, OGM } from '@neo4j/graphql-ogm'
import neo4j from 'neo4j-driver'
import typeDefs from './typeDefs'
import dotenv from 'dotenv'
dotenv.config()

const connectNeo4j = () => {
  const URI = process.env.NEO4J_URI
  const USER = process.env.NEO4J_USERNAME
  const PASSWORD = process.env.NEO4J_PASSWORD
  let driver

  if (URI === undefined || USER === undefined || PASSWORD === undefined) {
    throw new Error('Neo4J configuration not found')
  }

  driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD))
  console.log('Connected to Neo4j')

  const ogm = new OGM({ typeDefs, driver })
  ogm.init()

  const User = ogm.model('User')
  const Category = ogm.model('Category')
  const Product = ogm.model('Product')

  return { User, Category, Product }
}

const { User, Category, Product } = connectNeo4j()

export { User, Category, Product }

export default connectNeo4j
