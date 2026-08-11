import { PrismaService } from '../../../prisma/prisma.service';
export declare class NotificationsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findForUser(userId: string): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.NotificationStatus;
        companyId: string | null;
        type: import(".prisma/client").$Enums.NotificationType;
        title: string | null;
        content: string;
        recipientId: string;
        readAt: Date | null;
    }[]>;
    markAsRead(id: string, userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
}
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    getNotifications(userId: string): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.NotificationStatus;
        companyId: string | null;
        type: import(".prisma/client").$Enums.NotificationType;
        title: string | null;
        content: string;
        recipientId: string;
        readAt: Date | null;
    }[]>;
    markRead(id: string, userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
}
export declare class NotificationsModule {
}
