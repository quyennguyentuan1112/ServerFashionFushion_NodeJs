import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import configDbNeo4j from './neo4j/configDbNeo4j'
import UserRoute from './routes/user.route'
dotenv.config()

const app = express()
const port = process.env.PORT_BACKEND || 8080 //Nếu phía trước bị undifined thì gán
configDbNeo4j()
UserRoute(app)

app.use(cors())
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.listen(port, () => {
  console.log(`Server listening on port ${port}`)
})
