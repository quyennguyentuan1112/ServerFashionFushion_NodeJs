import { Request, Response, NextFunction } from 'express'
import { badWords, blackList } from 'vn-badwords'
import { AppError } from '@/config/appError'
import prisma from '@/libs/prisma'
import { resultTemplate } from '@/utils/result-template'
import { ICreateReview, IDeleteReview, IGetReviewsByProduct, IGetReviewsByUser } from '@/schema/review.schema'
import * as toxicity from '@tensorflow-models/toxicity'
import { ORDER_STATE } from '@/config/constants'
import { updateAvgRating } from '@/services/review.service'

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
          is_disable = badWords(String(reviewInfo.content), { validate: true })
          if (!is_disable) {
            const threshold = 0.9
            const model = await toxicity.load(threshold, [
              'identity_attack',
              'insult',
              'obscene',
              'severe_toxicity',
              'sexual_explicit',
              'threat',
              'toxicity'
            ])
            const result = await model.classify(reviewInfo.content)
            console.log('result:', result)

            for (let i = 0; i < result.length; i++) {
              const results = result[i].results

              for (let j = 0; j < results.length; j++) {
                if (results[j].match === true) {
                  is_disable = true
                  break
                }
              }
              if (is_disable) {
                break
              }
            }
          }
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
          console.log('product_id', product.id)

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

export const getAllReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reviews = await prisma.review.findMany()
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', reviews))
  } catch (error: any) {
    next(error)
  }
}

export const getReviewByProduct = async (req: Request, res: Response, next: NextFunction) => {
  const { product_id } = req.query as IGetReviewsByProduct
  try {
    const product = await prisma.product.findFirst({
      where: {
        id: parseInt(product_id)
      }
    })
    if (!product) {
      throw new AppError('BAD_REQUEST', 'PRODUCT_NOT_EXISTED')
    }
    const reviews = await prisma.review.findMany({
      where: {
        order_detail: {
          variant: {
            product_id: product.id
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      },
      include: {
        order_detail: {
          select: {
            variant: {
              select: {
                color: {
                  select: {
                    id: true,
                    name: true
                  }
                },
                size: true
              }
            }
          }
        },
        user: {
          select: {
            email: true,
            id: true,
            name: true,
            phone_number: true,
            image: true
          }
        }
      }
    })

    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { product, reviews }))
  } catch (error: any) {
    next(error)
  }
}

export const getReviewByUser = async (req: Request, res: Response, next: NextFunction) => {
  const { user_id } = req.query as IGetReviewsByUser
  try {
    const user = await prisma.user.findFirst({
      where: {
        id: parseInt(user_id)
      }
    })
    if (!user) throw new AppError('BAD_REQUEST', 'USER_NOT_FOUND')
    const reviews = await prisma.review.findMany({
      where: {
        user_id: user.id
      },
      include: {
        order_detail: {
          select: {
            variant: {
              select: {
                color: {
                  select: {
                    id: true,
                    name: true
                  }
                },
                size: true,
                product: {
                  select: {
                    id: true,
                    name: true,
                    avg_rating: true
                  }
                }
              }
            }
          }
        }
      }
    })
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { user, reviews }))
  } catch (error: any) {
    next(error)
  }
}
