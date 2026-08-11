import { DynamicFormsService } from '../application/use-cases/dynamic-forms.service';
import type { UserPayload } from '../../../common/decorators/current-user.decorator';
export declare class DynamicFormsController {
    private readonly dynamicFormsService;
    constructor(dynamicFormsService: DynamicFormsService);
    findAll(user: UserPayload, categoryId?: string): Promise<import("../domain/repositories/dynamic-form.repository.interface").DynamicFormWithFields[]>;
    findOne(id: string, user: UserPayload): Promise<import("../domain/repositories/dynamic-form.repository.interface").DynamicFormWithFields>;
    create(dto: any, user: UserPayload): Promise<import("../domain/repositories/dynamic-form.repository.interface").DynamicFormWithFields>;
    update(id: string, dto: any, user: UserPayload): Promise<import("../domain/repositories/dynamic-form.repository.interface").DynamicFormWithFields>;
    remove(id: string, user: UserPayload): Promise<{
        message: string;
    }>;
}
