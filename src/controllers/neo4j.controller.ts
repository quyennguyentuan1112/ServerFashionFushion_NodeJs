import { AppError } from '@/config/appError'
import prisma from '@/libs/prisma'
import { session } from '@/neo4j/configDbNeo4j'
import {
  IAddToCart,
  IAddToWish,
  IAddViewedProduct,
  IDeleteFromCart,
  IDeleteFromWish,
  IGetRecommendProductFromUser,
  IGetViewedProduct,
  IUpdateToCart
} from '@/schema/neo4j.schema'
import { resultTemplate } from '@/utils/result-template'
import dayjs from 'dayjs'
import { NextFunction, Request, Response } from 'express'

export const getFromCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }
    const data = await session.run(
      'MATCH (u:User {id: $id})-[r:IN_CART]->(v:Variant) RETURN v, r ORDER BY r.created_at DESC',
      { id: user.id }
    )
    const variants_id = data.records.map((record) => record.get('v').properties.id)
    const quantities = data.records.map((record) => record.get('r').properties.quantity)
    const result: any[] = []
    for (let i = 0; i < variants_id.length; i++) {
      const variant = await prisma.variant.findUnique({
        select: {
          id: true,
          color_id: true,
          price_export: true,
          price_sale: true,
          remain_quantity: true,
          color: {
            select: {
              id: true,
              color_code: true,
              name: true
            }
          },
          size: true,
          product_id: true,
          product: {
            select: {
              name: true,
              product_image: {
                select: {
                  image: true,
                  color_id: true
                }
              }
            }
          }
        },
        where: {
          id: variants_id[i]
        }
      })
      if (variant) {
        variant.product.product_image = variant.product.product_image.filter(
          (image) => image.color_id === variant.color_id
        )
      }
      result.push({ ...variant, quantity: quantities[i] })
    }
    return res.json(resultTemplate('SUCCESS', 'SUCCESS', result))
  } catch (error: any) {
    next(error)
  }
}

export const updateToCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }
    const { quantity, variant_id } = req.body as IUpdateToCart
    await session.run(
      'MATCH (u:User {id: $user_id})-[r:IN_CART]->(v:Variant {id: $variant_id}) SET r.quantity = $quantity RETURN r',
      { user_id: user.id, variant_id: variant_id, quantity: quantity }
    )
    return res.json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const addToCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user
    const { quantity, variant_id } = req.body as IAddToCart
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }
    const existed = await session.run(
      'MATCH (u:User {id: $user_id})-[r:IN_CART]->(v:Variant {id: $variant_id}) RETURN r',
      { user_id: user.id, variant_id }
    )
    if (existed.records.length > 0) {
      await session.run(
        'MATCH (u:User {id: $user_id})-[r:IN_CART]->(v:Variant {id: $variant_id}) SET r.quantity = r.quantity + $quantity, r.created_at = $created_at',
        { user_id: user.id, variant_id: variant_id, quantity: quantity, created_at: dayjs().unix() }
      )
    } else {
      await session.run(
        'MATCH (u:User {id: $user_id}) MATCH (v:Variant {id: $variant_id}) MERGE (u)-[r:IN_CART {created_at: $created_at, quantity: $quantity}]->(v)',
        { user_id: user.id, variant_id: variant_id, created_at: dayjs().unix(), quantity: quantity }
      )
    }

    return res.json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const deleteFromCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user
    const { variant_id } = req.query as IDeleteFromCart
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }
    await session.run('MATCH (u:User {id: $user_id})-[r:IN_CART]->(v:Variant {id: $variant_id}) DELETE r', {
      user_id: user.id,
      variant_id: parseInt(variant_id)
    })
    return res.json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const getFromWish = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }

    const data = await session.run(
      'MATCH (u:User {id: $id})-[r:IN_WISH]->(p:Product) RETURN p ORDER BY r.created_at DESC',
      { id: user.id }
    )

    const products_id = data.records.map((record) => record.get('p').properties.id)
    const products = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        product_image: {
          select: {
            image: true
          },
          take: 1
        },
        variants: {
          take: 1
        },
        category: {
          select: {
            parent_category: {
              select: {
                parent_category_id: true
              }
            }
          }
        }
      },
      where: {
        id: {
          in: products_id
        }
      }
    })
    return res.json(resultTemplate('SUCCESS', 'SUCCESS', products))
  } catch (error: any) {
    next(error)
  }
}

