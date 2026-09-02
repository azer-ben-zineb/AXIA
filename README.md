# 🛡️ AzerDataVolt — Enterprise Multi-Tenant Digital Vault & Credential Management SaaS

<div align="center">

[![NestJS](https://img.shields.io/badge/NestJS-v11.x-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-v16.x%20(App%20Router)-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Redis](https://img.shields.io/badge/Redis-7%20Cache-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Security](https://img.shields.io/badge/Security-Argon2id%20%7C%20JWT%20Rotation-10B981?style=for-the-badge&logo=shield&logoColor=white)](#-sécurité--cryptographie)
[![Design](https://img.shields.io/badge/UI%2FUX-Airbnb%20Design%20System-FF385C?style=for-the-badge&logo=airbnb&logoColor=white)](#-design-system-airbnb-signature)

<p align="center">
  <strong>Plateforme SaaS B2B de coffre-fort numérique universel, multi-tenant et hautement sécurisé pour la centralisation, le chiffrement et la gouvernance des secrets d'entreprise.</strong>
</p>

[Fonctionnalités](#-fonctionnalités-phares) • [Architecture](#-architecture-du-système) • [Démarrage Rapide](#-démarrage-rapide) • [Comptes Démo](#-comptes-de-démonstration) • [API & Swagger](#-points-daccès-api-rest) • [Documentation](#-documentation-détaillée)

---

</div>

## 📌 Présentation du Projet

**AzerDataVolt** résout le problème critique de la dispersion et de la vulnérabilité des identifiants et données sensibles au sein des organisations. Conçue selon les principes de la **Clean Architecture** et du **Domain-Driven Design (DDD)**, la plateforme garantit une isolation hermétique des données entre entreprises clientes tout en offrant une expérience utilisateur fluide et moderne inspirée du design system **Airbnb**.

---

## 🌟 Fonctionnalités Phares

### 🏢 Multi-Tenancy & Isolation Hermétique
- **Cloisonnement Strict** : Séparation totale des données au niveau base de données avec validation automatique par `TenantInterceptor`.
- **Gouvernance Super Admin** : Supervision globale cross-tenant, activation/suspension instantanée d'entreprises, et surpassement des forfaits d'abonnement.

### 🔐 Coffre-Fort Numérique Interactif & Secrets
- **Gestion de Tous Types de Données** : Serveurs SSH, clés API, coordonnées bancaires, licences logicielles, identifiants de bases de données, etc.
- **Sécurité Visuelle** : Démasquage sécurisé à la demande, copie en 1-clic dans le presse-papier avec nettoyage automatique, et historique des versions.
- **Organisation & Recherche** : Catégorisation hiérarchique, tags personnalisés, recherche en temps réel et tri multi-colonnes (A-Z / Z-A).

### 📝 Moteur de Formulaires Dynamiques
- **Générateur No-Code** : Création visuelle de modèles de formulaires sur-mesure pour chaque catégorie de secret.
- **Validation Runtime** : Validation de schémas dynamiques générée à la volée avec typage strict.

### 👥 Flux d'Onboarding & Invitations Sécurisées
- **Demandes d'Abonnement B2B** : Portail public d'inscription entreprise avec examen, approbation/rejet en 1-clic par le Super Admin et génération d'un lien d'activation unique valide 1 heure.
- **Demandes d'Utilisateurs Collaborateurs** : Les administrateurs d'entreprise soumettent des invitations validées par le Super Admin selon les quotas d'abonnement.

### 🛡️ Sécurité de Niveau Bancaire & Audit
- **Hachage Moderne** : Mots de passe sécurisés avec l'algorithme **Argon2id**.
- **Double JWT avec Rotation** : Access Token (15 min) + Refresh Token (7 jours) avec liste noire temps réel dans **Redis**.
- **Protection Anti-CSRF & Throttling** : Validation stricte des en-têtes/cookies CSRF et limite de requêtes (Rate Limiting).
- **Journal d'Audit Global** : Traçabilité exhaustive de toutes les actions (qui, quand, quelle ressource, statut, adresse IP, User-Agent).

---

## 🏗️ Architecture du Système

### 📐 Vue Globale Monorepo

```mermaid
graph TD
    Client["🌐 Client Web (Next.js 16 App Router)"]
    API["⚡ Backend API (NestJS v11 Clean Architecture)"]
    Postgres[("🐘 PostgreSQL 16 (Prisma ORM)")]
    Redis[("🔴 Redis 7 (Cache, Sessions, Blacklist)")]

    Client -->|HTTP/REST + JWT| API
    API -->|ORM Queries| Postgres
    API -->|Fast Lookup / Revocation| Redis

    subgraph "Couches Backend NestJS"
        P[Presentation: Controllers, DTOs, Guards]
        A[Application: Use-Cases, Services]
        D[Domain: Entities, Rules, Interfaces]
        I[Infrastructure: Prisma, Redis, Mailer]
        P --> A --> D
        I -.-> D
    end
```

### 📂 Arborescence du Code Source

```text
azerdatavolt/
├── apps/
│   ├── api/                          # Backend NestJS (Clean Architecture)
│   │   ├── prisma/                   # Schéma Prisma 18+ entités & scripts de seed
│   │   └── src/
│   │       ├── common/               # Gardes (JWT, Permission, CSRF, PlanLimit), Intercepteurs, Filtres
│   │       ├── prisma/               # PrismaService global multi-tenant
│   │       ├── redis/                # RedisService (Cache, Blacklist, OTP, Sessions)
│   │       └── modules/              # 14 Modules Fonctionnels:
│   │           ├── admin/            # Dashboard Super Admin, Audit, Entreprises
│   │           ├── auth/             # Authentification Argon2id, JWT, MFA
│   │           ├── categories/       # Catégories de coffre-fort
│   │           ├── companies/        # Gestion des entreprises clientes
│   │           ├── dashboard/        # KPIs et agrégations temps réel
│   │           ├── dynamic-forms/    # Moteur de formulaires dynamiques
│   │           ├── employee-requests/# Flux d'approbation des collaborateurs
│   │           ├── history/          # Historique des modifications
│   │           ├── notifications/    # Alertes et notifications in-app
│   │           ├── records/          # Coffre-fort numérique & secrets
│   │           ├── subscription-requests/ # Demandes de souscription B2B
│   │           ├── subscriptions/    # Forfaits SaaS (Free, Pro, Business, Enterprise)
│   │           └── users/            # Gestion des utilisateurs & RBAC
│   └── web/                          # Frontend Next.js 16 App Router
│       └── src/
│           ├── app/                  # Pages App Router (/dashboard, /admin, /login, /activate, /subscribe)
│           ├── components/           # Composants UI Design System Airbnb
│           │   ├── ui/               # Pagination, Modales de confirmation, SearchBar, Chips
│           │   └── ...               # RecordCards, Tables triables, Menus contextuels
│           ├── context/              # AuthContext & Session Provider
│           └── lib/                  # Client Axios avec interceptor refresh automatique
├── packages/
│   └── shared/                       # Package TypeScript partagé (Types, Enums, Constantes, Permissions)
├── docs/                             # Documentation technique et manuels
└── docker-compose.yml                # Orchestration PostgreSQL 16 & Redis 7
```

---

## ⚡ Démarrage Rapide

### Prérequis
- **Node.js** >= 20.x
- **Docker** & **Docker Compose**
- **npm** >= 10.x

### 1. Cloner le Projet
```bash
git clone https://github.com/azer-ben-zineb/AXIA.git
cd AXIA
```

### 2. Configurer les Variables d'Environnement
```bash
cp .env.example .env
```

### 3. Démarrer les Services d'Infrastructure (Docker)
```bash
# Lance PostgreSQL 16 (port 5433) et Redis 7 (port 6380)
docker-compose up -d
```

### 4. Initialiser la Base de Données & Injecter le Seed Démo
```bash
cd apps/api
npm install
npx prisma db push
npx ts-node prisma/seed.ts
```

> **Le seed crée automatiquement** : 45 entreprises, 145 utilisateurs, 80+ fiches de coffre-fort, des formulaires dynamiques, des demandes d'abonnements et un journal d'audit complet.

### 5. Lancer l'API Backend (NestJS)
```bash
cd apps/api
npm run start:dev
```
- **API Endpoint** : `http://localhost:3001/api`
- **Documentation Swagger Interactive** : `http://localhost:3001/api/docs`

### 6. Lancer l'Application Web Frontend (Next.js)
```bash
cd apps/web
npm install
npm run dev
```
- **Application Web** : `http://localhost:3000`

---

## 🔑 Comptes de Démonstration

Pour tester l'ensemble des rôles et fonctionnalités sans configuration manuelle :

| Rôle | Email | Mot de Passe | Périmètre & Accès |
| :--- | :--- | :--- | :--- |
| 👑 **Super Admin** | `superadmin@azerdatavolt.com` | `SuperAdmin@123` | **Gouvernance Globale** : Gestion de toutes les entreprises, validation des souscriptions, audit complet |
| 🏢 **Admin Entreprise** | `admin@techcorp.com` | `Password@123` | **Gestion Entreprise** : Utilisateurs, formulaires, coffre-fort d'entreprise, abonnement |
| 👔 **Manager** | `manager@techcorp.com` | `Password@123` | **Supervision Équipe** : Gestion des catégories et des entrées de coffre-fort |
| 👤 **Collaborateur** | `user@techcorp.com` | `Password@123` | **Utilisateur Standard** : Consultation et ajout de secrets selon ses droits |

> 💡 *Consultez le fichier [`demo_accounts.txt`](demo_accounts.txt) pour la liste exhaustive des 140+ comptes répartis sur 45 entreprises.*

---

## 🔌 Points d'Accès API REST

| Domaine | Méthode | Route | Description | Autorisation |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/login` | Connexion, hachage Argon2id & émission JWT | Public |
| **Auth** | `POST` | `/api/auth/refresh` | Rotation de Refresh Token | Authentifié |
| **Auth** | `POST` | `/api/auth/logout` | Déconnexion & révocation Redis | Authentifié |
| **Super Admin**| `GET` | `/api/admin/stats` | Métriques globales de la plateforme | Super Admin |
| **Super Admin**| `GET` | `/api/admin/companies` | Liste paginée, filtrable et triable des entreprises | Super Admin |
| **Super Admin**| `GET` | `/api/admin/subscriptions` | Suivi global des abonnements SaaS | Super Admin |
| **Super Admin**| `GET` | `/api/admin/audit` | Traçabilité & journal d'audit cross-tenant | Super Admin |
| **Souscriptions**| `POST` | `/api/subscription-requests` | Soumission d'une demande d'inscription B2B | Public |
| **Souscriptions**| `POST` | `/api/subscription-requests/:id/approve` | Approbation Super Admin & génération lien 1h | Super Admin |
| **Souscriptions**| `POST` | `/api/subscription-requests/:id/reject` | Rejet Super Admin | Super Admin |
| **Employés** | `POST` | `/api/employee-requests` | Demande d'ajout collaborateur | Admin Entreprise |
| **Employés** | `POST` | `/api/employee-requests/:id/approve` | Approbation Super Admin & lien activation 1h | Super Admin |
| **Coffre-fort**| `GET` | `/api/records` | Consultation des secrets du tenant | Utilisateur/Admin |
| **Coffre-fort**| `POST` | `/api/records` | Ajout d'une nouvelle fiche sécurisée | Utilisateur/Admin |
| **Formulaires**| `GET` | `/api/forms` | Modèles de formulaires dynamiques | Authentifié |

---

## 🎨 Design System Airbnb Signature

L'interface utilisateur a été conçue pour offrir clarté, élégance et réactivité maximale :
- **Couleurs Primaires** : Fond blanc pur (`#ffffff`), gris de surface (`#f7f7f7`), bordures subtiles (`#ebebeb`), texte principal (`#222222`), texte secondaire (`#717171`).
- **Couleur Accent Signature** : Corail Vibrant Airbnb (`#ff385c` à `#e00b41`).
- **Composants Distinctifs** :
  - Badges et boutons en pilules arrondies (`rounded-full` / `rounded-2xl`).
  - En-têtes de tableau avec tri interactif directionnel (A-Z / Z-A).
  - Modales de confirmation ergonomiques pour les actions critiques.
  - Pagination complète avec sélecteur de limite et navigation par ellipses.

---

## 🔒 Sécurité & Cryptographie

```text
[Utilisateur] ──(HTTPS)──> [Rate Limiter / Throttler (100 req/min)]
                               │
                               ▼
                    [CsrfGuard (Double-Submit Token)]
                               │
                               ▼
                    [JwtAuthGuard (Access Token 15m)]
                               │
                               ▼
                    [Redis Blacklist Check (Temps Réel)]
                               │
                               ▼
                    [TenantInterceptor (Isolation Hermétique)]
                               │
                               ▼
                    [PermissionGuard (RBAC + SuperAdmin Bypass)]
                               │
                               ▼
                 [Base de Données PostgreSQL 16 (Chiffrement)]
```

---

## 📚 Documentation Détaillée

Pour approfondir les aspects techniques, organisationnels et fonctionnels :

- 📖 [**Guide d'Installation & Déploiement**](docs/INSTALLATION.md) — Configuration avancée, Docker et environnement de production.
- 🔌 [**Spécification OpenAPI / API REST**](docs/API.md) — Documentation exhaustive de l'ensemble des endpoints.
- 👤 [**Manuel d'Utilisation**](docs/MANUEL_UTILISATEUR.md) — Guide pas-à-pas pour les administrateurs et utilisateurs finaux.
- 🎓 [**Document de Présentation & Soutenance**](docs/PRESENTATION.md) — Synthèse des choix d'architecture et points d'évaluation.
- 🔮 [**Feuille de Route & Architecture Future**](docs/ARCHITECTURE_FUTURE.md) — Évolutions prévues (Chiffrement Zero-Knowledge client-side, 2FA WebAuthn, Audit Hash Chaining).

---

<div align="center">
  <p>Développé avec passion pour une gestion sécurisée et moderne des secrets d'entreprise.</p>
  <p>© 2026 AzerDataVolt. Tous droits réservés.</p>
</div>
