# AzerDataVolt — Document de Présentation pour Soutenance de Stage

## 📌 Présentation du Projet

**AzerDataVolt** est une plateforme SaaS (Software as a Service) de coffre-fort numérique universel conçue pour permettre aux entreprises de stocker, structurer, partager et auditer de manière ultra-sécurisée leurs informations sensibles :

- Identifiants de serveurs (Linux, Windows, Docker, Kubernetes)
- Comptes et coordonnées bancaires (IBAN, BIC, PIN)
- Configurations et identifiants SMTP
- Clés et jetons d'accès API
- Clés SSH et accès VPN

---

## 🏆 Points Forts & Réalisations Techniques

### 1. Architecture Clean Architecture & Hexagonale (Backend NestJS)
Le backend est organisé en couches strictement isolées :
- **Domain**: Entités métier pures et contrats de répertoires (`UserEntity`, `IAuthRepository`, `IDynamicFormRepository`).
- **Application**: Cas d'utilisation métier (`LoginUseCase`, `RecordsService.validateSubmission`).
- **Infrastructure**: Implémentations Prisma ORM, Redis ioredis, stratégies Passport JWT.
- **Presentation**: Contrôleurs REST, décorateurs Swagger, filtres d'exceptions et gardes d'interception.

### 2. Moteur de Formulaires Dynamiques avec Validation Zod à la Volée
Contrairement aux coffres-forts statiques traditionnels, AzerDataVolt permet de définir dynamiquement des types de fiches personnalisées. Le système génère automatiquement à l'exécution un schéma de validation Zod qui garantit l'intégrité et le formatage exact de chaque valeur saisie.

### 3. Isolation Multi-Tenant Hermétique
Toutes les tables d'entreprise contiennent une colonne obligatoire `companyId`. L'intercepteur `TenantInterceptor` et le middleware Prisma verrouillent automatiquement la portée des requêtes SQL à l'entreprise de l'utilisateur connecté, empêchant toute fuite cross-tenant.

### 4. Sécurité de Niveau Industriel
- Hashage des mots de passe avec **Argon2id** (coût mémoire 64Mo, 3 itérations).
- Tokens d'accès JWT à durée courte (15 min) et tokens de rafraîchissement (7 jours).
- Liste noire de tokens révoqués hébergée dans **Redis**.
- Journalisation d'audit complète avec adresse IP, agent utilisateur et horodatage ISO.

### 5. Design System Premium Thématisé Airbnb
Interface frontend développée avec **Next.js 14 App Router**, **TailwindCSS** et **Lucide Icons** reprenant les codes esthétiques d'Airbnb :
- Toile blanche épurée (`#ffffff`) et couleur primaire signature (`#ff385c`).
- Boutons et puces en forme de pilules (`rounded-full`).
- Barre de recherche flottante avec sélecteur de catégorie.
- Cartes de coffre-fort avec démasquage temporaire et copie 1-click.
