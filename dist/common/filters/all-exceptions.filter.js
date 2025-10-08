"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var AllExceptionsFilter_1, HttpExceptionFilter_1, ValidationExceptionFilter_1, DatabaseExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseExceptionFilter = exports.ValidationExceptionFilter = exports.HttpExceptionFilter = exports.AllExceptionsFilter = void 0;
const common_1 = require("@nestjs/common");
var ErrorType;
(function (ErrorType) {
    ErrorType["VALIDATION"] = "VALIDATION_ERROR";
    ErrorType["AUTHENTICATION"] = "AUTHENTICATION_ERROR";
    ErrorType["AUTHORIZATION"] = "AUTHORIZATION_ERROR";
    ErrorType["NOT_FOUND"] = "NOT_FOUND_ERROR";
    ErrorType["CONFLICT"] = "CONFLICT_ERROR";
    ErrorType["INTERNAL"] = "INTERNAL_SERVER_ERROR";
    ErrorType["BAD_REQUEST"] = "BAD_REQUEST_ERROR";
    ErrorType["TIMEOUT"] = "TIMEOUT_ERROR";
    ErrorType["RATE_LIMIT"] = "RATE_LIMIT_ERROR";
})(ErrorType || (ErrorType = {}));
let AllExceptionsFilter = AllExceptionsFilter_1 = class AllExceptionsFilter {
    constructor() {
        this.logger = new common_1.Logger(AllExceptionsFilter_1.name);
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const requestId = this.generateRequestId();
        const { statusCode, message, errorType, details } = this.extractErrorInfo(exception);
        const errorResponse = {
            success: false,
            statusCode,
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
            message,
            error: errorType,
            requestId,
            ...(details && { details }),
            ...(process.env.NODE_ENV !== 'production' &&
                exception instanceof Error &&
                { stack: exception.stack }),
        };
        this.logError(exception, request, statusCode, requestId);
        response.status(statusCode).json(errorResponse);
    }
    extractErrorInfo(exception) {
        if (exception instanceof common_1.HttpException) {
            const response = exception.getResponse();
            const statusCode = exception.getStatus();
            if (statusCode === common_1.HttpStatus.BAD_REQUEST && typeof response === 'object') {
                const validationResponse = response;
                if (validationResponse.message && Array.isArray(validationResponse.message)) {
                    return {
                        statusCode,
                        message: 'Validation failed',
                        errorType: ErrorType.VALIDATION,
                        details: {
                            validationErrors: validationResponse.message,
                            error: validationResponse.error,
                        },
                    };
                }
            }
            return {
                statusCode,
                message: typeof response === 'string' ? response : response.message || exception.message,
                errorType: this.mapStatusToErrorType(statusCode),
                details: typeof response === 'object' ? response : undefined,
            };
        }
        if (exception instanceof Error) {
            if (exception.name === 'MongoNetworkError' || exception.message.includes('ECONNREFUSED')) {
                return {
                    statusCode: common_1.HttpStatus.SERVICE_UNAVAILABLE,
                    message: 'Database connection failed',
                    errorType: ErrorType.INTERNAL,
                };
            }
            if (exception.name === 'JsonWebTokenError') {
                return {
                    statusCode: common_1.HttpStatus.UNAUTHORIZED,
                    message: 'Invalid authentication token',
                    errorType: ErrorType.AUTHENTICATION,
                };
            }
            if (exception.name === 'TokenExpiredError') {
                return {
                    statusCode: common_1.HttpStatus.UNAUTHORIZED,
                    message: 'Authentication token has expired',
                    errorType: ErrorType.AUTHENTICATION,
                };
            }
            return {
                statusCode: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
                message: exception.message || 'Internal server error',
                errorType: ErrorType.INTERNAL,
            };
        }
        return {
            statusCode: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
            message: 'An unexpected error occurred',
            errorType: ErrorType.INTERNAL,
        };
    }
    mapStatusToErrorType(statusCode) {
        switch (statusCode) {
            case common_1.HttpStatus.BAD_REQUEST:
                return ErrorType.BAD_REQUEST;
            case common_1.HttpStatus.UNAUTHORIZED:
                return ErrorType.AUTHENTICATION;
            case common_1.HttpStatus.FORBIDDEN:
                return ErrorType.AUTHORIZATION;
            case common_1.HttpStatus.NOT_FOUND:
                return ErrorType.NOT_FOUND;
            case common_1.HttpStatus.CONFLICT:
                return ErrorType.CONFLICT;
            case common_1.HttpStatus.REQUEST_TIMEOUT:
                return ErrorType.TIMEOUT;
            case common_1.HttpStatus.TOO_MANY_REQUESTS:
                return ErrorType.RATE_LIMIT;
            default:
                return ErrorType.INTERNAL;
        }
    }
    logError(exception, request, statusCode, requestId) {
        const { method, url, headers, body, params, query } = request;
        const userAgent = headers['user-agent'];
        const userId = request.user?.sub;
        const logContext = {
            requestId,
            method,
            url,
            statusCode,
            userId,
            userAgent: userAgent?.substring(0, 100),
            params,
            query,
            ...(process.env.NODE_ENV !== 'production' && { body }),
            timestamp: new Date().toISOString(),
        };
        const errorMessage = exception instanceof Error ? exception.message : 'Unknown error';
        const errorStack = exception instanceof Error ? exception.stack : undefined;
        if (statusCode >= 500) {
            this.logger.error(`💥 INTERNAL ERROR: ${errorMessage}`, errorStack, `Context: ${JSON.stringify(logContext)}`);
        }
        else if (statusCode >= 400) {
            this.logger.warn(`⚠️  CLIENT ERROR: ${errorMessage}`, `Context: ${JSON.stringify(logContext)}`);
        }
        else {
            this.logger.log(`ℹ️  ERROR: ${errorMessage}`, `Context: ${JSON.stringify(logContext)}`);
        }
    }
    generateRequestId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
};
exports.AllExceptionsFilter = AllExceptionsFilter;
exports.AllExceptionsFilter = AllExceptionsFilter = AllExceptionsFilter_1 = __decorate([
    (0, common_1.Catch)()
], AllExceptionsFilter);
let HttpExceptionFilter = HttpExceptionFilter_1 = class HttpExceptionFilter {
    constructor() {
        this.logger = new common_1.Logger(HttpExceptionFilter_1.name);
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const status = exception.getStatus();
        const exceptionResponse = exception.getResponse();
        const errorResponse = {
            success: false,
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
            message: typeof exceptionResponse === 'string'
                ? exceptionResponse
                : exceptionResponse.message,
            ...(typeof exceptionResponse === 'object' && exceptionResponse),
        };
        this.logger.error(`HTTP Exception: ${request.method} ${request.url} - Status: ${status}`, JSON.stringify(errorResponse));
        response.status(status).json(errorResponse);
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = HttpExceptionFilter_1 = __decorate([
    (0, common_1.Catch)(common_1.HttpException)
], HttpExceptionFilter);
let ValidationExceptionFilter = ValidationExceptionFilter_1 = class ValidationExceptionFilter {
    constructor() {
        this.logger = new common_1.Logger(ValidationExceptionFilter_1.name);
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        if (!(exception instanceof common_1.HttpException) || exception.getStatus() !== common_1.HttpStatus.BAD_REQUEST) {
            throw exception;
        }
        const exceptionResponse = exception.getResponse();
        if (!exceptionResponse.message || !Array.isArray(exceptionResponse.message)) {
            throw exception;
        }
        const validationErrors = this.formatValidationErrors(exceptionResponse.message);
        const errorResponse = {
            success: false,
            statusCode: common_1.HttpStatus.BAD_REQUEST,
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
            message: 'Validation failed',
            error: 'VALIDATION_ERROR',
            details: {
                validationErrors,
                totalErrors: validationErrors.length,
            },
        };
        this.logger.warn(`Validation Error: ${request.method} ${request.url}`, JSON.stringify(errorResponse.details));
        response.status(common_1.HttpStatus.BAD_REQUEST).json(errorResponse);
    }
    formatValidationErrors(errors) {
        const fieldErrors = new Map();
        errors.forEach(error => {
            const match = error.match(/^(\w+)\s/);
            const field = match ? match[1] : 'unknown';
            if (!fieldErrors.has(field)) {
                fieldErrors.set(field, []);
            }
            fieldErrors.get(field)?.push(error);
        });
        return Array.from(fieldErrors.entries()).map(([field, errors]) => ({
            field,
            errors,
        }));
    }
};
exports.ValidationExceptionFilter = ValidationExceptionFilter;
exports.ValidationExceptionFilter = ValidationExceptionFilter = ValidationExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], ValidationExceptionFilter);
let DatabaseExceptionFilter = DatabaseExceptionFilter_1 = class DatabaseExceptionFilter {
    constructor() {
        this.logger = new common_1.Logger(DatabaseExceptionFilter_1.name);
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        if (!this.isDatabaseError(exception)) {
            throw exception;
        }
        const { statusCode, message, errorCode } = this.mapDatabaseError(exception);
        const errorResponse = {
            success: false,
            statusCode,
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
            message,
            error: 'DATABASE_ERROR',
            errorCode,
        };
        this.logger.error(`Database Error: ${request.method} ${request.url} - ${message}`, exception.stack);
        response.status(statusCode).json(errorResponse);
    }
    isDatabaseError(exception) {
        const databaseErrorNames = [
            'MongoError',
            'MongoNetworkError',
            'MongoServerError',
            'ValidationError',
            'CastError',
            'QueryFailedError',
        ];
        return databaseErrorNames.includes(exception.name) ||
            exception.message?.includes('ECONNREFUSED') ||
            exception.code?.toString().startsWith('11');
    }
    mapDatabaseError(exception) {
        if (exception.code === 11000) {
            return {
                statusCode: common_1.HttpStatus.CONFLICT,
                message: 'Duplicate entry found',
                errorCode: 'DUPLICATE_KEY',
            };
        }
        if (exception.name === 'MongoNetworkError' || exception.message?.includes('ECONNREFUSED')) {
            return {
                statusCode: common_1.HttpStatus.SERVICE_UNAVAILABLE,
                message: 'Database connection failed',
                errorCode: 'CONNECTION_FAILED',
            };
        }
        if (exception.name === 'ValidationError') {
            return {
                statusCode: common_1.HttpStatus.BAD_REQUEST,
                message: 'Database validation failed',
                errorCode: 'VALIDATION_FAILED',
            };
        }
        return {
            statusCode: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
            message: 'Database operation failed',
            errorCode: 'DATABASE_ERROR',
        };
    }
};
exports.DatabaseExceptionFilter = DatabaseExceptionFilter;
exports.DatabaseExceptionFilter = DatabaseExceptionFilter = DatabaseExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], DatabaseExceptionFilter);
//# sourceMappingURL=all-exceptions.filter.js.map