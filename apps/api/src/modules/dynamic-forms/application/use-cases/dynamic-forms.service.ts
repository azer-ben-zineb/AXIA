import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { z } from 'zod';
import { FormField, FieldType } from '@prisma/client';
import {
  IDYNAMIC_FORM_REPOSITORY,
} from '../../domain/repositories/dynamic-form.repository.interface';
import type { IDynamicFormRepository } from '../../domain/repositories/dynamic-form.repository.interface';
import type { CreateDynamicFormInput, UpdateDynamicFormInput } from '@azerdatavolt/shared';

@Injectable()
export class DynamicFormsService {
  constructor(
    @Inject(IDYNAMIC_FORM_REPOSITORY)
    private readonly dynamicFormRepository: IDynamicFormRepository,
  ) {}

  async findAll(companyId: string, categoryId?: string) {
    return this.dynamicFormRepository.findAll(companyId, categoryId);
  }

  async findOne(id: string, companyId: string) {
    const form = await this.dynamicFormRepository.findById(id, companyId);
    if (!form) {
      throw new NotFoundException('Dynamic form not found');
    }
    return form;
  }

  async create(dto: CreateDynamicFormInput & { companyId: string }) {
    return this.dynamicFormRepository.create(dto as any);
  }

  async update(id: string, companyId: string, dto: UpdateDynamicFormInput) {
    await this.findOne(id, companyId);
    return this.dynamicFormRepository.update(id, companyId, dto as any);
  }

  async remove(id: string, companyId: string) {
    await this.findOne(id, companyId);
    await this.dynamicFormRepository.delete(id, companyId);
    return { message: 'Dynamic form deleted successfully' };
  }

  public generateZodSchema(fields: FormField[]): z.ZodObject<any> {
    const shape: Record<string, z.ZodTypeAny> = {};

    for (const field of fields) {
      let fieldSchema: z.ZodTypeAny;

      switch (field.type) {
        case FieldType.NUMBER: {
          fieldSchema = z.number();
          const validations = field.validations as any;
          if (validations?.min !== undefined) {
            fieldSchema = (fieldSchema as z.ZodNumber).min(validations.min);
          }
          if (validations?.max !== undefined) {
            fieldSchema = (fieldSchema as z.ZodNumber).max(validations.max);
          }
          break;
        }
        case FieldType.EMAIL:
          fieldSchema = z.string().email('Invalid email address');
          break;
        case FieldType.URL:
          fieldSchema = z.string().url('Invalid URL format');
          break;
        case FieldType.CHECKBOX:
          fieldSchema = z.boolean();
          break;
        case FieldType.MULTI_SELECT:
          fieldSchema = z.array(z.string());
          break;
        case FieldType.JSON:
          fieldSchema = z.record(z.string(), z.any()).or(z.array(z.any()));
          break;
        case FieldType.TEXT:
        case FieldType.PASSWORD:
        case FieldType.TEXTAREA:
        case FieldType.COLOR:
        case FieldType.DATE:
        case FieldType.TIME:
        case FieldType.FILE:
        case FieldType.IMAGE:
        case FieldType.MARKDOWN:
        case FieldType.RADIO:
        case FieldType.SELECT:
        default: {
          fieldSchema = z.string();
          const validations = field.validations as any;
          if (validations?.minLength !== undefined) {
            fieldSchema = (fieldSchema as z.ZodString).min(validations.minLength);
          }
          if (validations?.maxLength !== undefined) {
            fieldSchema = (fieldSchema as z.ZodString).max(validations.maxLength);
          }
          if (validations?.pattern) {
            fieldSchema = (fieldSchema as z.ZodString).regex(
              new RegExp(validations.pattern),
              validations.patternMessage || 'Invalid format',
            );
          }
          break;
        }
      }

      if (!field.required) {
        fieldSchema = fieldSchema.optional().nullable();
      }

      shape[field.label] = fieldSchema;
    }

    return z.object(shape);
  }

  public validateSubmission(fields: FormField[], values: Record<string, any>) {
    const schema = this.generateZodSchema(fields);
    const result = schema.safeParse(values);

    if (!result.success) {
      const formattedErrors = result.error.issues.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));
      throw new BadRequestException({
        message: 'Submission failed form validation rules',
        errors: formattedErrors,
      });
    }

    return result.data;
  }
}
