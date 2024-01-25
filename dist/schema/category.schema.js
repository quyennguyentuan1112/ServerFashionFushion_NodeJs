"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCategorySchema = exports.createCategorySchema = void 0;
const typebox_1 = require("@sinclair/typebox");
const common_schema_1 = require("./common.schema");
exports.createCategorySchema = typebox_1.Type.Object({
    name: common_schema_1.nameSchema,
    parentsCategoryId: typebox_1.Type.Optional(typebox_1.Type.Array(typebox_1.Type.Number())),
    childsCategoryId: typebox_1.Type.Optional(typebox_1.Type.Array(typebox_1.Type.Number()))
});
exports.getCategorySchema = typebox_1.Type.Object({
    parent_category_id: typebox_1.Type.Optional(common_schema_1.numberSchema),
    child_category_id: typebox_1.Type.Optional(common_schema_1.numberSchema)
});
