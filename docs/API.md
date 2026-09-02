# AzerDataVolt — Documentation Technique de l'API REST

Documentation des points de terminaison de l'API AzerDataVolt.

---

## 🔐 1. Authentification & Onboarding

### `POST /api/subscription-requests`
Soumission publique d'une demande d'abonnement pour la création d'une nouvelle entreprise.
- **Body :**
  ```json
  {
    "companyName": "Acme Corp",
    "subscriberName": "Alice Martin",
    "email": "alice@acme.com",
    "phone": "+33612345678",
    "planTier": "PRO",
    "billingInfo": {
      "paymentMethod": "CREDIT_CARD",
      "cardLast4": "4242"
    }
  }
  ```

### `GET /api/auth/activation-info/:token`
Vérifie la validité d'un jeton d'activation à usage unique (durée de validité : 1 heure).
- **Réponse :**
  ```json
  {
    "email": "alice@acme.com",
    "name": "Alice Martin",
    "role": "ADMIN",
    "companyName": "Acme Corp"
  }
  ```

### `POST /api/auth/activate`
Définit le mot de passe initial et active le compte et l'entreprise.
- **Body :**
  ```json
  {
    "token": "act_01h8...",
    "password": "Password@123",
    "confirmPassword": "Password@123"
  }
  ```

### `POST /api/auth/login`
Authentification unifiée pour tous les rôles (`SUPER_ADMIN`, `ADMIN`, `MANAGER`, `USER`).
- **Body :**
  ```json
  {
    "email": "superadmin@azerdatavolt.com",
    "password": "SuperAdmin@123"
  }
  ```
- **Réponse :**
  ```json
  {
    "accessToken": "eyJhbGci...",
    "user": {
      "id": "usr_01...",
      "email": "superadmin@azerdatavolt.com",
      "name": "Super Admin",
      "role": "SUPER_ADMIN",
      "companyId": null
    }
  }
  ```

---

## 👑 2. Super Administration (`SUPER_ADMIN` uniquement)

### `GET /api/admin/stats`
Retourne les indicateurs de performance globaux (entreprises actives, demandes en attente, volume d'utilisateurs).

### `GET /api/subscription-requests`
Liste paginée des demandes de souscription avec filtres `status`, `search`, `page`, `limit`.

### `POST /api/subscription-requests/:id/approve`
Approuve une souscription, active l'entreprise et émet un jeton d'activation 1 heure.

### `POST /api/subscription-requests/:id/reject`
Rejette une demande d'abonnement avec motif obligatoire.

### `GET /api/employee-requests`
Liste paginée des demandes d'ajout d'utilisateurs soumises par les administrateurs d'entreprise.

### `POST /api/employee-requests/:id/approve`
Valide l'ajout d'un collaborateur et génère son jeton d'activation 1 heure.

### `POST /api/employee-requests/:id/reject`
Rejette la demande d'employé avec motif.

### `GET /api/admin/companies`
Liste paginée de l'ensemble des tenants multi-tenant avec comptages d'utilisateurs et de secrets.

### `PUT /api/admin/companies/:id/status`
Suspend (`SUSPENDED`) ou réactive (`ACTIVE`) un tenant d'entreprise.

### `PUT /api/admin/companies/:id/subscription`
Remplace immédiatement le forfait d'une entreprise (Forçage Super Admin).

### `GET /api/admin/users`
Annuaire mondial des comptes de la plateforme avec filtres de rôle et de statut.

### `GET /api/admin/audit`
Journal d'audit global consolidé multi-tenant.

---

## 🏢 3. Espace Entreprise (`ADMIN`, `MANAGER`, `USER`)

### `POST /api/employee-requests`
*(Admin uniquement)* Soumet une demande de création de collaborateur. Valide strictement la limite d'utilisateurs (*maxUsers*) autorisée par le forfait actif.

### `GET /api/records`
Liste paginée des secrets du coffre-fort de l'entreprise.
- **Query Params :** `page`, `limit` (10, 50, 100), `search`, `categoryId`, `sortBy`, `sortOrder`.

### `POST /api/records`
Crée une fiche de secret chiffrée selon le schéma de formulaire dynamique sélectionné.

### `PUT /api/records/:id`
Met à jour les valeurs chiffrées d'un secret.

### `DELETE /api/records/:id`
Supprime définitivement un secret du coffre-fort.

### `GET /api/categories` & `POST /api/categories`
Gestion des catégories d'arborescence du tenant.

### `GET /api/forms` & `POST /api/forms`
Gestion des modèles de formulaires dynamiques (17 types de champs supportés).

### `GET /api/history`
Journal d'audit propre à l'entreprise avec traçabilité complète des accès aux secrets.
