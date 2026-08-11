import { PrismaService } from '../../../prisma/prisma.service';
import { RedisService } from '../../../redis/redis.service';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
export declare class DashboardService {
    private readonly prisma;
    private readonly redisService;
    constructor(prisma: PrismaService, redisService: RedisService);
    getStats(companyId: string | null, isSuperAdmin: boolean): Promise<any>;
}
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getStats(user: UserPayload): Promise<any>;
}
export declare class DashboardModule {
}
