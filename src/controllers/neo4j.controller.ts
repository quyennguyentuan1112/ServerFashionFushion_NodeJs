import { session } from '@/neo4j/configDbNeo4j'
import { NextFunction, Request, Response } from 'express'

export const getFromCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // const data =  await session.run('MATCH (u:User {id: $id})-[:CART]->(p:Product) RETURN p', { id: req.user.id })
  } catch (error: any) {
    next(error)
  }
}

export const updateFromCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
  } catch (error: any) {
    next(error)
  }
}

export const addToCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
  } catch (error: any) {
    next(error)
  }
}

export const removeFromCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
  } catch (error: any) {
    next(error)
  }
}
