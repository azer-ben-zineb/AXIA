# AzerDataVolt — Guide d'Installation & Déploiement

Ce document détaille les instructions nécessaires pour installer, configurer et exécuter la plateforme **AzerDataVolt** en environnement de développement et de production.

---

## 📋 Prérequis système

- **Node.js**: `v20.x` ou supérieur (`v22.x` recommandé)
- **npm**: `v10.x` ou supérieur
- **Docker Engine**: `v24.x` ou supérieur
- **Docker Compose**: `v2.x` ou supérieur
- **Git**: `v2.x`

---

## 🛠️ Infrastructure Local (Docker)

 AzerDataVolt s'appuie sur deux services de données conteneurisés :
1. **PostgreSQL 16** (Base de données relationnelle multi-tenant) avec l'extension `pg_trgm` activée.
2. **Redis 7** (Cache d'agrégation, gestionnaire de sessions, liste noire de tokens JWT, OTP).

### 1. Démarrer les conteneurs Docker

À la racine du projet :

```bash
docker-compose up -d
```

Vérifiez le statut des conteneurs :

```bash
docker ps
```

Vous devez voir `azerdatavolt-postgres` (port `5433:5432`) et `azerdatavolt-redis` (port `6380:6379`).

---

## ⚙️ Configuration des Variables d'Environnement

Le projet contient un fichier exemple `.env.example` à la racine.

### Fichier `.env` pour le Backend (`apps/api/.env`)

```env
NODE_ENV=development
API_PORT=3001
CORS_ORIGINS="http://localhost:3000"

DATABASE_URL="postgresql://azerdatavolt:azerdatavolt_dev_password@localhost:5433/azerdatavolt?schema=public"
REDIS_URL="redis://localhost:6380"

JWT_ACCESS_SECRET="azerdatavolt_super_secret_jwt_access_key_2026"
JWT_REFRESH_SECRET="azerdatavolt_super_secret_jwt_refresh_key_2026"
JWT_ACCESS_EXPIRATION="15m"
JWT_REFRESH_EXPIRATION="7d"

THROTTLE_TTL=60
THROTTLE_LIMIT=100
```

### Fichier `.env.local` pour le Frontend (`apps/web/.env.local`)

```env
NEXT_PUBLIC_API_URL="http://localhost:3001/api"
```

---

## 🗄️ Initialisation de la Base de Données & Seeding

### 1. Exécuter la migration des schémas Prisma

Dans le dossier `apps/api` :

```bash
cd apps/api
npx prisma db push
```

### 2. Injecter les données de démonstration (Seed)

Le script de seed pré-remplit les abonnements (Free, Pro, Business, Enterprise), le Super Administrateur, 3 entreprises démo avec leurs utilisateurs, les catégories avec sous-catégories, les modèles de formulaires dynamiques (Linux, Banque, SMTP) et les premiers enregistrements du coffre-fort.

```bash
npx ts-node prisma/seed.ts
```

---

## 🚀 Lancement des Applications en Développement

### 1. Démarrer le Backend (NestJS API)

```bash
cd apps/api
npm run start:dev
```

L'API sera disponible sur : `http://localhost:3001/api`
La documentation Swagger OpenAPI interactive est disponible sur : `http://localhost:3001/api/docs`

### 2. Démarrer le Frontend (Next.js App Router)

Dans une seconde fenêtre de terminal :

```bash
cd apps/web
npm run dev
```

L'application web sera disponible sur : `http://localhost:3000`

---

## 🔑 Identifiants Démo Immédiats

Sur la page de connexion (`http://localhost:3000/login`), vous pouvez utiliser les boutons de connexion démo en 1-Click :

| Rôle | Email | Mot de passe | Description |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@azerdatavolt.com` | `SuperAdmin@123` | Supervision globale multi-tenant |
| **Admin TechCorp** | `alice@techcorp.com` | `Password@123` | Entreprise Business (Serveurs Linux, Banques) |
| **Admin FinanceGroup** | `francois@financegroup.com` | `Password@123` | Entreprise Pro (Banques, Comptabilité) |
| **Admin StartupIO** | `isabelle@startupio.com` | `Password@123` | Entreprise Free |

---

## 🏗️ Build pour la Production

### 1. Build du Package Partagé

```bash
cd packages/shared
npm run build
```

### 2. Build du Backend

```bash
cd apps/api
npm run build
```

### 3. Build du Frontend

```bash
cd apps/web
npm run build
```
