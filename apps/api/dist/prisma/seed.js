"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const argon2 = require("argon2");
const prisma = new client_1.PrismaClient();
async function hashPassword(password) {
    return argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 65536,
        timeCost: 3,
        parallelism: 4,
    });
}
async function main() {
    console.log('🌱 Starting AXIAVault seed...\n');
    console.log('🧹 Cleaning existing data...');
    await prisma.auditLog.deleteMany();
    await prisma.recordTag.deleteMany();
    await prisma.recordEntry.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.folder.deleteMany();
    await prisma.formField.deleteMany();
    await prisma.dynamicForm.deleteMany();
    await prisma.category.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.subscription.deleteMany();
    await prisma.user.deleteMany();
    await prisma.company.deleteMany();
    await prisma.subscriptionPlan.deleteMany();
    console.log('  ✅ Cleaned all tables\n');
    console.log('📋 Creating subscription plans...');
    const plans = await Promise.all([
        prisma.subscriptionPlan.upsert({
            where: { tier: client_1.PlanTier.FREE },
            update: {},
            create: {
                name: 'Free',
                tier: client_1.PlanTier.FREE,
                price: 0,
                limits: {
                    maxUsers: 3,
                    maxCategories: 5,
                    maxForms: 5,
                    maxRecords: 50,
                    maxStorageMB: 100,
                    maxAttachments: 20,
                },
                features: ['basic_vault', 'search'],
            },
        }),
        prisma.subscriptionPlan.upsert({
            where: { tier: client_1.PlanTier.PRO },
            update: {},
            create: {
                name: 'Pro',
                tier: client_1.PlanTier.PRO,
                price: 29.99,
                limits: {
                    maxUsers: 10,
                    maxCategories: 25,
                    maxForms: 25,
                    maxRecords: 500,
                    maxStorageMB: 1024,
                    maxAttachments: 200,
                },
                features: ['basic_vault', 'search', 'tags', 'folders', 'export', 'history'],
            },
        }),
        prisma.subscriptionPlan.upsert({
            where: { tier: client_1.PlanTier.BUSINESS },
            update: {},
            create: {
                name: 'Business',
                tier: client_1.PlanTier.BUSINESS,
                price: 79.99,
                limits: {
                    maxUsers: 50,
                    maxCategories: 100,
                    maxForms: 100,
                    maxRecords: 5000,
                    maxStorageMB: 10240,
                    maxAttachments: 1000,
                },
                features: ['basic_vault', 'search', 'tags', 'folders', 'export', 'history', 'audit_logs', 'api_access', 'priority_support'],
            },
        }),
        prisma.subscriptionPlan.upsert({
            where: { tier: client_1.PlanTier.ENTERPRISE },
            update: {},
            create: {
                name: 'Enterprise',
                tier: client_1.PlanTier.ENTERPRISE,
                price: 199.99,
                limits: {
                    maxUsers: -1,
                    maxCategories: -1,
                    maxForms: -1,
                    maxRecords: -1,
                    maxStorageMB: -1,
                    maxAttachments: -1,
                },
                features: ['basic_vault', 'search', 'tags', 'folders', 'export', 'history', 'audit_logs', 'api_access', 'priority_support', 'sso', 'custom_roles', 'dedicated_support'],
            },
        }),
    ]);
    const [freePlan, proPlan, businessPlan] = plans;
    console.log(`  ✅ Created ${plans.length} plans\n`);
    const superAdminPasswordHash = await hashPassword('SuperAdmin@123');
    const superAdmin = await prisma.user.upsert({
        where: { email: 'superadmin@axiavault.com' },
        update: { password: superAdminPasswordHash },
        create: {
            name: 'Super Admin',
            email: 'superadmin@axiavault.com',
            password: superAdminPasswordHash,
            role: client_1.Role.SUPER_ADMIN,
            status: client_1.Status.ACTIVE,
            companyId: null,
        },
    });
    console.log(`  ✅ Super Admin: ${superAdmin.email}\n`);
    console.log('🏢 Creating demo companies...');
    const techCorp = await prisma.company.create({
        data: {
            name: 'TechCorp Solutions',
            address: '42 Avenue des Champs-Élysées, 75008 Paris',
            country: 'France',
            currency: 'EUR',
            language: 'fr',
            status: client_1.Status.ACTIVE,
        },
    });
    const financeGroup = await prisma.company.create({
        data: {
            name: 'FinanceGroup International',
            address: '100 Boulevard Haussmann, 75009 Paris',
            country: 'France',
            currency: 'EUR',
            language: 'fr',
            status: client_1.Status.ACTIVE,
        },
    });
    const startupIO = await prisma.company.create({
        data: {
            name: 'StartupIO',
            address: '15 Rue de Rivoli, 75001 Paris',
            country: 'France',
            currency: 'EUR',
            language: 'fr',
            status: client_1.Status.ACTIVE,
        },
    });
    console.log(`  ✅ Created 3 companies\n`);
    console.log('💳 Creating subscriptions...');
    await Promise.all([
        prisma.subscription.create({
            data: {
                companyId: techCorp.id,
                planId: businessPlan.id,
                status: client_1.SubscriptionStatus.ACTIVE,
                startDate: new Date(),
                endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
            },
        }),
        prisma.subscription.create({
            data: {
                companyId: financeGroup.id,
                planId: proPlan.id,
                status: client_1.SubscriptionStatus.ACTIVE,
                startDate: new Date(),
                endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
            },
        }),
        prisma.subscription.create({
            data: {
                companyId: startupIO.id,
                planId: freePlan.id,
                status: client_1.SubscriptionStatus.ACTIVE,
                startDate: new Date(),
            },
        }),
    ]);
    console.log(`  ✅ Created 3 subscriptions\n`);
    console.log('👤 Creating users...');
    const hashedPass = await hashPassword('Password@123');
    const tcAdmin = await prisma.user.create({
        data: {
            name: 'Alice Martin',
            email: 'alice@techcorp.com',
            password: hashedPass,
            role: client_1.Role.ADMIN,
            companyId: techCorp.id,
        },
    });
    await prisma.user.create({
        data: {
            name: 'Bob Dupont',
            email: 'bob@techcorp.com',
            password: hashedPass,
            role: client_1.Role.MANAGER,
            companyId: techCorp.id,
        },
    });
    await prisma.user.createMany({
        data: [
            { name: 'Charlie Leroy', email: 'charlie@techcorp.com', password: hashedPass, role: client_1.Role.USER, companyId: techCorp.id },
            { name: 'Diana Moreau', email: 'diana@techcorp.com', password: hashedPass, role: client_1.Role.USER, companyId: techCorp.id },
        ],
    });
    await prisma.user.create({
        data: {
            name: 'François Bernard',
            email: 'francois@financegroup.com',
            password: hashedPass,
            role: client_1.Role.ADMIN,
            companyId: financeGroup.id,
        },
    });
    await prisma.user.create({
        data: {
            name: 'Géraldine Petit',
            email: 'geraldine@financegroup.com',
            password: hashedPass,
            role: client_1.Role.MANAGER,
            companyId: financeGroup.id,
        },
    });
    await prisma.user.create({
        data: {
            name: 'Henri Duval',
            email: 'henri@financegroup.com',
            password: hashedPass,
            role: client_1.Role.USER,
            companyId: financeGroup.id,
        },
    });
    await prisma.user.create({
        data: {
            name: 'Isabelle Nguyen',
            email: 'isabelle@startupio.com',
            password: hashedPass,
            role: client_1.Role.ADMIN,
            companyId: startupIO.id,
        },
    });
    await prisma.user.create({
        data: {
            name: 'Jean-Pierre Blanc',
            email: 'jp@startupio.com',
            password: hashedPass,
            role: client_1.Role.USER,
            companyId: startupIO.id,
        },
    });
    console.log(`  ✅ Created users for all companies\n`);
    console.log('📁 Creating categories...');
    const catServeurs = await prisma.category.create({
        data: { name: 'Serveurs', icon: 'Server', color: '#3b82f6', description: 'Serveurs et infrastructure', companyId: techCorp.id },
    });
    await prisma.category.createMany({
        data: [
            { name: 'Linux', icon: 'Terminal', color: '#22c55e', description: 'Serveurs Linux', companyId: techCorp.id, parentId: catServeurs.id },
            { name: 'Windows', icon: 'Monitor', color: '#0ea5e9', description: 'Serveurs Windows', companyId: techCorp.id, parentId: catServeurs.id },
            { name: 'Docker', icon: 'Container', color: '#2563eb', description: 'Conteneurs Docker', companyId: techCorp.id, parentId: catServeurs.id },
            { name: 'Kubernetes', icon: 'Cloud', color: '#7c3aed', description: 'Clusters Kubernetes', companyId: techCorp.id, parentId: catServeurs.id },
            { name: 'AWS', icon: 'Cloud', color: '#f59e0b', description: 'Amazon Web Services', companyId: techCorp.id, parentId: catServeurs.id },
            { name: 'Azure', icon: 'Cloud', color: '#0284c7', description: 'Microsoft Azure', companyId: techCorp.id, parentId: catServeurs.id },
        ],
    });
    const catBanques = await prisma.category.create({
        data: { name: 'Banques', icon: 'Landmark', color: '#10b981', description: 'Comptes bancaires', companyId: techCorp.id },
    });
    const catApplications = await prisma.category.create({
        data: { name: 'Applications', icon: 'AppWindow', color: '#8b5cf6', description: 'Applications et logiciels', companyId: techCorp.id },
    });
    const catEmails = await prisma.category.create({
        data: { name: 'Emails', icon: 'Mail', color: '#ef4444', description: 'Comptes email et SMTP', companyId: techCorp.id },
    });
    await prisma.category.createMany({
        data: [
            { name: 'Sites Web', icon: 'Globe', color: '#06b6d4', description: 'Hébergements et sites', companyId: techCorp.id },
            { name: 'FTP', icon: 'FolderSync', color: '#84cc16', description: 'Serveurs FTP/SFTP', companyId: techCorp.id },
            { name: 'SSH', icon: 'KeyRound', color: '#f97316', description: 'Clés et accès SSH', companyId: techCorp.id },
            { name: 'Cloud', icon: 'Cloud', color: '#6366f1', description: 'Services cloud', companyId: techCorp.id },
            { name: 'API', icon: 'Webhook', color: '#ec4899', description: 'Clés et tokens API', companyId: techCorp.id },
            { name: 'VPN', icon: 'Shield', color: '#14b8a6', description: 'Accès VPN', companyId: techCorp.id },
            { name: 'Licences', icon: 'Key', color: '#a855f7', description: 'Licences logicielles', companyId: techCorp.id },
            { name: 'Réseaux', icon: 'Network', color: '#0891b2', description: 'Infrastructure réseau', companyId: techCorp.id },
        ],
    });
    await prisma.category.createMany({
        data: [
            { name: 'Banques', icon: 'Landmark', color: '#10b981', description: 'Comptes bancaires', companyId: financeGroup.id },
            { name: 'Applications', icon: 'AppWindow', color: '#8b5cf6', description: 'Applications financières', companyId: financeGroup.id },
            { name: 'CRM', icon: 'Users', color: '#f59e0b', description: 'Systèmes CRM', companyId: financeGroup.id },
            { name: 'Comptabilité', icon: 'Calculator', color: '#22c55e', description: 'Logiciels comptables', companyId: financeGroup.id },
        ],
    });
    console.log(`  ✅ Created categories and sub-categories\n`);
    console.log('📝 Creating dynamic forms...');
    const linuxSubCat = await prisma.category.findFirst({
        where: { name: 'Linux', companyId: techCorp.id },
    });
    const serverForm = await prisma.dynamicForm.create({
        data: {
            name: 'Serveur Linux',
            description: 'Formulaire pour enregistrer les informations d\'un serveur Linux',
            categoryId: linuxSubCat?.id || catServeurs.id,
            companyId: techCorp.id,
            version: 1,
            fields: {
                create: [
                    { label: 'Nom du serveur', type: client_1.FieldType.TEXT, required: true, order: 0, placeholder: 'ex: srv-prod-01', validations: { minLength: 2, maxLength: 100 } },
                    { label: 'Adresse IP', type: client_1.FieldType.TEXT, required: true, order: 1, placeholder: 'ex: 192.168.1.100', validations: { pattern: '^(?:[0-9]{1,3}\\.){3}[0-9]{1,3}$', patternMessage: 'Adresse IP invalide' } },
                    { label: 'Nom d\'utilisateur', type: client_1.FieldType.TEXT, required: true, order: 2, placeholder: 'ex: root' },
                    { label: 'Mot de passe', type: client_1.FieldType.PASSWORD, required: true, order: 3, placeholder: '••••••••' },
                    { label: 'Clé SSH', type: client_1.FieldType.TEXTAREA, required: false, order: 4, placeholder: 'Collez votre clé SSH publique ici' },
                    { label: 'Port SSH', type: client_1.FieldType.NUMBER, required: false, order: 5, placeholder: '22', defaultValue: 22, validations: { min: 1, max: 65535 } },
                    { label: 'Système d\'exploitation', type: client_1.FieldType.SELECT, required: true, order: 6, options: [
                            { label: 'Ubuntu 22.04', value: 'ubuntu-22.04' },
                            { label: 'Ubuntu 24.04', value: 'ubuntu-24.04' },
                            { label: 'Debian 12', value: 'debian-12' },
                            { label: 'CentOS 9', value: 'centos-9' },
                            { label: 'Rocky Linux 9', value: 'rocky-9' },
                            { label: 'Alpine Linux', value: 'alpine' },
                        ] },
                    { label: 'RAM (Go)', type: client_1.FieldType.NUMBER, required: false, order: 7, placeholder: 'ex: 16', validations: { min: 0.5, max: 2048 } },
                    { label: 'CPU (vCores)', type: client_1.FieldType.NUMBER, required: false, order: 8, placeholder: 'ex: 4', validations: { min: 1, max: 256 } },
                    { label: 'Commentaires', type: client_1.FieldType.TEXTAREA, required: false, order: 9, placeholder: 'Notes additionnelles...' },
                ],
            },
        },
    });
    const banqueForm = await prisma.dynamicForm.create({
        data: {
            name: 'Compte Bancaire',
            description: 'Formulaire pour enregistrer les informations bancaires',
            categoryId: catBanques.id,
            companyId: techCorp.id,
            version: 1,
            fields: {
                create: [
                    { label: 'Nom de la banque', type: client_1.FieldType.TEXT, required: true, order: 0, placeholder: 'ex: BNP Paribas' },
                    { label: 'IBAN', type: client_1.FieldType.TEXT, required: true, order: 1, placeholder: 'ex: FR76 XXXX XXXX XXXX', validations: { minLength: 15, maxLength: 34 } },
                    { label: 'RIB', type: client_1.FieldType.TEXT, required: false, order: 2, placeholder: 'Relevé d\'identité bancaire' },
                    { label: 'Numéro de compte', type: client_1.FieldType.TEXT, required: false, order: 3 },
                    { label: 'Code PIN', type: client_1.FieldType.PASSWORD, required: false, order: 4 },
                    { label: 'Code SWIFT/BIC', type: client_1.FieldType.TEXT, required: false, order: 5, placeholder: 'ex: BNPAFRPP' },
                    { label: 'Adresse de l\'agence', type: client_1.FieldType.TEXTAREA, required: false, order: 6 },
                    { label: 'Téléphone', type: client_1.FieldType.TEXT, required: false, order: 7, placeholder: 'ex: +33 1 XX XX XX XX' },
                ],
            },
        },
    });
    const smtpForm = await prisma.dynamicForm.create({
        data: {
            name: 'Configuration SMTP',
            description: 'Formulaire pour enregistrer les configurations SMTP / envoi d\'emails',
            categoryId: catEmails.id,
            companyId: techCorp.id,
            version: 1,
            fields: {
                create: [
                    { label: 'Hôte SMTP', type: client_1.FieldType.TEXT, required: true, order: 0, placeholder: 'ex: smtp.gmail.com' },
                    { label: 'Port', type: client_1.FieldType.NUMBER, required: true, order: 1, placeholder: 'ex: 587', validations: { min: 1, max: 65535 } },
                    { label: 'Nom d\'utilisateur', type: client_1.FieldType.EMAIL, required: true, order: 2, placeholder: 'ex: user@domain.com' },
                    { label: 'Mot de passe', type: client_1.FieldType.PASSWORD, required: true, order: 3 },
                    { label: 'Chiffrement', type: client_1.FieldType.SELECT, required: true, order: 4, options: [
                            { label: 'TLS', value: 'tls' },
                            { label: 'SSL', value: 'ssl' },
                            { label: 'Aucun', value: 'none' },
                        ] },
                    { label: 'Adresse email', type: client_1.FieldType.EMAIL, required: true, order: 5, placeholder: 'ex: noreply@domain.com' },
                    { label: 'Fournisseur', type: client_1.FieldType.SELECT, required: false, order: 6, options: [
                            { label: 'Gmail', value: 'gmail' },
                            { label: 'Outlook', value: 'outlook' },
                            { label: 'SendGrid', value: 'sendgrid' },
                            { label: 'Mailgun', value: 'mailgun' },
                            { label: 'Amazon SES', value: 'ses' },
                            { label: 'Autre', value: 'other' },
                        ] },
                ],
            },
        },
    });
    console.log(`  ✅ Created 3 dynamic forms with fields\n`);
    console.log('🏷️  Creating tags...');
    const tags = await Promise.all([
        prisma.tag.create({ data: { name: 'Production', color: '#ef4444', companyId: techCorp.id } }),
        prisma.tag.create({ data: { name: 'Test', color: '#f59e0b', companyId: techCorp.id } }),
        prisma.tag.create({ data: { name: 'Personnel', color: '#3b82f6', companyId: techCorp.id } }),
        prisma.tag.create({ data: { name: 'Client', color: '#10b981', companyId: techCorp.id } }),
        prisma.tag.create({ data: { name: 'Urgent', color: '#dc2626', companyId: techCorp.id } }),
        prisma.tag.create({ data: { name: 'Cloud', color: '#6366f1', companyId: techCorp.id } }),
    ]);
    console.log(`  ✅ Created ${tags.length} tags\n`);
    console.log('📂 Creating folders...');
    const folderInfra = await prisma.folder.create({
        data: { name: 'Infrastructure', companyId: techCorp.id },
    });
    const folderDev = await prisma.folder.create({
        data: { name: 'Développement', companyId: techCorp.id },
    });
    await prisma.folder.createMany({
        data: [
            { name: 'Finance', companyId: techCorp.id },
            { name: 'Marketing', companyId: techCorp.id },
            { name: 'Personnel', companyId: techCorp.id },
            { name: 'RH', companyId: techCorp.id },
            { name: 'Administration', companyId: techCorp.id },
            { name: 'Production', companyId: techCorp.id, parentId: folderInfra.id },
            { name: 'Staging', companyId: techCorp.id, parentId: folderInfra.id },
            { name: 'Frontend', companyId: techCorp.id, parentId: folderDev.id },
            { name: 'Backend', companyId: techCorp.id, parentId: folderDev.id },
        ],
    });
    console.log(`  ✅ Created folders\n`);
    console.log('📄 Creating sample records...');
    const prodFolder = await prisma.folder.findFirst({
        where: { name: 'Production', companyId: techCorp.id },
    });
    const record1 = await prisma.recordEntry.create({
        data: {
            title: 'srv-prod-01 — Serveur Web Principal',
            formId: serverForm.id,
            companyId: techCorp.id,
            userId: tcAdmin.id,
            folderId: prodFolder?.id,
            values: {
                'Nom du serveur': 'srv-prod-01',
                'Adresse IP': '192.168.1.100',
                'Nom d\'utilisateur': 'admin',
                'Mot de passe': '***ENCRYPTED***',
                'Clé SSH': 'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABgQC...',
                'Port SSH': 22,
                'Système d\'exploitation': 'ubuntu-24.04',
                'RAM (Go)': 32,
                'CPU (vCores)': 8,
                'Commentaires': 'Serveur web principal — Nginx + Node.js',
            },
        },
    });
    const record2 = await prisma.recordEntry.create({
        data: {
            title: 'BNP Paribas — Compte Entreprise',
            formId: banqueForm.id,
            companyId: techCorp.id,
            userId: tcAdmin.id,
            values: {
                'Nom de la banque': 'BNP Paribas',
                'IBAN': 'FR76 3000 4000 0100 0000 0000 042',
                'RIB': '30004 00001 00000000042 69',
                'Numéro de compte': '00000000042',
                'Code PIN': '***ENCRYPTED***',
                'Code SWIFT/BIC': 'BNPAFRPP',
                'Adresse de l\'agence': '16 Boulevard des Italiens, 75009 Paris',
                'Téléphone': '+33 1 40 14 45 46',
            },
        },
    });
    const record3 = await prisma.recordEntry.create({
        data: {
            title: 'SMTP Gmail — Notifications',
            formId: smtpForm.id,
            companyId: techCorp.id,
            userId: tcAdmin.id,
            values: {
                'Hôte SMTP': 'smtp.gmail.com',
                'Port': 587,
                'Nom d\'utilisateur': 'notifications@techcorp.com',
                'Mot de passe': '***ENCRYPTED***',
                'Chiffrement': 'tls',
                'Adresse email': 'notifications@techcorp.com',
                'Fournisseur': 'gmail',
            },
        },
    });
    await prisma.recordTag.createMany({
        data: [
            { recordId: record1.id, tagId: tags[0].id },
            { recordId: record1.id, tagId: tags[5].id },
            { recordId: record2.id, tagId: tags[3].id },
            { recordId: record3.id, tagId: tags[0].id },
        ],
    });
    console.log(`  ✅ Created 3 sample records with tags\n`);
    console.log('📋 Creating sample audit log entries...');
    await prisma.auditLog.createMany({
        data: [
            {
                action: client_1.AuditAction.LOGIN,
                entity: client_1.EntityType.USER,
                entityId: tcAdmin.id,
                userId: tcAdmin.id,
                companyId: techCorp.id,
                result: client_1.AuditResult.SUCCESS,
                ip: '192.168.1.1',
                userAgent: 'Mozilla/5.0 (X11; Linux x86_64)',
            },
            {
                action: client_1.AuditAction.CREATE,
                entity: client_1.EntityType.RECORD_ENTRY,
                entityId: record1.id,
                userId: tcAdmin.id,
                companyId: techCorp.id,
                newValue: { title: record1.title },
                result: client_1.AuditResult.SUCCESS,
            },
        ],
    });
    console.log(`  ✅ Created audit log entries\n`);
    console.log('🎉 Seed completed successfully!');
    console.log('\n📌 Demo credentials:');
    console.log('   Super Admin:  superadmin@axiavault.com / SuperAdmin@123');
    console.log('   TechCorp Admin:  alice@techcorp.com / Password@123');
    console.log('   FinanceGroup Admin:  francois@financegroup.com / Password@123');
    console.log('   StartupIO Admin:  isabelle@startupio.com / Password@123');
}
main()
    .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map