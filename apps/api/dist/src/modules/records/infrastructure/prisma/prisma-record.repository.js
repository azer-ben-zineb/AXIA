"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaRecordRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
let PrismaRecordRepository = class PrismaRecordRepository {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(params) {
        const { companyId, page, limit, search, categoryId, formId, folderId, tagIds } = params;
        const skip = (page - 1) * limit;
        const where = { companyId };
        if (formId) {
            where.formId = formId;
        }
        if (folderId) {
            where.folderId = folderId;
        }
        if (categoryId) {
            where.form = { categoryId };
        }
        if (tagIds && tagIds.length > 0) {
            where.tags = {
                some: {
                    tagId: { in: tagIds },
                },
            };
        }
        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { values: { path: [], string_contains: search } },
            ];
        }
        const [records, total] = await Promise.all([
            this.prisma.recordEntry.findMany({
                where,
                skip,
                take: limit,
                include: {
                    form: { include: { fields: true, category: true } },
                    user: { select: { id: true, name: true, email: true } },
                    folder: true,
                    tags: { include: { tag: true } },
                    attachments: true,
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.recordEntry.count({ where }),
        ]);
        return { records, total };
    }
    async findById(id, companyId) {
        return this.prisma.recordEntry.findFirst({
            where: { id, companyId },
            include: {
                form: { include: { fields: true, category: true } },
                user: { select: { id: true, name: true, email: true } },
                folder: true,
                tags: { include: { tag: true } },
                attachments: true,
            },
        });
    }
    async create(data) {
        const record = await this.prisma.recordEntry.create({
            data: {
                title: data.title,
                formId: data.formId,
                companyId: data.companyId,
                userId: data.userId,
                values: data.values,
                folderId: data.folderId,
            },
        });
        if (data.tagIds && data.tagIds.length > 0) {
            await this.prisma.recordTag.createMany({
                data: data.tagIds.map((tagId) => ({
                    recordId: record.id,
                    tagId,
                })),
            });
        }
        return this.findById(record.id, data.companyId);
    }
    async update(id, companyId, data) {
        await this.prisma.recordEntry.update({
            where: { id, companyId },
            data: {
                title: data.title,
                values: data.values,
                folderId: data.folderId,
            },
        });
        if (data.tagIds !== undefined) {
            await this.prisma.recordTag.deleteMany({ where: { recordId: id } });
            if (data.tagIds.length > 0) {
                await this.prisma.recordTag.createMany({
                    data: data.tagIds.map((tagId) => ({
                        recordId: id,
                        tagId,
                    })),
                });
            }
        }
        return this.findById(id, companyId);
    }
    async delete(id, companyId) {
        await this.prisma.recordEntry.delete({
            where: { id, companyId },
        });
    }
    async countByCompany(companyId) {
        return this.prisma.recordEntry.count({
            where: { companyId },
        });
    }
};
exports.PrismaRecordRepository = PrismaRecordRepository;
exports.PrismaRecordRepository = PrismaRecordRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PrismaRecordRepository);
//# sourceMappingURL=prisma-record.repository.js.map