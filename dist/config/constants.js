"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ORDER_STATE = exports.MESSAGE = exports.CODE = void 0;
exports.CODE = {
    SUCCESS: 200,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503,
    GATEWAY_TIMEOUT: 504
};
exports.MESSAGE = {
    SUCCESS: 'Success',
    FAILED: 'Failed',
    SERVER_ERROR: 'Internal Server Error',
    NOT_FOUND: 'Not Found',
    HAVE_AN_ERROR: 'Have an error',
    UNAUTHORIZED: 'Unauthorized',
    EMAIL_EXISTED: 'Email existed',
    INCORRECT_PASSWORD: 'Incorrect password',
    INCORRECT_EMAIL: 'Incorrect email',
    INCORRECT_TOKEN: 'Incorrect token',
    EXPIRED_TOKEN: 'Expired token',
    ACCOUNT_NOT_FOUND: 'Account not found',
    ACCOUNT_NOT_ACTIVE: 'Account not active'
};
exports.ORDER_STATE = {
    WAITING: 'WATTING',
    CONFIRM: 'CONFIRM',
    SHIPPING: 'SHIPPING',
    DONE: 'DONE',
    CANCEL: 'CANCEL'
};
