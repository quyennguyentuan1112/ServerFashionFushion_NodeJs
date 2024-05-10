import { Request, Response, NextFunction } from 'express'
import { badWords, blackList } from 'vn-badwords'
import { AppError } from '@/config/appError'
import prisma from '@/libs/prisma'
import { resultTemplate } from '@/utils/result-template'
import { ICreateReview, IDeleteReview, IGetReviewForAdmin, IGetReviewForUser } from '@/schema/review.schema'

import { ORDER_STATE } from '@/config/constants'
import { updateAvgRating, validateContentReview } from '@/services/review.service'

export const createReview = async (req: Request, res: Response, next: NextFunction) => {
  const reviewInfo = req.body as ICreateReview
  const user = req.user
  try {
    if (!user) {
      throw new AppError('BAD_REQUEST', 'ACCOUNT_NOT_FOUND')
    }
    const orderDetail = await prisma.order_detail.findFirst({
      where: {
        id: reviewInfo.order_detail_id,
        order: {
          recipient_information: {
            user_id: user?.id
          }
        }
      },
      include: {
        order: {
          select: {
            state: true
          }
        }
      }
    })
    if (!orderDetail) {
      throw new AppError('BAD_REQUEST', 'THIS_IS_NOT_YOURS')
    }
    if (orderDetail.order.state != ORDER_STATE.DONE) {
      throw new AppError('BAD_REQUEST', 'ORDER_NOT_COMPLETED_YET')
    }
    const checkReview = await prisma.review.findFirst({
      where: {
        order_detail_id: reviewInfo.order_detail_id,
        user_id: user.id
      }
    })
    if (checkReview) {
      throw new AppError('BAD_REQUEST', 'REVIEW_EXISTED')
    }
    const reviewOtherThread = async () => {
      try {
        let is_disable: boolean | string = false
        if (reviewInfo.content) {
          is_disable = await validateContentReview(reviewInfo.content)
        }
        const review = await prisma.review.create({
          data: {
            content: reviewInfo.content || null,
            rating: reviewInfo.rating,
            is_disable: is_disable as boolean,
            order_detail_id: reviewInfo.order_detail_id,
            user_id: user?.id
          }
        })

        //update avg_Rating in product
        const product = await prisma.product.findFirst({
          where: {
            variants: {
              some: {
                order_detail: {
                  some: {
                    review: {
                      some: {
                        id: review.id
                      }
                    }
                  }
                }
              }
            }
          }
        })
        if (product) {
          await updateAvgRating(product.id)
        }
      } catch (error) {
        console.log('error', error)
      }
    }

    reviewOtherThread()
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const deleteReview = async (req: Request, res: Response, next: NextFunction) => {
  const { review_id } = req.query as IDeleteReview
  try {
    const review = await prisma.review.findFirst({
      where: {
        id: parseInt(review_id)
      }
    })
    if (!review) {
      throw new AppError('BAD_REQUEST', 'REVIEW_NOT_FOUND')
    }
    //update avg_Rating in product
    const product = await prisma.product.findFirst({
      where: {
        variants: {
          some: {
            order_detail: {
              some: {
                review: {
                  some: {
                    id: review.id
                  }
                }
              }
            }
          }
        }
      }
    })
    await prisma.review.delete({
      where: {
        id: review.id
      }
    })
    if (product) {
      console.log('product_id', product.id)

      await updateAvgRating(product.id)
    }

    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const getReviewForAdmin = async (req: Request, res: Response, next: NextFunction) => {
  const { product_id, user_id, limit, page } = req.query as IGetReviewForAdmin
  try {
    const reviews = await prisma.review.findMany({
      where: {
        order_detail: {
          variant: {
            product: {
              id: product_id ? parseInt(product_id) : undefined
            }
          }
        },
        user_id: user_id ? parseInt(user_id) : undefined
      },
      take: limit ? parseInt(limit) : undefined,
      skip: page ? (parseInt(page) - 1) * (limit ? parseInt(limit) : 10) : undefined
    })
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', reviews))
            product: {
              id: product_id ? parseInt(product_id) : undefined
            }
          }
        },
        user_id: user_id ? parseInt(user_id) : undefined
      },
      take: limit ? parseInt(limit) : undefined,
      skip: page ? (parseInt(page) - 1) * (limit ? parseInt(limit) : 10) : undefined
    })
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', reviews))
  } catch (error: any) {
    next(error)
  }
}

export const getReviewForUser = async (req: Request, res: Response, next: NextFunction) => {
  const { limit, page } = req.query as IGetReviewForUser
  const user = req?.user
export const getReviewForUser = async (req: Request, res: Response, next: NextFunction) => {
  const { limit, page } = req.query as IGetReviewForUser
  const user = req?.user
  try {
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }
    const reviews = await prisma.review.findMany({
      where: {
        user_id: user.id
      },
      select: {
        id: true,
        content: true,
        rating: true,
        is_disable: true,
        created_at: true,
        user: {
          select: {
            id: true,
            email: true,
            phone_number: true,
            image: true,
            name: true
          }
        },
        order_detail: {
          select: {
            variant: {
              select: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    product_image: {
                      take: 1
                    }
                  }
                }
              }
            }
          }
        }
      },
      take: limit ? parseInt(limit) : undefined,
      skip: page ? (parseInt(page) - 1) * (limit ? parseInt(limit) : 10) : undefined
    })
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', reviews))
  } catch (error: any) {
    next(error)
  }
}
