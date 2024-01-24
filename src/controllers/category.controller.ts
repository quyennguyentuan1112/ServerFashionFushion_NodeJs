import { AppError } from '@/config/appError'
import { ICreateCategory, IGetCategory } from '@/schema/category.schema'
import { resultTemplate } from '@/utils/result-template'
import { NextFunction, Request, Response } from 'express'
import prisma from '@/libs/prisma'

export const getCategory = async (req: Request, res: Response, next: NextFunction) => {
  const { child_category_id, parent_category_id }: IGetCategory = req.query
  try {
    const query = {
      where: {
        parent_category: {},
        child_category: {}
      }
    }
    if (parent_category_id) {
      query.where.parent_category = {
        some: {
          parent_category_id: parseInt(parent_category_id)
        }
      }
    }
    if (child_category_id) {
      query.where.child_category = {
        some: {
          child_category_id: parseInt(child_category_id)
        }
      }
    }

    const category = await prisma.category.findMany(query)

    return res.json(resultTemplate('SUCCESS', 'SUCCESS', category))
  } catch (error: any) {
    next(error)
  }
}
export const getRootCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = await prisma.category.findMany({
      where: {
        NOT: {
          parent_category: {
            some: {}
          }
        }
      }
    })
    return res.json(resultTemplate('SUCCESS', 'SUCCESS', category))
  } catch (error: any) {
    next(error)
  }
}

export const addCategory = async (req: Request, res: Response, next: NextFunction) => {
  const { childsCategoryId, name, parentsCategoryId }: ICreateCategory = req.body
  try {
    await prisma.category.create({
      data: {
        name,
        parent_category: {
          create: parentsCategoryId?.map((id) => ({ parent_category_id: id }))
        },
        child_category: {
          create: childsCategoryId?.map((id) => ({ child_category_id: id }))
        }
      }
    })
    return res.json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category_id } = req.body
    if (!category_id) throw new Error('Invalid category')
  } catch (error: any) {
    next(error)
  }
}
