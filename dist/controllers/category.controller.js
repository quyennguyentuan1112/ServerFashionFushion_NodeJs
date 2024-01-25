"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCategory = exports.addCategory = exports.getRootCategory = exports.getCategory = void 0;
const result_template_1 = require("../utils/result-template");
const prisma_1 = __importDefault(require("../libs/prisma"));
const getCategory = async (req, res, next) => {
    const { child_category_id, parent_category_id } = req.query;
    try {
        const query = {
            where: {
                parent_category: {},
                child_category: {}
            }
        };
        if (parent_category_id) {
            query.where.parent_category = {
                some: {
                    parent_category_id: parseInt(parent_category_id)
                }
            };
        }
        if (child_category_id) {
            query.where.child_category = {
                some: {
                    child_category_id: parseInt(child_category_id)
                }
            };
        }
        const category = await prisma_1.default.category.findMany(query);
        return res.json((0, result_template_1.resultTemplate)('SUCCESS', 'SUCCESS', category));
    }
    catch (error) {
        next(error);
    }
};
exports.getCategory = getCategory;
const getRootCategory = async (req, res, next) => {
    try {
        const category = await prisma_1.default.category.findMany({
            where: {
                NOT: {
                    parent_category: {
                        some: {}
                    }
                }
            }
        });
        return res.json((0, result_template_1.resultTemplate)('SUCCESS', 'SUCCESS', category));
    }
    catch (error) {
        next(error);
    }
};
exports.getRootCategory = getRootCategory;
const addCategory = async (req, res, next) => {
    const { childsCategoryId, name, parentsCategoryId } = req.body;
    try {
        await prisma_1.default.category.create({
            data: {
                name,
                parent_category: {
                    create: parentsCategoryId?.map((id) => ({ parent_category_id: id }))
                },
                child_category: {
                    create: childsCategoryId?.map((id) => ({ child_category_id: id }))
                }
            }
        });
        return res.json((0, result_template_1.resultTemplate)('SUCCESS', 'SUCCESS'));
    }
    catch (error) {
        next(error);
    }
};
exports.addCategory = addCategory;
const deleteCategory = async (req, res, next) => {
    try {
        const { category_id } = req.body;
        if (!category_id)
            throw new Error('Invalid category');
    }
    catch (error) {
        next(error);
    }
};
exports.deleteCategory = deleteCategory;
