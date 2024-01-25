"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createVariant = exports.createProduct = void 0;
const createProduct = async (req, res, next) => {
    const { name, manufacturer, pattern, material } = req.body;
    try {
    }
    catch (error) {
        next(error);
    }
};
exports.createProduct = createProduct;
const createVariant = async (req, res, next) => {
    const { image, size, price_import, price_export, price_sale, remain_quantity, color_id } = req.body;
    try {
    }
    catch (error) {
        next(error);
    }
};
exports.createVariant = createVariant;
