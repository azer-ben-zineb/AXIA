# AzerDataVolt — Manuel d'Utilisation & Guide d'Architecture

Bienvenue dans le manuel d'utilisation d'**AzerDataVolt**, la plateforme SaaS multi-tenant de gestion sécurisée des informations sensibles d'entreprise.

---

## 🚀 1. Processus d'Onboarding & Création de Compte

L'application **ne comporte plus d'inscription publique libre**. L'accès est strictement encadré par un processus de validation sécurisé :

```mermaid
sequenceDiagram
    autonumber
    actor V as Entreprise Visiteur
    participant Web as AzerDataVolt Web
    participant API as AzerDataVolt API
    actor SA as Super Administrateur
    actor AD as Admin Entreprise

    V->>Web: Soumission Demande d'Abonnement (/subscribe)
    Web->>API: POST /api/subscription-requests
    API-->>SA: Notification de nouvelle demande d'entreprise
    SA->>Web: Examen & Approbation dans le Dashboard Super Admin
    Web->>API: POST /api/subscription-requests/:id/approve
    API->>API: Création de l'Entreprise (Status: ACTIVE) & Émission Jeton (1h)
    API-->>AD: Réception du lien d'activation sécurisé (/activate?token=...)
    AD->>Web: Définition du mot de passe administrateur
    Web->>API: POST /api/auth/activate
    AD->>Web: Connexion unifiée sur /login
```

1. **Demande d'abonnement (`/subscribe`)** : Le responsable sélectionne un forfait (*Free, Pro, Business, Enterprise*), saisit les détails de l'entreprise, ses coordonnées et les données de facturation (simulation).
2. **Examen par le Super Administrateur** : Validation des informations dans l'espace dédié `/dashboard/admin/subscription-requests`.
3. **Lien d'activation à usage unique (1 heure)** : Lors de l'approbation, un jeton cryptographique sécurisé valable **strictement 1 heure** est émis.
4. **Activation (`/activate?token=...`)** : L'administrateur définit son mot de passe pour finaliser l'ouverture du coffre-fort.
5. **Connexion unifiée (`/login`)** : Une page de connexion unique dessert l'ensemble des rôles (`SUPER_ADMIN`, `ADMIN`, `MANAGER`, `USER`).

---

## 👥 2. Matrice des Rôles et Menus de Navigation

AzerDataVolt adapte automatiquement son interface et ses menus latéraux en fonction du rôle connecté :

| Rôle | Menu Latéral & Parcours Utilisateur |
| :--- | :--- |
| 👑 **SUPER_ADMIN** | **Vue d'ensemble** (`/dashboard/admin`), **Entreprises** (`/dashboard/admin/companies`), **Demandes d'abonnement** (`/dashboard/admin/subscription-requests`), **Demandes d'utilisateurs** (`/dashboard/admin/employee-requests`), **Utilisateurs** (`/dashboard/admin/users`), **Abonnements** (`/dashboard/admin/subscriptions`), **Audit Global** (`/dashboard/admin/audit`), **Notifications** (`/dashboard/notifications`), **Profil** (`/dashboard/settings`). |
| 🏢 **ADMIN** | **Vue d'ensemble** (`/dashboard`), **Entreprise** (`/dashboard/company`), **Équipe** (`/dashboard/users`), **Catégorie** (`/dashboard/categories`), **Formulaire** (`/dashboard/forms`), **Coffre-fort** (`/dashboard/records`), **Audit** (`/dashboard/history`), **Gestion de profil** (`/dashboard/settings`). |
| 💼 **MANAGER** | **Vue d'ensemble** (`/dashboard`), **Équipe** (`/dashboard/users`), **Catégorie** (`/dashboard/categories`), **Formulaire** (`/dashboard/forms`), **Coffre-fort** (`/dashboard/records`), **Gestion de profil** (`/dashboard/settings`). |
| 👤 **USER** | **Vue d'ensemble** (`/dashboard`), **Coffre-fort** (`/dashboard/records`), **Gestion de profil** (`/dashboard/settings`). |

---

## 👨‍💼 3. Ajout de Collaborateurs (Demandes d'Employés)

Les administrateurs d'entreprise ne créent pas directement des utilisateurs en contournant les forfaits :
1. Sur `/dashboard/users`, l'Admin clique sur **"Demander un Collaborateur"**.
2. Le système vérifie que le quota d'utilisateurs de l'abonnement en cours (*maxUsers*) n'est pas dépassé.
3. La demande est soumise au Super Administrateur (`POST /api/employee-requests`).
4. À l'approbation, le Super Admin émet le lien d'activation sécurisé (1h) destiné au collaborateur.

---

## 🗝️ 4. Coffre-Fort Numérique & Vue Liste Exclusive

- **Vue Liste Exclusive** : L'ensemble des tableaux utilise exclusivement une vue tabulaire List View haute densité, responsive et épurée (les vues grille ont été supprimées).
- **Pagination Côté Serveur** : Contrôleur avec sélection du nombre d'éléments par page (`10`, `50`, `100`).
- **Tri & Recherche Côté Serveur** : Tri dynamique sur les colonnes et recherche instantanée.
- **Sécurité Visuelle** : Masquage automatique des valeurs sensibles (`••••••••`), révélation à la demande et copie en 1 clic.
- **Confirmation Modale** : Remplacement exhaustif de tous les `confirm()` et `alert()` natifs du navigateur par des modales de confirmation ergonomiques et sécurisées (`ConfirmationModal`).

---

## 🛡️ 5. Comptes Démo Pré-configurés

Pour vos tests d'évaluation, les comptes suivants sont actifs :

| Rôle | Email | Mot de Passe |
| :--- | :--- | :--- |
| **Super Admin** | `superadmin@azerdatavolt.com` | `SuperAdmin@123` |
| **Admin Entreprise** | `admin@techcorp.com` | `Password@123` |
| **Manager** | `manager@techcorp.com` | `Password@123` |
| **Utilisateur** | `user@techcorp.com` | `Password@123` |
