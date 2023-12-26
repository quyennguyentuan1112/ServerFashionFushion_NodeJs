import { Request, Response } from 'express'
// import * as neo4jModel from '../models/neo4jModel'

export const testApi = async (req: Request, res: Response) => {
  try {
    // await Category.create({ input: { id: 1 } });
    // await Category.create({ input: { id: 2 } });
    // await Category.create({ input: { id: 3 } });
    // await Category.create({ input: { id: 4 } });

    // await Product.create({
    //   input: {
    //     id: "1",
    //     category: {
    //       connect: [
    //         { where: { node: { id: 1 } } },
    //         { where: { node: { id: 2 } } },
    //       ],
    //     },
    //   },
    // });
    // const result = await Category.find({ where: {} });
    // console.log(result);

    return res.json({ message: 'OK' })
  } catch (error: any) {
    console.error(error)
  }
}
