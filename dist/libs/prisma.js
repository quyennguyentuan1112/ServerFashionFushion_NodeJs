"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const logger_1 = __importDefault(require("./logger"));
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
    logger_1.default.error('DATABASE_URL is not defined.');
}
const prisma = new client_1.PrismaClient({
    datasources: {
        db: {
            url: DATABASE_URL
        }
    }
});
exports.default = prisma;
