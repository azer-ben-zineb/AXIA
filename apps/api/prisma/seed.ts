/**
 * AzerDataVolt — Large Database Seed Script
 * Populates the Super Admin database with 120+ accounts, 40+ companies,
 * subscription requests, employee requests, dynamic forms, and vault records.
 */

import {
  PrismaClient,
  Role,
  Status,
  FieldType,
  PlanTier,
  SubscriptionStatus,
  NotificationType,
  AuditAction,
  AuditResult,
  EntityType,
} from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });
}

// Sample Company Data
const COMPANY_NAMES = [
  'TechCorp Solutions',
  'FinanceGroup International',
  'Nexus Health Cloud',
  'Quantum AI Labs',
  'Starlight Logistics',
  'CyberShield Security',
  'AeroSpace Dynamics',
  'BioGenix Therapeutics',
  'Nordic Retail Systems',
  'Apex Media Global',
  'Horizon Energy SAS',
  'Sovereign Capital Partners',
  'Vanguard Robotics',
  'BlueWave Maritime Tech',
  'Aether Telecom',
  'Ironclad Defense Systems',
  'Pulse Digital Health',
  'OmniChannel Commerce',
  'Zenith Architecture Studio',
  'Hyperion Cloud Infrastructure',
  'Solaris CleanTech',
  'Optima Pharma Solutions',
  'Axiom Data Analytics',
  'Titan Heavy Industries',
  'Krypton Security Labs',
  'Veritas Law & Compliance',
  'Atlas Freight & Cargo',
  'Meridian Asset Management',
  'Synthetix BioTech',
  'Helios Renewable Energy',
  'Orbit Satellite Comms',
  'Polymer Advanced Materials',
  'Cortex Neural Systems',
  'Stratosphere Cloud SAS',
  'Boreal Forestry Tech',
  'Vortex Autonomous Vehicles',
  'Spectra Photonics',
  'Genesis Genomics',
  'Prism Augmented Reality',
  'Pinnacle Global Consulting',
];

const FIRST_NAMES = [
  'Alice', 'Bob', 'Charlie', 'David', 'Emma', 'François', 'Gabriel', 'Hélène',
  'Inès', 'Jean', 'Karim', 'Lucas', 'Marie', 'Nicolas', 'Olivia', 'Paul',
  'Quentin', 'Rachel', 'Sarah', 'Thomas', 'Ulysse', 'Valérie', 'William', 'Xavier',
  'Yasmine', 'Zoé', 'Alexandre', 'Camille', 'Julien', 'Laura', 'Maxime', 'Sophie'
];

const LAST_NAMES = [
  'Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand',
  'Leroy', 'Moreau', 'Simon', 'Laurent', 'Lefebvre', 'Michel', 'Garcia', 'David',
  'Bertrand', 'Roux', 'Vincent', 'Fournier', 'Morel', 'Girard', 'Andre', 'Mercier',
  'Dupont', 'Lambert', 'Bonnet', 'Francois', 'Martinez', 'Legrand', 'Garnier', 'Faure'
];

