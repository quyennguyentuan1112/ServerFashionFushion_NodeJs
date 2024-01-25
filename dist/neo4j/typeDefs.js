"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const typeDefs = `
    type User {
        id: ID @unique
        phone_number: String @unique
        product_bought: [Product!]! @relationship(type: "BOUGHT", properties: "ProductBought",  direction: OUT)
        wish_list: [Product!]! @relationship(type: "ADD_TO_WISH_LIST", properties: "ProductWishList", direction: OUT)
        product_viewed: [Product!]! @relationship(type: "VIEWED", properties: "ProductViewd", direction: OUT)
        product_cart: [Product!]! @relationship(type: "ADD_TO_CART", direction: OUT)
    }

    type Product {
        id: ID @unique
        category: [Category!]! @relationship(type: "IS_IN", direction: OUT)
    }

    type Category{
      id: ID @unique
    }

    interface ProductBought @relationshipProperties {
        variant_id: Int!
        bought_at: Date!
    }

    interface ProductViewd @relationshipProperties {
        viewed_at: Date!

    }

    interface ProductWishList @relationshipProperties {
        add_at: Date!

    }

    interface ProductInCart @relationshipProperties {
        add_at: Date!
        variant_id: Int!
        quantity: Int!
    }
  `;
exports.default = typeDefs;
