import { NextFunction, Request, Response } from 'express'

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.status(200).json({ message: 'User created' })
  } catch (error) {
    next(error)
  }
}
