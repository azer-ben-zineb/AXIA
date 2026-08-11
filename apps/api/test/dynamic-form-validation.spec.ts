import { FieldType, FormField } from '@prisma/client';
import { DynamicFormsService } from '../src/modules/dynamic-forms/application/use-cases/dynamic-forms.service';

describe('DynamicFormsService - Validation Engine', () => {
  let service: DynamicFormsService;
  let mockRepo: any;

  beforeEach(() => {
    mockRepo = {};
    service = new DynamicFormsService(mockRepo);
  });

  it('should generate valid Zod schema and validate text & email fields', () => {
    const fields: FormField[] = [
      {
        id: '1',
        formId: 'f1',
        label: 'Nom du serveur',
        type: FieldType.TEXT,
        required: true,
        order: 0,
        placeholder: null,
        defaultValue: null,
        options: null,
        validations: { minLength: 3 },
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '2',
        formId: 'f1',
        label: 'Email contact',
        type: FieldType.EMAIL,
        required: true,
        order: 1,
        placeholder: null,
        defaultValue: null,
        options: null,
        validations: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ] as any;

    const validSubmission = {
      'Nom du serveur': 'srv-prod-01',
      'Email contact': 'admin@techcorp.com',
    };

    const validated = service.validateSubmission(fields, validSubmission);
    expect(validated['Nom du serveur']).toBe('srv-prod-01');
    expect(validated['Email contact']).toBe('admin@techcorp.com');
  });

  it('should reject submission failing minLength or email format', () => {
    const fields: FormField[] = [
      {
        id: '1',
        formId: 'f1',
        label: 'Nom du serveur',
        type: FieldType.TEXT,
        required: true,
        order: 0,
        placeholder: null,
        defaultValue: null,
        options: null,
        validations: { minLength: 5 },
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ] as any;

    const invalidSubmission = {
      'Nom du serveur': 'ab',
    };

    expect(() => service.validateSubmission(fields, invalidSubmission)).toThrow();
  });

  it('should validate numeric min/max limits', () => {
    const fields: FormField[] = [
      {
        id: '1',
        formId: 'f1',
        label: 'Port SSH',
        type: FieldType.NUMBER,
        required: true,
        order: 0,
        placeholder: null,
        defaultValue: null,
        options: null,
        validations: { min: 1, max: 65535 },
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ] as any;

    const validSubmission = { 'Port SSH': 22 };
    expect(service.validateSubmission(fields, validSubmission)['Port SSH']).toBe(22);

    const invalidSubmission = { 'Port SSH': 70000 };
    expect(() => service.validateSubmission(fields, invalidSubmission)).toThrow();
  });
});
