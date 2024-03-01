import { AppError } from '@/config/appError'
import { ICreateCategory, IDeleteCategory, IGetCategory, IUpdateCategory } from '@/schema/category.schema'
import { resultTemplate } from '@/utils/result-template'
import { NextFunction, Request, Response } from 'express'
import prisma from '@/libs/prisma'
import { deleteImage } from '@/services/s3.service'
import { Category } from '@/neo4j/configDbNeo4j'
export const getCategory = async (req: Request, res: Response, next: NextFunction) => {
  const { child_category_id, parent_category_id }: IGetCategory = req.query
  try {
    if (child_category_id && parent_category_id) {
      throw new AppError('BAD_REQUEST', 'INVALID_PARAMS')
    }
    if (child_category_id) {
      // get category with child_category_id
      const category = await prisma.category.findFirst({
        where: {
          child_categories: {
            some: {
              id: parseInt(child_category_id)
            }
          }
        }
      })
      return res.json(resultTemplate('SUCCESS', 'SUCCESS', { ...category }))
    } else if (parent_category_id) {
      // get category with parent_category_id
      const category = await prisma.category.findMany({
        where: {
          parent_category_id: parseInt(parent_category_id)
        }
      })
      return res.json(resultTemplate('SUCCESS', 'SUCCESS', category))
    } else {
      // get All category
      const category = await prisma.category.findMany({
        select: {
          id: true,
          name: true,
          image: true,
          parent_category: {
            select: {
              id: true,
              name: true,
              image: true,
              parent_category: {
                select: {
                  id: true,
                  name: true,
                  image: true
                }
              }
            }
          }
        }
      })
      return res.json(resultTemplate('SUCCESS', 'SUCCESS', category))
    }
  } catch (error: any) {
    next(error)
  }
}

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await prisma.category.findMany({
      where: {
        child_categories: {
          none: {}
        }
      }
    })
    return res.json(resultTemplate('SUCCESS', 'SUCCESS', categories))
  } catch (error: any) {
    next(error)
  }
}

export const getRootCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = await prisma.category.findMany({
      where: {
        parent_category_id: null
      }
    })
    return res.json(resultTemplate('SUCCESS', 'SUCCESS', category))
  } catch (error: any) {
    next(error)
  }
}

export const addCategory = async (req: Request, res: Response, next: NextFunction) => {
  const { child_categories_id, name, parent_category_id }: ICreateCategory = req.body
  const file = req.file as Express.MulterS3.File
  try {
    const checkExistedCategory = await prisma.category.findFirst({
      where: {
        name,
        parent_category_id: parent_category_id ? parseInt(parent_category_id) : null
      }
    })

    if (checkExistedCategory) {
      throw new AppError('BAD_REQUEST', 'CATEGORY_EXISTED')
    }

    const category = await prisma.category.create({
      data: {
        name,
        parent_category_id: parent_category_id ? parseInt(parent_category_id) : null,
        image: file.location
      }
    })
    // await Category.create({})
    if (child_categories_id && child_categories_id.length > 0) {
      await prisma.category.updateMany({
        data: {
          parent_category_id: category.id
        },
        where: {
          id: {
            in: child_categories_id.map((id) => parseInt(id))
          }
        }
      })
    }
    return res.json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}
export const updateCategory = async (req: Request, res: Response, next: NextFunction) => {
  const { category_id, child_categories_id, parent_category_id, name }: IUpdateCategory = req.body
  const file = req.file as Express.MulterS3.File

  try {
    const category = await prisma.category.findFirst({
      where: {
        id: parseInt(category_id)
      }
    })
    if (!category) {
      throw new AppError('NOT_FOUND', 'NOT_FOUND')
    }
    if (category?.image && file) {
      await deleteImage(category.image)
    }

    await prisma.category.update({
      data: {
        parent_category_id: parent_category_id ? parseInt(parent_category_id) : category.parent_category_id,
        image: file ? file.location : category.image,
        name: name ? name : category.name
      },
      where: {
        id: parseInt(category_id)
      }
    })

    if (child_categories_id && child_categories_id.length > 0) {
      // Delete old parent_category_id
      await prisma.category.updateMany({
        data: {
          parent_category_id: null
        },
        where: {
          parent_category_id: parseInt(category_id)
        }
      })

      // Add new old parent_category_id
      await prisma.category.updateMany({
        data: {
          parent_category_id: parseInt(category_id)
        },
        where: {
          id: {
            in: child_categories_id.map((id) => parseInt(id))
          }
        }
      })
    }
    return res.json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category_id } = req.query as IDeleteCategory

    const category = await prisma.category.delete({
      where: {
        id: parseInt(category_id)
      }
    })
    if (category && category?.image) {
      await deleteImage(category.image)
    }
    return res.json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}
