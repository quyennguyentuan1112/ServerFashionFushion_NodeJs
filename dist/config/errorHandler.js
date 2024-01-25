"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.appErrorHandler = void 0;
const logger_1 = __importDefault(require("../libs/logger"));
const result_template_1 = require("../utils/result-template");
const constants_1 = require("./constants");
const appError_1 = require("./appError");
const appErrorHandler = (err, req, res, next) => {
    if (err instanceof appError_1.AppError) {
        res.status(constants_1.CODE[err.statusCode]).json((0, result_template_1.resultTemplate)(err.statusCode, err.message));
    }
    else {
        next(err);
    }
};
exports.appErrorHandler = appErrorHandler;
const errorHandler = (err, req, res, _next) => {
    logger_1.default.error(err);
    return res.status(constants_1.CODE.INTERNAL_SERVER_ERROR).json((0, result_template_1.resultTemplate)('INTERNAL_SERVER_ERROR', 'SERVER_ERROR'));
};
exports.errorHandler = errorHandler;