export const addToWish = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user
    const { product_id } = req.body as IAddToWish
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }
    const existed = await session.run(
      'MATCH (u:User {id: $user_id})-[r:IN_WISH]->(p:Product {id: $product_id}) RETURN r',
      { user_id: user.id, product_id }
    )
    if (existed.records.length > 0) {
      throw new AppError('BAD_REQUEST', 'PRODUCT_ALREADY_EXISTED')
    } else {
      await session.run(
        'MATCH (u:User {id: $user_id}) MATCH (p:Product {id: $product_id}) MERGE (u)-[r:IN_WISH {created_at: $created_at}]->(p)',
        { user_id: user.id, product_id: product_id, created_at: dayjs().unix() }
      )
    }
    const category = await prisma.product.findUnique({
      select: {
        category: {
          select: {
            parent_category: {
              select: {
                parent_category_id: true
              }
            }
          }
        }
      },
      where: {
        id: product_id
      }
    })

    return res.json(resultTemplate('SUCCESS', 'SUCCESS', { category }))
  } catch (error: any) {
    next(error)
  }
}

export const deleteFromWish = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user
    const { product_id } = req.query as IDeleteFromWish
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }
    await session.run('MATCH (u:User {id: $user_id})-[r:IN_WISH]->(p:Product {id: $product_id}) DELETE r', {
      user_id: user.id,
      product_id: parseInt(product_id)
    })
    return res.json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const getViewedProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user
    const query = req.query as IGetViewedProduct
    const page = query.page ? parseInt(query.page) : 1
    const limit = query.limit ? parseInt(query.limit) : 10
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }
    const data = await session.run(
      `MATCH (u:User {id: ${user.id}})-[r:VIEWED]->(p:Product) RETURN p ORDER BY r.created_at DESC SKIP ${(page - 1) * limit} LIMIT ${limit}`
    )
    const products_id = data.records.map((record) => record.get('p').properties.id)
    const result: any[] = []
    for (let i = 0; i < products_id.length; i++) {
      const product = await prisma.product.findUnique({
        select: {
          id: true,
          name: true,
          product_image: {
            select: {
              image: true,
              color_id: true
            },
            take: 1
          },
          variants: {
            take: 1
          }
        },
        where: {
          id: products_id[i]
        }
      })
      if (product) {
        result.push(product)
      }
    }
    return res.json(resultTemplate('SUCCESS', 'SUCCESS', result))
  } catch (error: any) {
    next(error)
  }
}

