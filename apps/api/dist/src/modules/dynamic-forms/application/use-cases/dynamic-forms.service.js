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
exports.DynamicFormsService = void 0;
const common_1 = require("@nestjs/common");
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
const dynamic_form_repository_interface_1 = require("../../domain/repositories/dynamic-form.repository.interface");
let DynamicFormsService = class DynamicFormsService {
    constructor(dynamicFormRepository) {
        this.dynamicFormRepository = dynamicFormRepository;
    }
    async findAll(companyId, categoryId) {
        return this.dynamicFormRepository.findAll(companyId, categoryId);
    }
    async findOne(id, companyId) {
        const form = await this.dynamicFormRepository.findById(id, companyId);
        if (!form) {
            throw new common_1.NotFoundException('Dynamic form not found');
        }
        return form;
    }
    async create(dto) {
        return this.dynamicFormRepository.create(dto);
    }
    async update(id, companyId, dto) {
        await this.findOne(id, companyId);
        return this.dynamicFormRepository.update(id, companyId, dto);
    }
    async remove(id, companyId) {
        await this.findOne(id, companyId);
        await this.dynamicFormRepository.delete(id, companyId);
        return { message: 'Dynamic form deleted successfully' };
    }
    generateZodSchema(fields) {
        const shape = {};
        for (const field of fields) {
            let fieldSchema;
            switch (field.type) {
                case client_1.FieldType.NUMBER: {
                    fieldSchema = zod_1.z.number();
                    const validations = field.validations;
                    if (validations?.min !== undefined) {
                        fieldSchema = fieldSchema.min(validations.min);
                    }
                    if (validations?.max !== undefined) {
                        fieldSchema = fieldSchema.max(validations.max);
                    }
                    break;
                }
                case client_1.FieldType.EMAIL:
                    fieldSchema = zod_1.z.string().email('Invalid email address');
                    break;
                case client_1.FieldType.URL:
                    fieldSchema = zod_1.z.string().url('Invalid URL format');
                    break;
                case client_1.FieldType.CHECKBOX:
                    fieldSchema = zod_1.z.boolean();
                    break;
                case client_1.FieldType.MULTI_SELECT:
                    fieldSchema = zod_1.z.array(zod_1.z.string());
                    break;
                case client_1.FieldType.JSON:
                    fieldSchema = zod_1.z.record(zod_1.z.string(), zod_1.z.any()).or(zod_1.z.array(zod_1.z.any()));
                    break;
                case client_1.FieldType.TEXT:
                case client_1.FieldType.PASSWORD:
                case client_1.FieldType.TEXTAREA:
                case client_1.FieldType.COLOR:
                case client_1.FieldType.DATE:
                case client_1.FieldType.TIME:
                case client_1.FieldType.FILE:
                case client_1.FieldType.IMAGE:
                case client_1.FieldType.MARKDOWN:
                case client_1.FieldType.RADIO:
                case client_1.FieldType.SELECT:
                default: {
                    fieldSchema = zod_1.z.string();
                    const validations = field.validations;
                    if (validations?.minLength !== undefined) {
                        fieldSchema = fieldSchema.min(validations.minLength);
                    }
                    if (validations?.maxLength !== undefined) {
                        fieldSchema = fieldSchema.max(validations.maxLength);
                    }
                    if (validations?.pattern) {
                        fieldSchema = fieldSchema.regex(new RegExp(validations.pattern), validations.patternMessage || 'Invalid format');
                    }
                    break;
                }
            }
            if (!field.required) {
                fieldSchema = fieldSchema.optional().nullable();
            }
            shape[field.label] = fieldSchema;
        }
        return zod_1.z.object(shape);
    }
    validateSubmission(fields, values) {
        const schema = this.generateZodSchema(fields);
        const result = schema.safeParse(values);
        if (!result.success) {
            const formattedErrors = result.error.issues.map((err) => ({
                field: err.path.join('.'),
                message: err.message,
            }));
            throw new common_1.BadRequestException({
                message: 'Submission failed form validation rules',
                errors: formattedErrors,
            });
        }
        return result.data;
    }
};
exports.DynamicFormsService = DynamicFormsService;
exports.DynamicFormsService = DynamicFormsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(dynamic_form_repository_interface_1.IDYNAMIC_FORM_REPOSITORY)),
    __metadata("design:paramtypes", [Object])
], DynamicFormsService);
//# sourceMappingURL=dynamic-forms.service.js.map