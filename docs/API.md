# AXIAVault — Documentation Référence de l'API REST (Swagger / OpenAPI)

L'API d'AXIAVault est construite avec **NestJS v11** selon les principes de la **Clean Architecture** (Domain, Application, Infrastructure, Presentation). 
Chaque point de terminaison est protégé par l'authentification JWT, le contrôle d'accès basé sur les rôles (RBAC) et l'isolation hermétique multi-tenant.

Swagger UI interactif : `http://localhost:3001/api/docs`

---

## 🔐 Authentication & Session Management (`/api/auth`)

| Méthode | Endpoint | Authentification | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Publique | Inscription d'une nouvelle entreprise et de son compte Admin. |
| `POST` | `/api/auth/login` | Publique | Authentification par email/mot de passe (Vérification Argon2id). |
| `POST` | `/api/auth/refresh` | Publique | Renouvellement du token d'accès JWT via token de rafraîchissement. |
| `POST` | `/api/auth/logout` | Bearer Token | Déconnexion, révocation du refresh token et mise en liste noire du token JWT dans Redis. |
| `POST` | `/api/auth/forgot-password` | Publique | Demande de réinitialisation de mot de passe (génère un OTP Redis). |
| `POST` | `/api/auth/reset-password` | Publique | Validation du jeton OTP et mise à jour du mot de passe. |
| `GET` | `/api/auth/me` | Bearer Token | Récupération des informations de l'utilisateur connecté. |

---

## 📋 Dynamic Forms Engine (`/api/forms`)

| Méthode | Endpoint | Permission requise | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/forms` | `forms:read` | Liste des modèles de formulaires dynamiques du tenant. |
| `GET` | `/api/forms/:id` | `forms:read` | Détails d'un modèle de formulaire et de ses champs définis. |
| `POST` | `/api/forms` | `forms:create` | Création d'un nouveau modèle de formulaire avec champs personnalisés. |
| `PUT` | `/api/forms/:id` | `forms:update` | Modification d'un modèle de formulaire (incrémente la version). |
| `DELETE` | `/api/forms/:id` | `forms:delete` | Suppression d'un modèle de formulaire dynamique. |

---

## 🔑 Coffre-Fort Numérique / Vault Records (`/api/records`)

| Méthode | Endpoint | Permission requise | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/records` | `records:read` | Recherche et filtrage multi-critères des secrets (mots de passe, clés, IP). |
| `GET` | `/api/records/:id` | `records:read` | Consultation d'un secret du coffre-fort. |
| `POST` | `/api/records` | `records:create` | Création d'un secret (Validation dynamique Zod automatique). |
| `PUT` | `/api/records/:id` | `records:update` | Mise à jour d'un secret existant. |
| `DELETE` | `/api/records/:id` | `records:delete` | Suppression d'un secret du coffre-fort. |

---

## 📁 Catégories & Arborescence (`/api/categories`)

| Méthode | Endpoint | Permission requise | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categories` | `categories:read` | Liste des catégories et sous-catégories du tenant. |
| `GET` | `/api/categories/:id` | `categories:read` | Détails d'une catégorie. |
| `POST` | `/api/categories` | `categories:create` | Création d'une catégorie ou sous-catégorie. |
| `PUT` | `/api/categories/:id` | `categories:update` | Modification d'une catégorie. |
| `DELETE` | `/api/categories/:id` | `categories:delete` | Suppression d'une catégorie. |

---

## 📊 Dashboard & Agrégations (`/api/dashboard`)

| Méthode | Endpoint | Permission requise | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | `dashboard:read` | Statistiques agrégées (nombre de secrets, membres, utilisation du plan). |

---

## 📜 Journal de Sécurité & Audit (`/api/history`)

| Méthode | Endpoint | Permission requise | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/history` | `audit:read` | Consultation des journaux d'audit de sécurité avec pagination. |

---

## 💳 Abonnements SaaS (`/api/subscriptions`)

| Méthode | Endpoint | Permission requise | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/subscriptions/plans` | `subscriptions:read` | Consultation des forfaits d'abonnement disponibles. |
| `GET` | `/api/subscriptions/current` | `subscriptions:read` | Consultation du forfait actif du tenant. |
| `POST` | `/api/subscriptions/subscribe` | `subscriptions:update` | Changement de forfait et simulation de paiement en 1-Click. |

---

## 👑 Administration Super Admin (`/api/admin`)

| Méthode | Endpoint | Permission requise | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/companies` | `admin:access` | Liste globale de toutes les entreprises multi-tenant. |
| `PUT` | `/api/admin/companies/:id/status` | `admin:access` | Activation ou suspension d'un tenant d'entreprise. |
| `PUT` | `/api/admin/companies/:id/subscription` | `admin:access` | Surpassement manuel du forfait d'une entreprise. |
| `DELETE` | `/api/admin/companies/:id` | `admin:access` | Suppression définitive d'un tenant. |
