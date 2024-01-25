"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ajv_1 = __importDefault(require("ajv"));
const ajv_formats_1 = __importDefault(require("ajv-formats"));
const logger_1 = __importDefault(require("../libs/logger"));
const constants_1 = require("../config/constants");
const ajv = (0, ajv_formats_1.default)(new ajv_1.default({}), [
    'date-time',
    'time',
    'date',
    'email',
    'hostname',
    'ipv4',
    'ipv6',
    'uri',
    'uri-reference',
    'uuid',
    'uri-template',
    'regex',
    'password',
    'url',
    'int32',
    'int64'
]);
function validate({ schema, part }) {
    const validate = ajv.compile(schema);
    return (req, res, next) => {
        let data = req[part];
        const valid = validate(data);
        if (!valid) {
            const result = {
                code: constants_1.CODE.BAD_REQUEST,
                message: validate.errors
            };
            logger_1.default.error(data);
            return res.status(400).json(result);
        }
        else
            next();
    };
}
exports.default = validate;
