import { Model, OGM } from '@neo4j/graphql-ogm'
import neo4j from 'neo4j-driver'
import typeDefs from './typeDefs'

let User: Model
let Category: Model
let Product: Model
const connectNeo4j = async () => {
  const URI = process.env.NEO4J_URI
  const USER = process.env.NEO4J_USERNAME
  const PASSWORD = process.env.NEO4J_PASSWORD
  let driver

  try {
    if (URI === undefined || USER === undefined || PASSWORD === undefined) {
      throw new Error('Neo4J configuration not found')
    }

    driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD))
    console.log('Connected to Neo4j')

    const ogm = new OGM({ typeDefs, driver })
    await ogm.init()

    User = ogm.model('User')
    Category = ogm.model('Category')
    Product = ogm.model('Product')
  } catch (err: any) {
    console.log(`Connection error\n${err}\nCause: ${err.cause}`)
  }
}

export { User, Category, Product }

export default connectNeo4j
