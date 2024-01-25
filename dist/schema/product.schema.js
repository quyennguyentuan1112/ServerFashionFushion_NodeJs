"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createVariantSchema = exports.createProductSchema = void 0;
const typebox_1 = require("@sinclair/typebox");
const common_schema_1 = require("./common.schema");
//Declare type
exports.createProductSchema = typebox_1.Type.Object({
    name: common_schema_1.nameSchema,
    manufacturer: common_schema_1.nameSchema,
    pattern: typebox_1.Type.Array(common_schema_1.nameSchema, { minItems: 1 }),
    material: typebox_1.Type.Array(common_schema_1.nameSchema, { minItems: 1 })
});
exports.createVariantSchema = typebox_1.Type.Object({
    image: typebox_1.Type.Array(common_schema_1.nameSchema, { minItems: 0 }),
    size: typebox_1.Type.Optional(typebox_1.Type.String()),
    price_import: typebox_1.Type.Optional(typebox_1.Type.Number()),
    price_export: typebox_1.Type.Optional(typebox_1.Type.Number()),
    price_sale: typebox_1.Type.Optional(typebox_1.Type.Number()),
    remain_quantity: typebox_1.Type.Optional(typebox_1.Type.Number()),
    color_id: typebox_1.Type.Number()
});
