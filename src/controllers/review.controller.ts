import { Request, Response, NextFunction } from 'express'
import { badWords, blackList } from 'vn-badwords'
import { AppError } from '@/config/appError'
import prisma from '@/libs/prisma'
import { resultTemplate } from '@/utils/result-template'
import {
  ICreateReview,
  IDeleteReview,
  IGetReview,
  IGetReviewDetailForProduct,
  IGetReviewOfUser
} from '@/schema/review.schema'

import { ORDER_STATE } from '@/config/constants'
import { updateAvgRating, validateContentReview } from '@/services/review.service'
import { deleteImage } from '@/services/s3.service'

export const createReview = async (req: Request, res: Response, next: NextFunction) => {
  const reviewInfo = req.body as ICreateReview
  const content = reviewInfo.content
  const order_detail_id = parseInt(reviewInfo.order_detail_id)
  const rating = parseInt(reviewInfo.rating)
  const content = reviewInfo.content
  const order_detail_id = parseInt(reviewInfo.order_detail_id)
  const rating = parseInt(reviewInfo.rating)
  const user = req.user
  const files = req.files as Express.MulterS3.File[]
  try {
    if (!user) {
      throw new AppError('BAD_REQUEST', 'ACCOUNT_NOT_FOUND')
    }

    const orderDetail = await prisma.order_detail.findFirst({
      where: {
        id: order_detail_id,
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
        order_detail_id: order_detail_id,
        order_detail_id: order_detail_id,
        user_id: user.id
      }
    })
    if (checkReview) {
      throw new AppError('BAD_REQUEST', 'REVIEW_EXISTED')
    }
    const reviewOtherThread = async () => {
      try {
        let is_disable: boolean | string = false
        if (content) {
          is_disable = await validateContentReview(content)
        if (content) {
          is_disable = await validateContentReview(content)
        }
        const review = await prisma.review.create({
          data: {
            content: content || null,
            rating: rating,
            content: content || null,
            rating: rating,
            is_disable: is_disable as boolean,
            order_detail_id: order_detail_id,
            user_id: user.id,
            image: files.length > 0 ? files[0].location : null
            order_detail_id: order_detail_id,
            user_id: user.id,
            image: files.length > 0 ? files[0].location : null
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

    const review_deleted = await prisma.review.delete({
      where: {
        id: review.id
      }
    })
    if (review_deleted.image) {
      await deleteImage(review_deleted.image)
    }
    if (product) {
      await updateAvgRating(product.id)
    }

    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const getReview = async (req: Request, res: Response, next: NextFunction) => {
  const { product_id, user_id, limit, page } = req.query as IGetReview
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
  } catch (error: any) {
    next(error)
  }
}

export const getReviewOfUser = async (req: Request, res: Response, next: NextFunction) => {
  const { limit, page } = req.query as IGetReviewOfUser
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

export const getReviewDetailForProduct = async (req: Request, res: Response, next: NextFunction) => {
  const { product_id } = req.query as IGetReviewDetailForProduct
  try {
    const product = await prisma.product.findFirst({
      where: {
        id: parseInt(product_id)
      },
      select: {
        avg_rating: true
      }
    })
    if (!product) {
      return res.status(404).json(resultTemplate('NOT_FOUND', 'PRODUCT_NOT_EXISTED'))
    }

    const reviews = await prisma.review.findMany({
      where: {
        order_detail: {
          variant: {
            product_id: parseInt(product_id)
          }
        }
      },
      select: {
        rating: true
      }
    })

    const ratingCounts: { [key: number]: number } = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0
    }

    reviews.forEach((review) => {
      if (typeof review.rating === 'number' && review.rating >= 1 && review.rating <= 5) {
        ratingCounts[review.rating]++
      }
    })
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', {ratingCounts, avg_rating: product.avg_rating}))
  } catch (error: any) {
    next(error)
  }
}
