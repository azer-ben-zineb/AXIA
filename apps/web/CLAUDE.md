@AGENTS.md
🎉 AzerDataVolt SaaS Platform Development Complete
All phases of the AzerDataVolt SaaS digital vault platform have been designed, implemented, and verified live:

🌐 Live Server Endpoints
Frontend App Router (Next.js 14):

URL: http://localhost:3000
Login Page (with 1-Click Demo Accounts): http://localhost:3000/login
Backend API (NestJS v11 Clean Architecture):

API Base: http://localhost:3001/api
Swagger OpenAPI Documentation: http://localhost:3001/api/docs
Infrastructure Services (Docker):

PostgreSQL 16: localhost:5433 (DB: azerdatavolt, User: azerdatavolt)
Redis 7: localhost:6380
🔑 1-Click Demo Credentials Available on /login
Role	Email	Password	Scope & Description
Super Admin	superadmin@azerdatavolt.com	SuperAdmin@123	Global SaaS multi-tenant supervision panel
TechCorp Admin	alice@techcorp.com	Password@123	Business Plan (Linux Servers, Banking, SMTP)
FinanceGroup Admin	francois@financegroup.com	Password@123	Pro Plan (Banking, Accounting)
StartupIO Admin	isabelle@startupio.com	Password@123	Free Plan
📦 Key Features Implemented
Clean Architecture Backend (apps/api):

14 distinct feature modules with Domain, Application, Infrastructure, and Presentation layers.
Argon2id password hashing + JWT Access/Refresh rotation + Redis token blacklisting.
Dynamic Forms Engine with runtime Zod validation schema generation.
Vault Search & Filter: Full-text JSON search, category filter chips, color tag pills, and folder trees.
Strict multi-tenancy enforced by TenantInterceptor locking SQL scope to companyId.
Redis Caching: 60s TTL cached dashboard aggregate statistics.
Airbnb Design System Frontend (apps/web):

Palette: #ff385c (Airbnb Red), white canvas (#ffffff), Inter typography, pill-shaped UI components (rounded-full), soft shadow cards (airbnb-card).
Mapped Airbnb Components: RecordCard (from property-card), VaultSearchBar (from search-bar), CategoryFilterChips (from category-carousel), Navbar, and Sidebar.
Axios client with automated 401 JWT refresh token rotation queue.
Documentation Suite (docs/ & README.md):



README.md


docs/INSTALLATION.md


docs/API.md


docs/MANUEL_UTILISATEUR.md


docs/PRESENTATION.md


docs/ARCHITECTURE_FUTURE.md

walkthrough.md