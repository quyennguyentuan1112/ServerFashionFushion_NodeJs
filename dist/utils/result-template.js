"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resultTemplate = void 0;
const constants_1 = require("../config/constants");
const resultTemplate = (code, message, data) => ({
    code: constants_1.CODE[code],
    message: constants_1.MESSAGE[message],
    data,
});
exports.resultTemplate = resultTemplate;
