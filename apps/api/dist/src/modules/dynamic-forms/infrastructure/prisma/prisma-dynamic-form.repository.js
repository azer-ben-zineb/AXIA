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
exports.PrismaDynamicFormRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
let PrismaDynamicFormRepository = class PrismaDynamicFormRepository {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(companyId, categoryId) {
        const where = { companyId };
        if (categoryId) {
            where.categoryId = categoryId;
        }
        return this.prisma.dynamicForm.findMany({
            where,
            include: {
                fields: { orderBy: { order: 'asc' } },
                category: true,
                _count: { select: { recordEntries: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findById(id, companyId) {
        return this.prisma.dynamicForm.findFirst({
            where: { id, companyId },
            include: {
                fields: { orderBy: { order: 'asc' } },
                category: true,
            },
        });
    }
    async create(data) {
        return this.prisma.dynamicForm.create({
            data: {
                name: data.name,
                description: data.description,
                categoryId: data.categoryId,
                companyId: data.companyId,
                fields: {
                    create: data.fields.map((f, idx) => ({
                        label: f.label,
                        type: f.type,
                        required: f.required ?? false,
                        order: f.order ?? idx,
                        placeholder: f.placeholder,
                        defaultValue: f.defaultValue,
                        options: f.options,
                        validations: f.validations,
                    })),
                },
            },
            include: {
                fields: { orderBy: { order: 'asc' } },
                category: true,
            },
        });
    }
    async update(id, companyId, data) {
        return this.prisma.$transaction(async (tx) => {
            const form = await tx.dynamicForm.update({
                where: { id, companyId },
                data: {
                    name: data.name,
                    description: data.description,
                    categoryId: data.categoryId,
                    status: data.status,
                    version: { increment: 1 },
                },
            });
            if (data.fields) {
                await tx.formField.deleteMany({ where: { formId: id } });
                await tx.formField.createMany({
                    data: data.fields.map((f, idx) => ({
                        formId: id,
                        label: f.label,
                        type: f.type,
                        required: f.required ?? false,
                        order: f.order ?? idx,
                        placeholder: f.placeholder,
                        defaultValue: f.defaultValue,
                        options: f.options,
                        validations: f.validations,
                    })),
                });
            }
            return tx.dynamicForm.findUnique({
                where: { id },
                include: {
                    fields: { orderBy: { order: 'asc' } },
                    category: true,
                },
            });
        });
    }
    async delete(id, companyId) {
        await this.prisma.dynamicForm.delete({
            where: { id, companyId },
        });
    }
};
exports.PrismaDynamicFormRepository = PrismaDynamicFormRepository;
exports.PrismaDynamicFormRepository = PrismaDynamicFormRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PrismaDynamicFormRepository);
//# sourceMappingURL=prisma-dynamic-form.repository.js.map