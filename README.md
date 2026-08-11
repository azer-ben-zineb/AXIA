# 🛡️ AXIAVault — Plateforme SaaS de Gestion Sécurisée des Informations Sensibles

> **AXIAVault** est une solution SaaS multi-tenant de coffre-fort numérique universel développée avec une architecture **Clean Architecture**, **NestJS v11**, **Next.js 14 App Router**, **Prisma ORM (PostgreSQL 16)**, **Redis 7** et un design system sur-mesure inspiré d'**Airbnb**.

---

## 🌟 Fonctionnalités Clés

- 🔐 **Authentification Ultra-Sécurisée & Session JWT**: Hachage **Argon2id**, JWT rotation 15 min / 7 jours, cookies httpOnly et liste noire de jetons dans Redis.
- 🏢 **Multi-Tenancy & Isolation Hermétique**: Isolation stricte par `companyId` au niveau base de données et intercepteur de requêtes.
- 📝 **Moteur de Formulaires Dynamiques**: Création de modèles sur-mesure (Serveurs Linux, Banques, SMTP, Clés API) avec validation dynamique **Zod** générée à la volée.
- 🔑 **Coffre-fort Numérique Interactif**: Recherche intelligente, filtres par catégories et tags, démasquage et copie 1-click des mots de passe.
- 🎨 **Design System Airbnb**: Thème blanc épuré (`#ffffff`), couleur primaire signature (`#ff385c`), composants en pilules et animations fluides.
- 📊 **Tableau de Bord & Agrégations**: Statistiques en temps réel et suivi de l'abonnement d'entreprise.
- 💳 **Gestion des Abonnements SaaS**: Forfaits Free, Pro, Business, Enterprise avec simulation de paiement et facturation.
- 📜 **Journal de Sécurité & Audit**: Historique complet des accès et modifications avec adresse IP et horodatage.
- 👑 **Panneau Super Admin**: Administration globale cross-tenant, suspension/activation d'entreprises et surpassement de forfaits.

---

## 🏗️ Architecture du Projet

```text
axiavault/
├── apps/
│   ├── api/                  # Backend NestJS (Clean Architecture)
│   │   ├── prisma/           # Schéma Prisma 18+ entités & seed script
│   │   └── src/
│   │       ├── common/       # Intercepteurs (Tenant, Transform), Filtres, Gardes (JWT, Permission)
│   │       ├── prisma/       # PrismaService global avec hooks de nettoyage
│   │       ├── redis/        # RedisService (Cache, Blacklist, OTP)
│   │       └── modules/      # 14 Modules (Auth, Users, Companies, Categories, DynamicForms, Records, Tags, Folders, Dashboard, Subscriptions, History, Notifications, Admin)
│   └── web/                  # Frontend Next.js 14 App Router
│       └── src/
│           ├── app/          # Routes App Router (/login, /register, /dashboard/...)
│           ├── components/   # UI Airbnb (RecordCard, VaultSearchBar, CategoryFilterChips, Navbar, Sidebar)
│           ├── context/      # AuthContext avec état utilisateur global
│           └── lib/          # Client API Axios avec intercepteur de rafraîchissement JWT
├── packages/
│   └── shared/               # Package partagé TS (Types, Enums, Schémas Zod, Constantes)
└── docs/                     # Documentation complète (INSTALLATION, API, MANUEL, PRESENTATION, ARCHITECTURE)
```

---

## ⚡ Démarrage Rapide (Quick Start)

### 1. Cloner et Lancer les Services Docker

```bash
# 1. Démarrer PostgreSQL 16 (port 5433) et Redis 7 (port 6380)
docker-compose up -d

# 2. Synchroniser la base de données et injecter le Seed démo
cd apps/api
npx prisma db push
npx ts-node prisma/seed.ts
```

### 2. Démarrer le Backend (NestJS)

```bash
cd apps/api
npm run start:dev
```
- API REST: `http://localhost:3001/api`
- Swagger Documentation: `http://localhost:3001/api/docs`

### 3. Démarrer le Frontend (Next.js)

```bash
cd apps/web
npm run dev
```
- Application Web: `http://localhost:3000`

---

## 🔑 Identifiants Démo (1-Click Login sur `/login`)

| Rôle | Email | Mot de passe | Description |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@axiavault.com` | `SuperAdmin@123` | Supervision globale multi-tenant |
| **Admin TechCorp** | `alice@techcorp.com` | `Password@123` | Entreprise Business (Serveurs, Banques, SMTP) |
| **Admin FinanceGroup** | `francois@financegroup.com` | `Password@123` | Entreprise Pro (Banques, Comptabilité) |
| **Admin StartupIO** | `isabelle@startupio.com` | `Password@123` | Entreprise Free |

---

## 📚 Documentation Détaillée

- 📖 [Guide d'Installation](docs/INSTALLATION.md)
- 🔌 [Spécification de l'API (OpenAPI / Swagger)](docs/API.md)
- 👤 [Manuel d'Utilisation](docs/MANUEL_UTILISATEUR.md)
- 🎓 [Document de Présentation Soutenance](docs/PRESENTATION.md)
- 🔮 [Feuille de Route & Architecture Future](docs/ARCHITECTURE_FUTURE.md)
