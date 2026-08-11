"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamicFormsModule = void 0;
const common_1 = require("@nestjs/common");
const dynamic_forms_controller_1 = require("./dynamic-forms.controller");
const dynamic_forms_service_1 = require("../application/use-cases/dynamic-forms.service");
const dynamic_form_repository_interface_1 = require("../domain/repositories/dynamic-form.repository.interface");
const prisma_dynamic_form_repository_1 = require("../infrastructure/prisma/prisma-dynamic-form.repository");
let DynamicFormsModule = class DynamicFormsModule {
};
exports.DynamicFormsModule = DynamicFormsModule;
exports.DynamicFormsModule = DynamicFormsModule = __decorate([
    (0, common_1.Module)({
        controllers: [dynamic_forms_controller_1.DynamicFormsController],
        providers: [
            dynamic_forms_service_1.DynamicFormsService,
            {
                provide: dynamic_form_repository_interface_1.IDYNAMIC_FORM_REPOSITORY,
                useClass: prisma_dynamic_form_repository_1.PrismaDynamicFormRepository,
            },
        ],
        exports: [dynamic_forms_service_1.DynamicFormsService, dynamic_form_repository_interface_1.IDYNAMIC_FORM_REPOSITORY],
    })
], DynamicFormsModule);
//# sourceMappingURL=dynamic-forms.module.js.map