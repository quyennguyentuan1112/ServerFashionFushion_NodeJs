import { Request, Response } from 'express'
import { ResponseObject } from '@/types/response'

export const addCategory = async (req: Request, res: Response) => {
  try {
    const { category_id, category_name } = req.body
    if (!category_id || !category_name) throw new Error('Invalid category')
  } catch (error: any) {
    console.error(error.message)
    return res.json({ error: 1, message: '', data: null } as ResponseObject)
  }
}
