import prisma from '@/libs/prisma'


export const updateAvgRating = async (product_id: number) => {
    try {
        const new_avg_rating = await prisma.review.aggregate({
            where: {
              order_detail: {
                variant: {
                  product_id: product_id
                }
              }
            },
            _avg: {
              rating: true
            }
          })
          console.log('new_avg_rating:', new_avg_rating)
          // update the average rating of product
          if (new_avg_rating._avg.rating) {
            await prisma.product.update({
              where: {
                id: product_id
              },
              data: {
                avg_rating: parseFloat(new_avg_rating._avg.rating.toFixed(2))
              }
            })
          }
    } catch (error: any) {
        console.log("error in update avg _rating:",error);
        
    }
}