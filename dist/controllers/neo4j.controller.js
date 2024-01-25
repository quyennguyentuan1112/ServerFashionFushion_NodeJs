"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.testApi = void 0;
// import * as neo4jModel from '../models/neo4jModel'
const testApi = async (req, res) => {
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
        return res.json({ message: 'OK' });
    }
    catch (error) {
        console.error(error);
    }
};
exports.testApi = testApi;
