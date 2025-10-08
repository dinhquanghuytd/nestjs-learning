import { AppService } from './app.service';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    getHealthCheck(): {
        message: string;
        timestamp: string;
        uptime: number;
        environment: string;
        version: string;
    };
    getApiInfo(): {
        name: string;
        description: string;
        version: string;
        author: string;
        features: string[];
        typescript: {
            version: string;
            features: string[];
        };
        nestjs: {
            version: string;
            concepts: string[];
        };
    };
    getProtectedData(): {
        message: string;
        user: string;
        timestamp: string;
    };
}
