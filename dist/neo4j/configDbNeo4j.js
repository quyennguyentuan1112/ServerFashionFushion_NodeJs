"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Product = exports.Category = exports.User = void 0;
const graphql_ogm_1 = require("@neo4j/graphql-ogm");
const neo4j_driver_1 = __importDefault(require("neo4j-driver"));
const typeDefs_1 = __importDefault(require("./typeDefs"));
let User;
let Category;
let Product;
const connectNeo4j = async () => {
    const URI = process.env.NEO4J_URI;
    const USER = process.env.NEO4J_USERNAME;
    const PASSWORD = process.env.NEO4J_PASSWORD;
    let driver;
    try {
        if (URI === undefined || USER === undefined || PASSWORD === undefined) {
            throw new Error('Neo4J configuration not found');
        }
        driver = neo4j_driver_1.default.driver(URI, neo4j_driver_1.default.auth.basic(USER, PASSWORD));
        console.log('Connected to Neo4j');
        const ogm = new graphql_ogm_1.OGM({ typeDefs: typeDefs_1.default, driver });
        await ogm.init();
        exports.User = User = ogm.model('User');
        exports.Category = Category = ogm.model('Category');
        exports.Product = Product = ogm.model('Product');
    }
    catch (err) {
        console.log(`Connection error\n${err}\nCause: ${err.cause}`);
    }
};
exports.default = connectNeo4j;
