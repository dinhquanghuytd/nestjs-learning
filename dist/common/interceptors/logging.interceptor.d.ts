import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
export declare class LoggingInterceptor implements NestInterceptor<any, any> {
    private readonly logger;
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private logRequest;
    private logResponse;
    private logError;
    private calculateResponseSize;
}
export declare class PerformanceInterceptor implements NestInterceptor {
    private readonly logger;
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private getMemoryUsage;
    private formatBytes;
}
export declare class ApiCacheInterceptor implements NestInterceptor {
    private readonly logger;
    private readonly cache;
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private generateCacheKey;
    private getFromCache;
    private setCache;
    private cleanupExpiredEntries;
}
