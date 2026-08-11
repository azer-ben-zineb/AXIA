# AXIAVault — Manuel d'Utilisation

Bienvenue dans le manuel d'utilisation d'**AXIAVault**, la plateforme SaaS de gestion sécurisée des informations sensibles d'entreprise.

---

## 👥 Les Rôles et Permissions dans AXIAVault

AXIAVault intègre un système de contrôle d'accès basé sur les rôles (**RBAC**) garantissant qu'aucun utilisateur n'accède à des données non autorisées :

| Rôle | Portée | Droits et Capacités |
| :--- | :--- | :--- |
| 👑 **SUPER_ADMIN** | Global (Toutes les entreprises) | Supervision globale, suspension/activation de tenants, changement manuel de forfaits. |
| 🏢 **ADMIN** | Tenant d'entreprise | Inscription d'équipe, gestion des abonnements, création des formulaires dynamiques, suppression de membres. |
| 💼 **MANAGER** | Tenant d'entreprise | Création et édition des formulaires, catégories, dossiers et enregistrements du coffre-fort. |
| 👤 **USER** | Tenant d'entreprise | Consultation et ajout de secrets dans les coffres-forts autorisés. |

---

## 🗝️ Utilisation du Coffre-Fort Numérique

### 1. Consulter et Chercher un Secret
- Rendez-vous sur la page **Coffre-fort**.
- Utilisez la barre de recherche flottante pour trouver un serveur par son nom (`srv-prod-01`), son adresse IP (`192.168.1.100`), ou un nom de banque.
- Filtrez par **Catégorie** en cliquant sur les puces d'icônes en haut de l'écran.

### 2. Démasquer et Copier un Mot de Passe
- Sur chaque fiche du coffre-fort (`RecordCard`), les mots de passe et codes PIN sont masqués par défaut (`••••••••`).
- Cliquez sur l'icône 👁️ pour afficher temporairement la valeur en clair.
- Cliquez sur l'icône 📋 pour copier instantanément la valeur dans votre presse-papier.

### 3. Ajouter un Nouveau Secret
- Cliquez sur le bouton **Nouveau Secret**.
- Choisissez le **Type de Formulaire Dynamique** (ex: *Serveur Linux*, *Compte Bancaire*, *Configuration SMTP*).
- Renseignez le titre et les champs requis (adresse IP, port, utilisateur, mot de passe).
- Cliquez sur **Enregistrer le secret**. Le moteur Zod validera automatiquement la conformité des données saisies.

---

## 📝 Moteur de Formulaires Dynamiques

Les administrateurs et managers peuvent concevoir leurs propres modèles de fiches :

1. Accédez à la rubrique **Formulaires Dynamiques**.
2. Cliquez sur **Nouveau Formulaire**.
3. Choisissez le nom du modèle et la catégorie rattachée.
4. Ajoutez autant de champs que nécessaire parmi les 17 types supportés :
   - **Texte / Mot de passe** (avec contrôle de longueur et masquage)
   - **Nombre** (avec limites min/max)
   - **Email / URL** (avec validation de format)
   - **Liste déroulante (Select)** (avec choix prédéfinis)
   - **Zone de texte (Textarea)**
5. Enregistrez : le formulaire devient immédiatement disponible pour toute l'équipe.

---

## 📜 Consultation du Journal de Sécurité (Audit Log)

Chaque action sensible réalisée dans AXIAVault est consignée de manière inaltérable :
- Connexions d'utilisateurs
- Création ou modification de secrets
- Échecs d'authentification
- Révocation de sessions

Les administrateurs peuvent consulter le **Journal de Sécurité** pour auditer précisément qui a accédé à quelle ressource, à quelle heure et depuis quelle adresse IP.
