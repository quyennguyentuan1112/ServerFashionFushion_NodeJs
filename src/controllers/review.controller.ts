import { Request, Response, NextFunction } from 'express'
import { badWords, blackList } from 'vn-badwords'
import { AppError } from '@/config/appError'
import prisma from '@/libs/prisma'
import { resultTemplate } from '@/utils/result-template'
import { ICreateReview } from '@/schema/review.schema'
import * as toxicity from '@tensorflow-models/toxicity';
import { ORDER_STATE } from '@/config/constants'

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
        let is_disable : boolean | string = false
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
            console.log("result:", result);
            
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
        await prisma.review.create({
          data: {
            content: reviewInfo.content || null,
            rating: reviewInfo.rating,
            is_disable: is_disable as boolean,
            order_detail_id: reviewInfo.order_detail_id,
            user_id: user?.id
          }
        })
      } catch (error) {
        console.log("error", error);
        
      }
    }

    reviewOtherThread()
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}
