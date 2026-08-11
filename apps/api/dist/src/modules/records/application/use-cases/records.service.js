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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecordsService = void 0;
const common_1 = require("@nestjs/common");
const record_repository_interface_1 = require("../../domain/repositories/record.repository.interface");
const dynamic_forms_service_1 = require("../../../dynamic-forms/application/use-cases/dynamic-forms.service");
let RecordsService = class RecordsService {
    constructor(recordRepository, dynamicFormsService) {
        this.recordRepository = recordRepository;
        this.dynamicFormsService = dynamicFormsService;
    }
    async findAll(params) {
        const { records, total } = await this.recordRepository.findAll(params);
        return {
            records,
            meta: {
                total,
                page: params.page,
                limit: params.limit,
                totalPages: Math.ceil(total / params.limit),
            },
        };
    }
    async findOne(id, companyId) {
        const record = await this.recordRepository.findById(id, companyId);
        if (!record) {
            throw new common_1.NotFoundException('Record entry not found');
        }
        return record;
    }
    async create(dto) {
        const form = await this.dynamicFormsService.findOne(dto.formId, dto.companyId);
        const validatedValues = this.dynamicFormsService.validateSubmission(form.fields, dto.values);
        return this.recordRepository.create({
            title: dto.title,
            formId: dto.formId,
            companyId: dto.companyId,
            userId: dto.userId,
            values: validatedValues,
            folderId: dto.folderId,
            tagIds: dto.tagIds,
        });
    }
    async update(id, companyId, dto) {
        const existing = await this.findOne(id, companyId);
        let validatedValues = existing.values;
        if (dto.values) {
            const form = await this.dynamicFormsService.findOne(existing.formId, companyId);
            const existingObj = (existing.values && typeof existing.values === 'object') ? existing.values : {};
            validatedValues = this.dynamicFormsService.validateSubmission(form.fields, { ...existingObj, ...dto.values });
        }
        return this.recordRepository.update(id, companyId, {
            title: dto.title,
            values: validatedValues,
            folderId: dto.folderId,
            tagIds: dto.tagIds,
        });
    }
    async remove(id, companyId) {
        await this.findOne(id, companyId);
        await this.recordRepository.delete(id, companyId);
        return { message: 'Record deleted successfully' };
    }
    async exportRecords(companyId, format = 'json') {
        const { records } = await this.recordRepository.findAll({
            companyId,
            page: 1,
            limit: 1000,
        });
        if (format === 'csv') {
            const headers = ['ID', 'Titre', 'Formulaire', 'Catégorie', 'Dossier', 'Date de création'];
            const rows = records.map((r) => [
                r.id,
                `"${r.title.replace(/"/g, '""')}"`,
                `"${(r.form?.name || '').replace(/"/g, '""')}"`,
                `"${(r.form?.category?.name || '').replace(/"/g, '""')}"`,
                `"${(r.folder?.name || '').replace(/"/g, '""')}"`,
                r.createdAt.toISOString(),
            ]);
            return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
        }
        return records.map((r) => ({
            id: r.id,
            title: r.title,
            formName: r.form?.name,
            categoryName: r.form?.category?.name,
            folderName: r.folder?.name,
            values: r.values,
            createdAt: r.createdAt,
        }));
    }
    async importRecords(companyId, userId, items) {
        const imported = [];
        for (const item of items) {
            if (item.title && item.formId) {
                const record = await this.create({
                    title: item.title,
                    formId: item.formId,
                    values: item.values || {},
                    companyId,
                    userId,
                });
                imported.push(record);
            }
        }
        return { importedCount: imported.length, imported };
    }
};
exports.RecordsService = RecordsService;
exports.RecordsService = RecordsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(record_repository_interface_1.IRECORD_REPOSITORY)),
    __metadata("design:paramtypes", [Object, dynamic_forms_service_1.DynamicFormsService])
], RecordsService);
//# sourceMappingURL=records.service.js.map