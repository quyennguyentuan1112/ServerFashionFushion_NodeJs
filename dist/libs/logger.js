"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const winston_1 = require("winston");
const { combine, colorize, timestamp, json, printf, errors, splat, align } = winston_1.format;
const myCustomFormat = winston_1.format.combine(colorize({ all: true }), timestamp({ format: 'YY-MM-DD HH:mm:ss' }), errors({ stack: true }), align(), splat(), json(), printf((info) => {
    const { timestamp: ts, level, message, ...args } = info;
    return `${ts} [${level}]: ${message} ${Object.keys(args).length ? JSON.stringify({ ...args, extensions: args?.extensions?.code }) : ''}`;
}));
(0, winston_1.addColors)({
    info: 'bold blue',
    warn: 'italic yellow',
    error: 'bold red',
    debug: 'green'
});
const logger = (0, winston_1.createLogger)({
    level: 'info',
    transports: [new winston_1.transports.Console({ format: combine(myCustomFormat) })]
});
exports.default = logger;
