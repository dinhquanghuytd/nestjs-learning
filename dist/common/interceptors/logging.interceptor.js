"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var LoggingInterceptor_1, PerformanceInterceptor_1, ApiCacheInterceptor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiCacheInterceptor = exports.PerformanceInterceptor = exports.LoggingInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const operators_1 = require("rxjs/operators");
let LoggingInterceptor = LoggingInterceptor_1 = class LoggingInterceptor {
    constructor() {
        this.logger = new common_1.Logger(LoggingInterceptor_1.name);
    }
    intercept(context, next) {
        const startTime = Date.now();
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        const { method, url, headers, ip } = request;
        const userAgent = headers['user-agent'];
        const userId = request.user?.sub;
        const logData = {
            method,
            url,
            userAgent,
            ip: ip || headers['x-forwarded-for'] || 'unknown',
            userId,
        };
        this.logRequest(logData);
        return next.handle().pipe((0, operators_1.tap)((data) => {
            const responseTime = Date.now() - startTime;
            const statusCode = response.statusCode;
            const completeLogData = {
                ...logData,
                statusCode,
                responseTime,
                responseSize: this.calculateResponseSize(data),
            };
            this.logResponse(completeLogData);
        }), (0, operators_1.catchError)((error) => {
            const responseTime = Date.now() - startTime;
            const errorLogData = {
                ...logData,
                statusCode: error.status || 500,
                responseTime,
                error: {
                    message: error.message || 'Unknown error',
                    name: error.name || 'Error',
                    stack: error.stack,
                },
            };
            this.logError(errorLogData);
            throw error;
        }));
    }
    logRequest(logData) {
        const { method, url, userAgent, ip, userId } = logData;
        const logMessage = `→ ${method} ${url}`;
        const logContext = {
            type: 'REQUEST',
            method,
            url,
            ip,
            userAgent: userAgent?.substring(0, 100),
            userId,
            timestamp: new Date().toISOString(),
        };
        this.logger.log(`${logMessage} - ${JSON.stringify(logContext)}`);
    }
    logResponse(logData) {
        const { method, url, statusCode, responseTime, responseSize, userId } = logData;
        const logMessage = `← ${method} ${url} ${statusCode} ${responseTime}ms`;
        const logContext = {
            type: 'RESPONSE',
            method,
            url,
            statusCode,
            responseTime,
            responseSize,
            userId,
            timestamp: new Date().toISOString(),
        };
        if (responseTime > 1000) {
            this.logger.warn(`SLOW ${logMessage} - ${JSON.stringify(logContext)}`);
        }
        else if (responseTime > 500) {
            this.logger.log(`${logMessage} - ${JSON.stringify(logContext)}`);
        }
        else {
            this.logger.verbose(`${logMessage} - ${JSON.stringify(logContext)}`);
        }
    }
    logError(logData) {
        const { method, url, statusCode, responseTime, error, userId } = logData;
        const logMessage = `✗ ${method} ${url} ${statusCode} ${responseTime}ms - ${error?.message}`;
        const logContext = {
            type: 'ERROR',
            method,
            url,
            statusCode,
            responseTime,
            userId,
            error: {
                message: error?.message,
                name: error?.name,
                ...(process.env.NODE_ENV !== 'production' && { stack: error?.stack }),
            },
            timestamp: new Date().toISOString(),
        };
        this.logger.error(`${logMessage} - ${JSON.stringify(logContext)}`);
    }
    calculateResponseSize(data) {
        if (!data)
            return 0;
        try {
            if (typeof data === 'string') {
                return Buffer.byteLength(data, 'utf8');
            }
            if (typeof data === 'object') {
                return Buffer.byteLength(JSON.stringify(data), 'utf8');
            }
            return 0;
        }
        catch {
            return 0;
        }
    }
};
exports.LoggingInterceptor = LoggingInterceptor;
exports.LoggingInterceptor = LoggingInterceptor = LoggingInterceptor_1 = __decorate([
    (0, common_1.Injectable)()
], LoggingInterceptor);
let PerformanceInterceptor = PerformanceInterceptor_1 = class PerformanceInterceptor {
    constructor() {
        this.logger = new common_1.Logger(PerformanceInterceptor_1.name);
    }
    intercept(context, next) {
        const startTime = process.hrtime.bigint();
        const request = context.switchToHttp().getRequest();
        const { method, url } = request;
        return next.handle().pipe((0, operators_1.tap)(() => {
            const endTime = process.hrtime.bigint();
            const executionTime = Number(endTime - startTime) / 1_000_000;
            const performanceData = {
                method,
                url,
                executionTime: Math.round(executionTime * 100) / 100,
                memoryUsage: this.getMemoryUsage(),
                timestamp: new Date().toISOString(),
            };
            if (executionTime > 100) {
                this.logger.warn(`SLOW EXECUTION: ${JSON.stringify(performanceData)}`);
            }
            else {
                this.logger.debug(`PERFORMANCE: ${JSON.stringify(performanceData)}`);
            }
        }));
    }
    getMemoryUsage() {
        const usage = process.memoryUsage();
        return {
            rss: this.formatBytes(usage.rss),
            heapTotal: this.formatBytes(usage.heapTotal),
            heapUsed: this.formatBytes(usage.heapUsed),
            external: this.formatBytes(usage.external),
        };
    }
    formatBytes(bytes) {
        const sizes = ['B', 'KB', 'MB', 'GB'];
        if (bytes === 0)
            return '0 B';
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        const formattedBytes = (bytes / Math.pow(1024, i)).toFixed(1);
        return `${formattedBytes} ${sizes[i]}`;
    }
};
exports.PerformanceInterceptor = PerformanceInterceptor;
exports.PerformanceInterceptor = PerformanceInterceptor = PerformanceInterceptor_1 = __decorate([
    (0, common_1.Injectable)()
], PerformanceInterceptor);
let ApiCacheInterceptor = ApiCacheInterceptor_1 = class ApiCacheInterceptor {
    constructor() {
        this.logger = new common_1.Logger(ApiCacheInterceptor_1.name);
        this.cache = new Map();
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const cacheKey = this.generateCacheKey(request);
        const ttl = 60000;
        const cachedData = this.getFromCache(cacheKey, ttl);
        if (cachedData) {
            this.logger.debug(`Cache HIT: ${cacheKey}`);
            return new rxjs_1.Observable(subscriber => {
                subscriber.next(cachedData);
                subscriber.complete();
            });
        }
        this.logger.debug(`Cache MISS: ${cacheKey}`);
        return next.handle().pipe((0, operators_1.tap)((data) => {
            this.setCache(cacheKey, data, ttl);
        }));
    }
    generateCacheKey(request) {
        const { method, url, query } = request;
        return `${method}:${url}:${JSON.stringify(query)}`;
    }
    getFromCache(key, ttl) {
        const cached = this.cache.get(key);
        if (!cached)
            return null;
        const isExpired = Date.now() - cached.timestamp > ttl;
        if (isExpired) {
            this.cache.delete(key);
            return null;
        }
        return cached.data;
    }
    setCache(key, data, ttl) {
        this.cache.set(key, {
            data,
            timestamp: Date.now(),
            ttl,
        });
        if (this.cache.size > 1000) {
            this.cleanupExpiredEntries();
        }
    }
    cleanupExpiredEntries() {
        const now = Date.now();
        for (const [key, value] of this.cache.entries()) {
            if (now - value.timestamp > value.ttl) {
                this.cache.delete(key);
            }
        }
    }
};
exports.ApiCacheInterceptor = ApiCacheInterceptor;
exports.ApiCacheInterceptor = ApiCacheInterceptor = ApiCacheInterceptor_1 = __decorate([
    (0, common_1.Injectable)()
], ApiCacheInterceptor);
//# sourceMappingURL=logging.interceptor.js.map