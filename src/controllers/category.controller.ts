import { AppError } from '@/config/appError'
import { CODE } from '@/config/constants'
import { resultTemplate } from '@/utils/result-template'
import { NextFunction, Request, Response } from 'express'

export const addCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category_id, category_name } = req.body
    if (!category_id || !category_name) throw new AppError('BAD_REQUEST', 'HAVE_AN_ERROR');
    return res.json(resultTemplate('SUCCESS', 'SUCCESS'));
  } catch (error: any) {
    next(error)
  }
}

export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => { 
  try {
    const { category_id } = req.body
    if (!category_id) throw new Error('Invalid category')
  } catch (error: any) {
    console.error(error.message)
    return res.json({ error: 1, message: '', data: null })
  }
}