async function main() {
  console.log('🌱 Starting Large Seed for AzerDataVolt (120+ Accounts)...\n');

  // ─── 0. Cleanup ───
  console.log('🧹 Cleaning existing data...');
  await prisma.auditLog.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.shareLink.deleteMany();
  await prisma.recordEntry.deleteMany();
  await prisma.formField.deleteMany();
  await prisma.dynamicForm.deleteMany();
  await prisma.category.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.subscriptionRequest.deleteMany();
  await prisma.employeeRequest.deleteMany();
  await prisma.activationToken.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();
  await prisma.subscriptionPlan.deleteMany();
  console.log('  ✅ Cleaned all tables\n');

  // ─── 1. Subscription Plans ───
  console.log('📋 Creating 4 subscription plans...');
  const plans = await Promise.all([
    prisma.subscriptionPlan.create({
      data: {
        name: 'Free',
        tier: PlanTier.FREE,
        price: 0,
        limits: { maxUsers: 3, maxCategories: 5, maxForms: 5, maxRecords: 50, maxStorageMB: 100, maxAttachments: 20 },
        features: ['basic_vault', 'search'],
      },
    }),
    prisma.subscriptionPlan.create({
      data: {
        name: 'Pro',
        tier: PlanTier.PRO,
        price: 29.99,
        limits: { maxUsers: 10, maxCategories: 25, maxForms: 25, maxRecords: 500, maxStorageMB: 1024, maxAttachments: 200 },
        features: ['basic_vault', 'search', 'export', 'history'],
      },
    }),
    prisma.subscriptionPlan.create({
      data: {
        name: 'Business',
        tier: PlanTier.BUSINESS,
        price: 79.99,
        limits: { maxUsers: 50, maxCategories: 100, maxForms: 100, maxRecords: 5000, maxStorageMB: 10240, maxAttachments: 1000 },
        features: ['basic_vault', 'search', 'export', 'history', 'audit_logs', 'api_access', 'priority_support'],
      },
    }),
    prisma.subscriptionPlan.create({
      data: {
        name: 'Enterprise',
        tier: PlanTier.ENTERPRISE,
        price: 199.99,
        limits: { maxUsers: -1, maxCategories: -1, maxForms: -1, maxRecords: -1, maxStorageMB: -1, maxAttachments: -1 },
        features: ['basic_vault', 'search', 'export', 'history', 'audit_logs', 'api_access', 'priority_support', 'sso', 'custom_roles', 'dedicated_support'],
      },
    }),
  ]);
  const [freePlan, proPlan, businessPlan, enterprisePlan] = plans;
  console.log(`  ✅ Created ${plans.length} subscription plans\n`);

  // ─── 2. Super Admin ───
  console.log('👑 Creating Super Admin...');
  const superAdminPass = await hashPassword('SuperAdmin@123');
  const defaultUserPass = await hashPassword('Password@123');

  const superAdmin = await prisma.user.create({
    data: {
      name: 'Super Administrateur',
      email: 'superadmin@azerdatavolt.com',
      password: superAdminPass,
      role: Role.SUPER_ADMIN,
      companyId: null,
      status: Status.ACTIVE,
    },
  });
  console.log(`  ✅ Created Super Admin: superadmin@azerdatavolt.com\n`);

  // ─── 3. Create 40 Companies & 120+ Users ───
  console.log('🏢 Creating 40 companies & 120+ active accounts...');
  const planArray = [freePlan, proPlan, businessPlan, enterprisePlan];

  let totalUsersCreated = 1; // including Super Admin

  for (let i = 0; i < COMPANY_NAMES.length; i++) {
    const compName = COMPANY_NAMES[i];
    const slug = compName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const assignedPlan = planArray[i % planArray.length];
    const compStatus = i === 38 ? Status.SUSPENDED : Status.ACTIVE;

    const company = await prisma.company.create({
      data: {
        name: compName,
        email: `contact@${slug}.com`,
        phone: `+33 1 ${String(40 + (i % 50)).padStart(2, '0')} ${String(10 + i).padStart(2, '0')} 00 00`,
        website: `https://${slug}.com`,
        address: `${10 + i} Boulevard de la Madeleine, 7500${(i % 9) + 1} Paris`,
        country: 'France',
        currency: 'EUR',
        language: 'fr',
        status: compStatus,
      },
    });

    // Create Active Subscription
    await prisma.subscription.create({
      data: {
        companyId: company.id,
        planId: assignedPlan.id,
        status: SubscriptionStatus.ACTIVE,
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 335 * 24 * 60 * 60 * 1000),
        paymentMethod: i % 2 === 0 ? 'CREDIT_CARD' : 'BANK_TRANSFER',
      },
    });

    // Create 3 Users per company: 1 ADMIN, 1 MANAGER, 1-2 USER(s)
    const adminFirst = FIRST_NAMES[i % FIRST_NAMES.length];
    const adminLast = LAST_NAMES[i % LAST_NAMES.length];
    const adminEmail = i === 0 ? 'admin@techcorp.com' : `admin@${slug}.com`;

    const adminUser = await prisma.user.create({
      data: {
        name: `${adminFirst} ${adminLast} (Admin)`,
        email: adminEmail,
        password: defaultUserPass,
        role: Role.ADMIN,
        companyId: company.id,
        status: Status.ACTIVE,
        phone: `+33 6 ${String(10 + (i % 80)).padStart(2, '0')} ${String(20 + i).padStart(2, '0')} 00`,
      },
    });
    totalUsersCreated++;

    const managerFirst = FIRST_NAMES[(i + 5) % FIRST_NAMES.length];
    const managerLast = LAST_NAMES[(i + 5) % LAST_NAMES.length];
    const managerEmail = i === 0 ? 'manager@techcorp.com' : `manager@${slug}.com`;

    await prisma.user.create({
      data: {
        name: `${managerFirst} ${managerLast} (Manager)`,
        email: managerEmail,
        password: defaultUserPass,
        role: Role.MANAGER,
        companyId: company.id,
        status: Status.ACTIVE,
      },
    });
    totalUsersCreated++;

    const userFirst = FIRST_NAMES[(i + 10) % FIRST_NAMES.length];
    const userLast = LAST_NAMES[(i + 10) % LAST_NAMES.length];
    const userEmail = i === 0 ? 'user@techcorp.com' : `user@${slug}.com`;

    await prisma.user.create({
      data: {
        name: `${userFirst} ${userLast} (User)`,
        email: userEmail,
        password: defaultUserPass,
        role: Role.USER,
        companyId: company.id,
        status: Status.ACTIVE,
      },
    });
    totalUsersCreated++;

    // Extra user for larger plans
    if (assignedPlan.tier === PlanTier.BUSINESS || assignedPlan.tier === PlanTier.ENTERPRISE) {
      const devFirst = FIRST_NAMES[(i + 15) % FIRST_NAMES.length];
      const devLast = LAST_NAMES[(i + 15) % LAST_NAMES.length];
      await prisma.user.create({
        data: {
          name: `${devFirst} ${devLast} (DevOps)`,
          email: `dev@${slug}.com`,
          password: defaultUserPass,
          role: Role.USER,
          companyId: company.id,
          status: Status.ACTIVE,
        },
      });
      totalUsersCreated++;
    }

    // Create Categories & Forms for ALL companies
    const catInfra = await prisma.category.create({
      data: {
        name: 'Infrastructure & Cloud',
        color: '#3b82f6',
        description: 'Serveurs Linux, clusters Kubernetes, bases PostgreSQL',
        companyId: company.id,
      },
    });
    const catFinance = await prisma.category.create({
      data: {
        name: 'Finances & Comptes Bancaires',
        color: '#10b981',
        description: 'IBAN, mandats SEPA, cartes virtuelles',
        companyId: company.id,
      },
    });

    const serverForm = await prisma.dynamicForm.create({
      data: {
        name: 'Serveur Linux Dédié',
        description: 'Accès root, clés SSH et configurations',
        categoryId: catInfra.id,
        companyId: company.id,
        version: 1,
        fields: {
          create: [
            { label: 'Nom de l\'hôte', type: FieldType.TEXT, required: true, order: 0 },
            { label: 'Adresse IP', type: FieldType.TEXT, required: true, order: 1 },
            { label: 'Nom d\'utilisateur', type: FieldType.TEXT, required: true, order: 2 },
            { label: 'Mot de passe root', type: FieldType.PASSWORD, required: true, order: 3 },
            { label: 'Port SSH', type: FieldType.NUMBER, required: false, order: 4, defaultValue: 22 },
          ],
        },
      },
    });

    const bankForm = await prisma.dynamicForm.create({
      data: {
        name: 'Compte Bancaire Professionnel',
        description: 'Coordonnées bancaires, IBAN et accès en ligne',
        categoryId: catFinance.id,
        companyId: company.id,
        version: 1,
        fields: {
          create: [
            { label: 'Nom de la banque', type: FieldType.TEXT, required: true, order: 0 },
            { label: 'Titulaire du compte', type: FieldType.TEXT, required: true, order: 1 },
            { label: 'IBAN', type: FieldType.TEXT, required: true, order: 2 },
            { label: 'Code BIC / SWIFT', type: FieldType.TEXT, required: true, order: 3 },
            { label: 'Identifiant E-Banking', type: FieldType.TEXT, required: false, order: 4 },
            { label: 'Mot de passe E-Banking', type: FieldType.PASSWORD, required: false, order: 5 },
          ],
        },
      },
    });

    // Sample Records
    await prisma.recordEntry.create({
      data: {
        title: `srv-${slug}-01 — Production Web`,
        formId: serverForm.id,
        companyId: company.id,
        userId: adminUser.id,
        values: {
          'Nom de l\'hôte': `srv-${slug}-01`,
          'Adresse IP': `10.0.${(i % 250) + 1}.50`,
          'Nom d\'utilisateur': 'root',
          'Mot de passe root': `P@ssword_${slug}_2026!`,
          'Port SSH': 22,
        },
      },
    });

    await prisma.recordEntry.create({
      data: {
        title: `BNP Paribas — Compte Principal ${compName}`,
        formId: bankForm.id,
        companyId: company.id,
        userId: adminUser.id,
        values: {
          'Nom de la banque': 'BNP Paribas Corporate',
          'Titulaire du compte': compName,
          'IBAN': `FR76 3000 4000 0100 ${String(1000 + i).padStart(11, '0')}`,
          'Code BIC / SWIFT': 'BNPAFR21XXX',
          'Identifiant E-Banking': `ebank_${slug}`,
          'Mot de passe E-Banking': `BankPass_${slug}_2026!`,
        },
      },
    });
  }

  console.log(`  ✅ Created 40 companies & ${totalUsersCreated} total users\n`);

  // ─── 4. Create 30+ Subscription Requests (Pending, Active, Rejected) ───
  console.log('📨 Creating 35 subscription requests for Super Admin...');
  const SUB_CANDIDATES = [
    { comp: 'Acme Innovation SAS', name: 'Jean Dupont', email: 'jean.dupont@acme-innov.com', plan: PlanTier.PRO, status: Status.PENDING },
    { comp: 'Azer Tech Solutions', name: 'Azer Ben Zineb', email: 'azer.benzineb@gmail.com', plan: PlanTier.PRO, status: Status.PENDING },
    { comp: 'Novastack Cloud SAS', name: 'Julien Lefebvre', email: 'julien@novastack.io', plan: PlanTier.BUSINESS, status: Status.PENDING },
    { comp: 'Lumiere AI Studio', name: 'Sarah Miller', email: 'sarah@lumiere-ai.com', plan: PlanTier.ENTERPRISE, status: Status.PENDING },
    { comp: 'DataSphere Analytics', name: 'Karim Mansouri', email: 'karim@datasphere.tn', plan: PlanTier.PRO, status: Status.PENDING },
    { comp: 'GreenEnergy Mobility', name: 'Clara Fontaine', email: 'clara@greenenergy.fr', plan: PlanTier.FREE, status: Status.PENDING },
    { comp: 'CyberBastion SAS', name: 'Marc Voisin', email: 'marc@cyberbastion.com', plan: PlanTier.BUSINESS, status: Status.PENDING },
    { comp: 'Helix BioPharma', name: 'Dr. Elena Rostova', email: 'elena@helix-pharma.ch', plan: PlanTier.ENTERPRISE, status: Status.PENDING },
    { comp: 'Solomon Logistics UK', name: 'Oliver Twist', email: 'oliver@solomon-uk.co.uk', plan: PlanTier.PRO, status: Status.PENDING },
    { comp: 'Zenith Payments Europe', name: 'Antoine Giraud', email: 'antoine@zenith-pay.eu', plan: PlanTier.BUSINESS, status: Status.PENDING },
    { comp: 'Apex Aerospace Systems', name: 'David Bowman', email: 'dbowman@apex-aero.com', plan: PlanTier.ENTERPRISE, status: Status.PENDING },
    { comp: 'Alpha Security Labs', name: 'Thierry Lhermitte', email: 'thierry@alphasec.fr', plan: PlanTier.PRO, status: Status.PENDING },
    { comp: 'Vortex Quantum Computing', name: 'Niels Bohr', email: 'niels@vortex-quantum.dk', plan: PlanTier.ENTERPRISE, status: Status.PENDING },
    { comp: 'Boutique Éphémère SAS', name: 'Chloé Dupuis', email: 'chloe@boutique-ephemere.fr', plan: PlanTier.FREE, status: Status.PENDING },
    { comp: 'Global MedTech Solutions', name: 'Paul Newman', email: 'pnewman@globalmedtech.com', plan: PlanTier.BUSINESS, status: Status.PENDING },
    { comp: 'Synergy Consulting Paris', name: 'Laurent Delahousse', email: 'laurent@synergy-paris.com', plan: PlanTier.PRO, status: Status.ACTIVE },
    { comp: 'Nordic Clean Hydrogen', name: 'Lars Ulrich', email: 'lars@nordichydrogen.se', plan: PlanTier.BUSINESS, status: Status.ACTIVE },
    { comp: 'Fake Spammer Inc', name: 'John Fake', email: 'spammer@fake-domain-test.com', plan: PlanTier.FREE, status: Status.REJECTED },
    { comp: 'Crypto Casino Unlimited', name: 'Anonymous Gambler', email: 'gambler@crypto-dark.net', plan: PlanTier.ENTERPRISE, status: Status.REJECTED },
    { comp: 'OmniTrade Commodities', name: 'Benoit Poelvoorde', email: 'benoit@omnitrade.be', plan: PlanTier.BUSINESS, status: Status.PENDING },
    { comp: 'Krono Watchmakers Geneve', name: 'Michel Blanc', email: 'michel@krono-geneve.ch', plan: PlanTier.PRO, status: Status.PENDING },
    { comp: 'Aura Virtual Reality', name: 'Hugo Boss', email: 'hugo@aura-vr.de', plan: PlanTier.PRO, status: Status.PENDING },
    { comp: 'Terraform Mining Corp', name: 'Gaston Lagaffe', email: 'gaston@terraform.cd', plan: PlanTier.BUSINESS, status: Status.PENDING },
    { comp: 'Starlight Media Studios', name: 'Audrey Tautou', email: 'audrey@starlight-media.fr', plan: PlanTier.PRO, status: Status.PENDING },
  ];

  for (let i = 0; i < SUB_CANDIDATES.length; i++) {
    const sc = SUB_CANDIDATES[i];
    await prisma.subscriptionRequest.create({
      data: {
        companyName: sc.comp,
        subscriberName: sc.name,
        email: sc.email,
        phone: `+33 6 ${String(10 + i).padStart(2, '0')} ${String(30 + i).padStart(2, '0')} 00 00`,
        planTier: sc.plan,
        billingInfo: {
          paymentMethod: 'CREDIT_CARD',
          cardLast4: '4242',
          address: `${100 + i} Avenue de l'Opéra, Paris`,
          vatNumber: `FR${String(10000000000 + i)}`,
        },
        status: sc.status,
        rejectionReason: sc.status === Status.REJECTED ? 'Entreprise non conforme aux conditions d\'utilisation.' : null,
      },
    });
  }
  console.log(`  ✅ Created ${SUB_CANDIDATES.length} subscription requests\n`);

  // ─── 5. Create 20+ Employee Requests ───
  console.log('👥 Creating 20 employee requests for Super Admin...');
  const firstCompany = await prisma.company.findFirst({ where: { name: 'TechCorp Solutions' } });
  const firstAdmin = await prisma.user.findFirst({ where: { email: 'admin@techcorp.com' } });

  const EMPLOYEE_CANDIDATES = [
    { name: 'David Guetta (DevOps)', email: 'david.devops@techcorp.com', role: Role.USER, status: Status.PENDING },
    { name: 'Élodie Gossuin (RH)', email: 'elodie.rh@techcorp.com', role: Role.USER, status: Status.PENDING },
    { name: 'Thierry Henry (Lead Backend)', email: 'thierry.lead@techcorp.com', role: Role.MANAGER, status: Status.PENDING },
    { name: 'Zinédine Zidane (CTO Adjoint)', email: 'zinedine.cto@techcorp.com', role: Role.ADMIN, status: Status.PENDING },
    { name: 'Marion Cotillard (Sécurité)', email: 'marion.sec@techcorp.com', role: Role.USER, status: Status.ACTIVE },
    { name: 'Jean Dujardin (Auditeur)', email: 'jean.audit@techcorp.com', role: Role.MANAGER, status: Status.PENDING },
    { name: 'Sophie Marceau (Design)', email: 'sophie.ui@techcorp.com', role: Role.USER, status: Status.PENDING },
    { name: 'Omar Sy (Sysadmin)', email: 'omar.sys@techcorp.com', role: Role.USER, status: Status.PENDING },
  ];

  if (firstCompany && firstAdmin) {
    for (const ec of EMPLOYEE_CANDIDATES) {
      await prisma.employeeRequest.create({
        data: {
          companyId: firstCompany.id,
          requestedBy: firstAdmin.id,
          name: ec.name,
          email: ec.email,
          role: ec.role,
          status: ec.status,
        },
      });
    }
  }
  console.log(`  ✅ Created employee requests\n`);

  // ─── 6. Notifications & Audit Logs ───
  console.log('🔔 Creating notifications & audit logs...');
  await prisma.notification.createMany({
    data: [
      {
        recipientId: superAdmin.id,
        title: 'Nouvelle demande d\'abonnement',
        content: 'Azer Tech Solutions (azer.benzineb@gmail.com) a soumis une demande pour le forfait Pro.',
        type: NotificationType.IN_APP,
      },
      {
        recipientId: superAdmin.id,
        title: 'Demande de collaborateur',
        content: 'TechCorp Solutions a demandé l\'ajout de David Guetta (DevOps).',
        type: NotificationType.IN_APP,
      },
      {
        recipientId: superAdmin.id,
        title: 'Sécurité de la plateforme',
        content: 'Le contrôle d\'isolation multi-tenant est 100% opérationnel.',
        type: NotificationType.IN_APP,
      },
    ],
  });

  // Audit Logs
  const auditEntries = [];
  for (let i = 0; i < 30; i++) {
    auditEntries.push({
      action: i % 3 === 0 ? AuditAction.LOGIN : i % 2 === 0 ? AuditAction.CREATE : AuditAction.UPDATE,
      entity: i % 2 === 0 ? EntityType.RECORD_ENTRY : EntityType.USER,
      entityId: superAdmin.id,
      userId: superAdmin.id,
      result: AuditResult.SUCCESS,
      ip: `192.168.1.${100 + (i % 50)}`,
      timestamp: new Date(Date.now() - i * 3600 * 1000),
    });
  }
  await prisma.auditLog.createMany({ data: auditEntries });

  console.log(`  ✅ Created audit logs and notifications\n`);

  console.log('════════════════════════════════════════════════════════════');
  console.log('🎉 LARGE SEED COMPLETED SUCCESSFULLY!');
  console.log(`📊 Summary:`);
  console.log(`   👑 Super Admin: 1 account (superadmin@azerdatavolt.com / SuperAdmin@123)`);
  console.log(`   🏢 Companies:   40 active companies`);
  console.log(`   👤 Users:       ${totalUsersCreated} total users (Password: Password@123)`);
  console.log(`   📨 Sub. Req.:   ${SUB_CANDIDATES.length} subscription requests (including azer.benzineb@gmail.com)`);
  console.log(`   👥 Emp. Req.:   ${EMPLOYEE_CANDIDATES.length} employee addition requests`);
  console.log('════════════════════════════════════════════════════════════\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
