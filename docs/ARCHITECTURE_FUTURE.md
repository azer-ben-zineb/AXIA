# AzerDataVolt — Feuille de Route & Architecture Future

Ce document décrit les évolutions architecturales planifiées pour faire évoluer **AzerDataVolt** vers une plateforme d'entreprise à grande échelle.

---

## 🔮 1. Chiffrement Zéro-Connaissance (Zero-Knowledge Encryption)

### Modèle Actuel vs Futur
Actuellement, le chiffrement des données sensibles s'effectue au niveau du serveur via l'infrastructure `EncryptionProvider`. 

**Évolution planifiée** :
- Implémentation du chiffrement côté client (Client-Side Encryption avec Web Crypto API / AES-256-GCM).
- La clé de coffre master de l'utilisateur dérive de son mot de passe principal via PBKDF2 / Argon2id et ne quitte jamais son navigateur.
- Le serveur ne stocke que des données chiffrées (cyphertext) illisibles même en cas d'accès direct à la base de données PostgreSQL.

---

## 🔐 2. Single Sign-On (SSO) & SAML 2.0 / OpenID Connect

Pour répondre aux exigences des entreprises Enterprise :
- Intégration de fournisseurs d'identité d'entreprise (Okta, Azure AD / Microsoft Entra ID, Google Workspace, Keycloak).
- Provisionnement automatique des utilisateurs via le protocole **SCIM 2.0** (System for Cross-domain Identity Management).

---

## 📱 3. Application Mobile & Extensions de Navigateur

- Extension Chrome / Firefox / Safari pour la saisie automatique des identifiants web.
- Application mobile native (React Native / Flutter) avec déverrouillage biométrique (TouchID / FaceID).

---

## 🌐 4. Infrastructure Multi-Régions & Haute Disponibilité

- Déploiement Kubernetes (EKS / GKE) avec réplication PostgreSQL multi-régions (PostgreSQL Patroni / Aurora Global Database).
- Sharding Redis Cluster pour le cache distribué à haute fréquence.
