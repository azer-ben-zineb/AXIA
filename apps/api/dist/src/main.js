"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const helmet_1 = require("helmet");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const logger = new common_1.Logger('Bootstrap');
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const configService = app.get(config_1.ConfigService);
    app.setGlobalPrefix('api');
    app.use((0, helmet_1.default)());
    app.use(compression());
    app.use(cookieParser());
    const origins = configService
        .get('CORS_ORIGINS', 'http://localhost:3000')
        .split(',');
    app.enableCors({
        origin: origins,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Company-Id', 'X-CSRF-Token', 'X-Requested-With'],
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    const config = new swagger_1.DocumentBuilder()
        .setTitle('AXIAVault API')
        .setDescription('Secure universal digital vault SaaS platform API with strict multi-tenant isolation, dynamic form engine, and Argon2 authentication.')
        .setVersion('1.0')
        .addBearerAuth()
        .addTag('Auth')
        .addTag('Users')
        .addTag('Companies')
        .addTag('Categories')
        .addTag('Dynamic Forms')
        .addTag('Records')
        .addTag('Tags')
        .addTag('Folders')
        .addTag('Dashboard')
        .addTag('Subscriptions')
        .addTag('Audit & History')
        .addTag('Notifications')
        .addTag('Admin (Super Admin Only)')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api/docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
        },
    });
    const port = configService.get('API_PORT', 3001);
    await app.listen(port);
    logger.log(`🚀 AXIAVault Backend API is running on: http://localhost:${port}/api`);
    logger.log(`📚 Swagger Documentation is available at: http://localhost:${port}/api/docs`);
}
bootstrap();
//# sourceMappingURL=main.js.map