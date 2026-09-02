import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateSubscriptionRequestDto,
  RejectSubscriptionRequestDto,
} from './subscription-requests.dto';
import {
  Status,
  Role,
  NotificationType,
  AuditAction,
  EntityType,
  AuditResult,
} from '@azerdatavolt/shared';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SubscriptionRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSubscriptionRequestDto) {
    // 1. Create company in PENDING status
    const company = await this.prisma.company.create({
      data: {
        name: dto.companyName,
        email: dto.email.toLowerCase(),
        phone: dto.phone,
        status: Status.PENDING,
      },
    });

    // 2. Create subscription request in PENDING status
    const request = await this.prisma.subscriptionRequest.create({
      data: {
        companyName: dto.companyName,
        subscriberName: dto.subscriberName,
        email: dto.email.toLowerCase(),
        phone: dto.phone,
        planTier: dto.planTier,
        billingInfo: dto.billingInfo || {},
        status: Status.PENDING,
        companyId: company.id,
      },
    });

    // 3. Notify all SUPER_ADMIN users
    const superAdmins = await this.prisma.user.findMany({
      where: { role: Role.SUPER_ADMIN, status: Status.ACTIVE, deletedAt: null },
    });

    for (const sa of superAdmins) {
      await this.prisma.notification.create({
        data: {
          recipientId: sa.id,
          title: 'Nouvelle demande d\'abonnement',
          content: `L'entreprise "${dto.companyName}" (${dto.subscriberName} - ${dto.email}) a soumis une demande d'abonnement pour le forfait ${dto.planTier}.`,
          type: NotificationType.IN_APP,
        },
      });
    }

    // 4. Audit Log
    await this.prisma.auditLog.create({
      data: {
        action: AuditAction.SUBSCRIPTION_REQUEST,
        entity: EntityType.SUBSCRIPTION_REQUEST,
        entityId: request.id,
        companyId: company.id,
        newValue: {
          companyName: dto.companyName,
          email: dto.email,
          planTier: dto.planTier,
        },
        result: AuditResult.SUCCESS,
      },
    });

    return {
      message: 'Votre demande d\'abonnement a été reçue et est en attente de validation par un Super Administrateur.',
      id: request.id,
    };
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    status?: Status;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 10));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.status) {
      where.status = params.status;
    }

    if (params.search) {
      where.OR = [
        { companyName: { contains: params.search, mode: 'insensitive' } },
        { subscriberName: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    const sortField = params.sortBy || 'createdAt';
    orderBy[sortField] = params.sortOrder === 'asc' ? 'asc' : 'desc';

    const [total, data] = await Promise.all([
      this.prisma.subscriptionRequest.count({ where }),
      this.prisma.subscriptionRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy,
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const request = await this.prisma.subscriptionRequest.findUnique({
      where: { id },
    });
    if (!request) throw new NotFoundException('Demande d\'abonnement introuvable.');
    return request;
  }

  async approve(id: string, superAdminId: string) {
    const request = await this.prisma.subscriptionRequest.findUnique({
      where: { id },
    });

    if (!request) throw new NotFoundException('Demande d\'abonnement introuvable.');
    if (request.status !== Status.PENDING) {
      throw new BadRequestException(`Cette demande est déjà traitée (${request.status}).`);
    }

    // Find or create company (handles legacy/seeded requests that may have companyId: null)
    let company = request.companyId
      ? await this.prisma.company.findUnique({ where: { id: request.companyId } })
      : null;

    if (!company) {
      // Create a company on-the-fly from the subscription request data
      company = await this.prisma.company.create({
        data: {
          name: request.companyName,
          email: request.email.toLowerCase(),
          phone: request.phone || undefined,
          status: Status.PENDING,
        },
      });
      // Link the company to the subscription request
      await this.prisma.subscriptionRequest.update({
        where: { id },
        data: { companyId: company.id },
      });
    }

    // 1. Find subscription plan
    const plan = await this.prisma.subscriptionPlan.findUnique({
      where: { tier: request.planTier },
    });

    if (!plan) throw new NotFoundException('Plan d\'abonnement introuvable.');

    // 2. Generate 1-hour activation token
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.prisma.$transaction(async (tx) => {
      // Update request
      await tx.subscriptionRequest.update({
        where: { id },
        data: {
          status: Status.ACTIVE,
          reviewedBy: superAdminId,
          reviewedAt: new Date(),
        },
      });

      // Activate company
      await tx.company.update({
        where: { id: company.id },
        data: { status: Status.ACTIVE },
      });

      // Create subscription
      await tx.subscription.create({
        data: {
          companyId: company.id,
          planId: plan.id,
          status: 'ACTIVE',
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          paymentMethod: (request.billingInfo as any)?.paymentMethod || 'CREDIT_CARD',
        },
      });

      // Create Activation Token
      await tx.activationToken.create({
        data: {
          token,
          email: request.email.toLowerCase(),
          name: request.subscriberName,
          role: Role.ADMIN,
          companyId: company.id,
          expiresAt,
        },
      });

      // Audit Log
      await tx.auditLog.create({
        data: {
          action: AuditAction.COMPANY_APPROVED,
          entity: EntityType.COMPANY,
          entityId: company.id,
          userId: superAdminId,
          companyId: company.id,
          newValue: { plan: plan.name, email: request.email },
          result: AuditResult.SUCCESS,
        },
      });
    });

    const activationUrl = `${process.env.APP_URL || 'http://localhost:3000'}/activate?token=${token}`;
    console.log(`\n========================================`);
    console.log(`[EMAIL SIMULATION] Envoi du lien d'activation à ${request.email}`);
    console.log(`Lien d'activation (valide 1 heure): ${activationUrl}`);
    console.log(`========================================\n`);

    return {
      message: 'Demande d\'abonnement approuvée avec succès. Le lien d\'activation a été généré.',
      activationToken: token,
      activationUrl,
      expiresAt,
    };
  }

  async reject(id: string, dto: RejectSubscriptionRequestDto, superAdminId: string) {
    const request = await this.prisma.subscriptionRequest.findUnique({
      where: { id },
    });

    if (!request) throw new NotFoundException('Demande d\'abonnement introuvable.');
    if (request.status !== Status.PENDING) {
      throw new BadRequestException(`Cette demande est déjà traitée (${request.status}).`);
    }

    const reason = dto?.reason?.trim() || "Demande rejetée par l'administrateur";

    await this.prisma.$transaction(async (tx) => {
      await tx.subscriptionRequest.update({
        where: { id },
        data: {
          status: Status.REJECTED,
          rejectionReason: reason,
          reviewedBy: superAdminId,
          reviewedAt: new Date(),
        },
      });

      if (request.companyId) {
        await tx.company.update({
          where: { id: request.companyId },
          data: { status: Status.REJECTED },
        });
      }

      await tx.auditLog.create({
        data: {
          action: AuditAction.COMPANY_REJECTED,
          entity: EntityType.SUBSCRIPTION_REQUEST,
          entityId: id,
          userId: superAdminId,
          companyId: request.companyId,
          newValue: { reason },
          result: AuditResult.SUCCESS,
        },
      });
    });

    console.log(`[EMAIL SIMULATION] Notification de rejet envoyée à ${request.email}: ${dto.reason}`);

    return {
      message: 'Demande d\'abonnement rejetée.',
    };
  }
}