export const addViewedProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { product_id } = req.body as IAddViewedProduct
    const user = req.user
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }
    const existed = await session.run(
      'MATCH (u:User {id: $user_id})-[r:VIEWED]->(p:Product {id: $product_id}) RETURN r',
      { user_id: user.id, product_id }
    )
    if (existed.records.length > 0) {
      await session.run(
        'MATCH (u:User {id: $user_id})-[r:VIEWED]->(p:Product {id: $product_id}) SET r.count = r.count + $count, r.created_at = $created_at',
        { user_id: user.id, product_id: product_id, count: 1, created_at: dayjs().unix() }
      )
    } else {
      await session.run(
        'MATCH (u:User {id: $user_id}) MATCH (p:Product {id: $product_id}) MERGE (u)-[r:VIEWED {created_at: $created_at, count: $count}]->(p)',
        { user_id: user.id, product_id: product_id, created_at: dayjs().unix(), count: 1 }
      )
    }
    return res.json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const getRecommendProductFromUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user
    const query = req.query as IGetRecommendProductFromUser
    const page = query.page ? parseInt(query.page) : 1
    const limit = query.limit ? parseInt(query.limit) : 10
    const root_category_id = query.root_category_id ? parseInt(query.root_category_id) : undefined
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }
    const bought_cart_category =
      await session.run(`MATCH (u:User {id: ${user.id}})-[r]->(v:Variant)<-[:HAS]-(p)-[:IS_IN]->(c:Category)-[:HAS_PARENT]->()-[:HAS_PARENT]->(rc:Category)
                                                      ${root_category_id ? `WHERE rc.id = ${root_category_id}` : ''}
                                                      RETURN c.id, r.created_at
                                                      ORDER BY r.created_at DESC LIMIT 10`)

    const viewed_wish_category =
      await session.run(`MATCH (u:User {id: ${user.id}}) -[r]-> (p:Product)-[:IS_IN]->(c:Category)-[:HAS_PARENT]->()-[:HAS_PARENT]->(rc:Category)
                        ${root_category_id ? `WHERE rc.id = ${root_category_id}` : ''}
                        RETURN c.id, r.created_at
                        ORDER BY r.created_at DESC LIMIT 10`)
    const viewed_wish_categories_id: { id: number; created_at: number }[] = bought_cart_category.records.map(
      (record) => ({
        id: record.get('c.id'),
        created_at: record.get('r.created_at')
      })
    )
    const bought_cart_categories_id: { id: number; created_at: number }[] = viewed_wish_category.records.map(
      (record) => ({
        id: record.get('c.id'),
        created_at: record.get('r.created_at')
      })
    )

    // Merge two lists
    const mergedList = [...viewed_wish_categories_id, ...bought_cart_categories_id]

    // Sort by created_at
    // mergedList.sort((a, b) => b.created_at - a.created_at)

    const filterList: { id: number; created_at: number }[] = []
    // Filter distinct items based on id with highest created_at
    for (let i = 0; i < mergedList.length; i++) {
      if (!filterList.find((item) => item.id === mergedList[i].id)) {
        filterList.push(mergedList[i])
      }
    }
    const categories_id = filterList.map((item) => item.id)

    const products = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        product_image: {
          select: {
            image: true,
            color_id: true
          },
          take: 1
        },
        variants: {
          take: 1
        }
      },
      where: {
        category_id: {
          in: categories_id
        }
      },
      skip: (page - 1) * limit,
      take: limit
    })
    return res.json(resultTemplate('SUCCESS', 'SUCCESS', products))
  } catch (error: any) {
    next(error)
  }
}

export const getRecommendProductFromOtherUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user
    const query = req.query as IGetRecommendProductFromUser
    const page = query.page ? parseInt(query.page) : 1
    const limit = query.limit ? parseInt(query.limit) : 10
    const root_category_id = query.root_category_id ? parseInt(query.root_category_id) : undefined
    if (!user) {
      throw new AppError('UNAUTHORIZED', 'UNAUTHORIZED')
    }
    const bought_products_id = await session.run(`
    MATCH (u:User {id: ${user.id}})-[:BOUGHT]->(:Variant)<-[:HAS]-(p1:Product)-[:HAS]->(:Variant)<-[:BOUGHT]-(u_other)
    WITH u_other, COLLECT(DISTINCT p1) AS products1
    MATCH (u_other)-[:BOUGHT]->(:Variant)<-[:HAS]-(p2:Product)${root_category_id ? `-[:IS_IN]->(c:Category)-[:HAS_PARENT]->()-[:HAS_PARENT]->(rc:Category {id:${root_category_id}})` : ''}
    WHERE NOT p2 IN products1
    RETURN p2.id
    `)

    const viewed_products_id = await session.run(`
    MATCH (u:User {id: ${user.id}})-[:VIEWED]->(p1:Product)<-[:VIEWED]-(u_other)
    WITH u_other, COLLECT(DISTINCT p1) AS products1
    MATCH (u_other)-[:VIEWED]->(p2:Product)${root_category_id ? `-[:IS_IN]->(c:Category)-[:HAS_PARENT]->()-[:HAS_PARENT]->(rc:Category {id:${root_category_id}})` : ''}
    WHERE NOT p2 IN products1
    RETURN p2.id
    `)
    const liked_products_id = await session.run(`
    MATCH (u:User {id: ${user.id}})-[:IN_WISH]->(p1:Product)<-[:IN_WISH]-(u_other)
    WITH u_other, COLLECT(DISTINCT p1) AS products1
    MATCH (u_other)-[:IN_WISH]->(p2:Product)${root_category_id ? `-[:IS_IN]->(c:Category)-[:HAS_PARENT]->()-[:HAS_PARENT]->(rc:Category {id:${root_category_id}})` : ''}
    WHERE NOT p2 IN products1
    RETURN p2.id
    `)
    const carrt_products_id = await session.run(`
    MATCH (u:User {id: ${user.id}})-[:IN_CART]->(:Variant)<-[:HAS]-(p1:Product)-[:HAS]->(:Variant)<-[:IN_CART]-(u_other)
    WITH u_other, COLLECT(DISTINCT p1) AS products1
    MATCH (u_other)-[:IN_CART]->(:Variant)<-[:HAS]-(p2:Product)${root_category_id ? `-[:IS_IN]->(c:Category)-[:HAS_PARENT]->()-[:HAS_PARENT]->(rc:Category {id:${root_category_id}})` : ''}
    WHERE NOT p2 IN products1
    RETURN p2.id
    `)

    const bought_cart_category =
      await session.run(`MATCH (u:User {id: ${user.id}})-[r]->(v:Variant)<-[:HAS]-(p)-[:IS_IN]->(c:Category)-[:HAS_PARENT]->()-[:HAS_PARENT]->(rc:Category)
                                                      ${root_category_id ? `WHERE rc.id = ${root_category_id}` : ''}
                                                      RETURN c.id, r.created_at
                                                      ORDER BY r.created_at DESC LIMIT 10`)

    const viewed_wish_category =
      await session.run(`MATCH (u:User {id: ${user.id}}) -[r]-> (p:Product)-[:IS_IN]->(c:Category)-[:HAS_PARENT]->()-[:HAS_PARENT]->(rc:Category)
                        ${root_category_id ? `WHERE rc.id = ${root_category_id}` : ''}
                        RETURN c.id, r.created_at
                        ORDER BY r.created_at DESC LIMIT 10`)
    const viewed_wish_categories_id: { id: number; created_at: number }[] = bought_cart_category.records.map(
      (record) => ({
        id: record.get('c.id'),
        created_at: record.get('r.created_at')
      })
    )
    const bought_cart_categories_id: { id: number; created_at: number }[] = viewed_wish_category.records.map(
      (record) => ({
        id: record.get('c.id'),
        created_at: record.get('r.created_at')
      })
    )

    // Merge two lists
    const mergedList = [...viewed_wish_categories_id, ...bought_cart_categories_id]

    // Sort by created_at
    // mergedList.sort((a, b) => b.created_at - a.created_at)

    const filterList: { id: number; created_at: number }[] = []
    // Filter distinct items based on id with highest created_at
    for (let i = 0; i < mergedList.length; i++) {
      if (!filterList.find((item) => item.id === mergedList[i].id)) {
        filterList.push(mergedList[i])
      }
    }
    const categories_id = filterList.map((item) => item.id)

    const products = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        product_image: {
          select: {
            image: true,
            color_id: true
          },
          take: 1
        },
        variants: {
          take: 1
        }
      },
      where: {
        category_id: {
          in: categories_id
        }
      },
      skip: (page - 1) * limit,
      take: limit
    })
    return res.json(resultTemplate('SUCCESS', 'SUCCESS', products))
  } catch (error: any) {
    next(error)
  }
}
