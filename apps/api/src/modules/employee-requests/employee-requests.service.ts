import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateEmployeeRequestDto,
  RejectEmployeeRequestDto,
} from './employee-requests.dto';
import {
  Status,
  Role,
  NotificationType,
  AuditAction,
  EntityType,
  AuditResult,
} from '@axiavault/shared';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EmployeeRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEmployeeRequestDto, user: { id: string; companyId: string | null }) {
    if (!user.companyId) {
      throw new BadRequestException('Seul un administrateur d\'entreprise peut demander l\'ajout d\'un employé.');
    }

    const company = await this.prisma.company.findUnique({
      where: { id: user.companyId },
      include: {
        subscriptions: { where: { status: 'ACTIVE' }, include: { plan: true } },
      },
    });

    if (!company || company.status !== Status.ACTIVE) {
      throw new ForbiddenException('Votre entreprise n\'est pas active.');
    }

    // Check Plan Limits
    const activeSub = company.subscriptions[0];
    if (activeSub?.plan?.limits) {
      const limits: any = activeSub.plan.limits;
      if (limits.maxUsers !== undefined && limits.maxUsers !== -1) {
        const currentCount = await this.prisma.user.count({
          where: { companyId: user.companyId, deletedAt: null },
        });

        if (currentCount >= limits.maxUsers) {
          throw new ForbiddenException(
            `Votre forfait "${activeSub.plan.name}" est limité à ${limits.maxUsers} utilisateurs. Veuillez mettre à niveau votre forfait pour ajouter de nouveaux membres.`,
          );
        }
      }
    }

    // Check existing user or pending request
    const existingUser = await this.prisma.user.findFirst({
      where: { email: dto.email.toLowerCase(), deletedAt: null },
    });
    if (existingUser) {
      throw new ConflictException('Un utilisateur avec cette adresse email existe déjà.');
    }

    const existingPending = await this.prisma.employeeRequest.findFirst({
      where: { email: dto.email.toLowerCase(), status: Status.PENDING },
    });
    if (existingPending) {
      throw new ConflictException('Une demande d\'ajout est déjà en attente pour cet email.');
    }

    const request = await this.prisma.employeeRequest.create({
      data: {
        companyId: user.companyId,
        requestedBy: user.id,
        name: dto.name,
        email: dto.email.toLowerCase(),
        role: dto.role,
        status: Status.PENDING,
      },
      include: {
        company: true,
      },
    });

    // Notify Super Admins
    const superAdmins = await this.prisma.user.findMany({
      where: { role: Role.SUPER_ADMIN, status: Status.ACTIVE, deletedAt: null },
    });

    for (const sa of superAdmins) {
      await this.prisma.notification.create({
        data: {
          recipientId: sa.id,
          title: 'Nouvelle demande d\'utilisateur',
          content: `L'entreprise "${company.name}" demande la création d'un compte ${dto.role} pour ${dto.name} (${dto.email}).`,
          type: NotificationType.IN_APP,
        },
      });
    }

    // Audit Log
    await this.prisma.auditLog.create({
      data: {
        action: AuditAction.EMPLOYEE_REQUEST,
        entity: EntityType.EMPLOYEE_REQUEST,
        entityId: request.id,
        userId: user.id,
        companyId: user.companyId,
        newValue: { name: dto.name, email: dto.email, role: dto.role },
        result: AuditResult.SUCCESS,
      },
    });

    return {
      message: 'Demande d\'ajout d\'employé transmise au Super Administrateur.',
      id: request.id,
    };
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    status?: Status;
    companyId?: string | null;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    isSuperAdmin?: boolean;
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 10));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (!params.isSuperAdmin && params.companyId) {
      where.companyId = params.companyId;
    } else if (params.companyId) {
      where.companyId = params.companyId;
    }

    if (params.status) {
      where.status = params.status;
    }

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { company: { name: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const orderBy: any = {};
    const sortField = params.sortBy || 'createdAt';
    orderBy[sortField] = params.sortOrder === 'asc' ? 'asc' : 'desc';

    const [total, data] = await Promise.all([
      this.prisma.employeeRequest.count({ where }),
      this.prisma.employeeRequest.findMany({
        where,
        include: { company: { select: { id: true, name: true } } },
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

  async approve(id: string, superAdminId: string) {
    const request = await this.prisma.employeeRequest.findUnique({
      where: { id },
      include: {
        company: {
          include: {
            subscriptions: { where: { status: 'ACTIVE' }, include: { plan: true } },
          },
        },
      },
    });

    if (!request) throw new NotFoundException('Demande introuvable.');
    if (request.status !== Status.PENDING) {
      throw new BadRequestException(`Cette demande est déjà traitée (${request.status}).`);
    }

    // Verify limit again
    const activeSub = request.company.subscriptions[0];
    if (activeSub?.plan?.limits) {
      const limits: any = activeSub.plan.limits;
      if (limits.maxUsers !== undefined && limits.maxUsers !== -1) {
        const count = await this.prisma.user.count({
          where: { companyId: request.companyId, deletedAt: null },
        });
        if (count >= limits.maxUsers) {
          throw new ForbiddenException(
            `La limite d'utilisateurs (${limits.maxUsers}) pour cette entreprise est atteinte.`,
          );
        }
      }
    }

    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.prisma.$transaction(async (tx) => {
      await tx.employeeRequest.update({
        where: { id },
        data: {
          status: Status.ACTIVE,
          reviewedBy: superAdminId,
          reviewedAt: new Date(),
        },
      });

      await tx.activationToken.create({
        data: {
          token,
          email: request.email.toLowerCase(),
          name: request.name,
          role: request.role,
          companyId: request.companyId,
          expiresAt,
        },
      });

      await tx.auditLog.create({
        data: {
          action: AuditAction.EMPLOYEE_APPROVED,
          entity: EntityType.EMPLOYEE_REQUEST,
          entityId: id,
          userId: superAdminId,
          companyId: request.companyId,
          newValue: { name: request.name, email: request.email, role: request.role },
          result: AuditResult.SUCCESS,
        },
      });
    });

    const activationUrl = `${process.env.APP_URL || 'http://localhost:3000'}/activate?token=${token}`;
    console.log(`\n========================================`);
    console.log(`[EMAIL SIMULATION] Envoi du lien d'activation employé à ${request.email}`);
    console.log(`Lien d'activation (valide 1 heure): ${activationUrl}`);
    console.log(`========================================\n`);

    return {
      message: 'Demande d\'employé approuvée. Lien d\'activation généré.',
      activationToken: token,
      activationUrl,
      expiresAt,
    };
  }

  async reject(id: string, dto: RejectEmployeeRequestDto, superAdminId: string) {
    const request = await this.prisma.employeeRequest.findUnique({
      where: { id },
    });

    if (!request) throw new NotFoundException('Demande introuvable.');
    if (request.status !== Status.PENDING) {
      throw new BadRequestException(`Cette demande est déjà traitée (${request.status}).`);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.employeeRequest.update({
        where: { id },
        data: {
          status: Status.REJECTED,
          rejectionReason: dto.reason,
          reviewedBy: superAdminId,
          reviewedAt: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          action: AuditAction.EMPLOYEE_REJECTED,
          entity: EntityType.EMPLOYEE_REQUEST,
          entityId: id,
          userId: superAdminId,
          companyId: request.companyId,
          newValue: { reason: dto.reason },
          result: AuditResult.SUCCESS,
        },
      });
    });

    return {
      message: 'Demande rejetée.',
    };
  }
}
