# 🏗️ Arsitektur Sistem COMBAT

Dokumen ini menjelaskan arsitektur teknis yang digunakan dalam sistem COMBAT secara mendalam.

---

## 📋 Daftar Isi

1. [Gambaran Umum](#1-gambaran-umum)
2. [Monorepo Structure](#2-monorepo-structure)
3. [Backend Architecture](#3-backend-architecture)
4. [Frontend Architecture](#4-frontend-architecture)
5. [Database Design](#5-database-design)
6. [Authentication & Authorization](#6-authentication--authorization)
7. [Deployment Architecture](#7-deployment-architecture)
8. [Shared Packages](#8-shared-packages)

---

## 1. Gambaran Umum

COMBAT menggunakan arsitektur **Monorepo** dengan pendekatan **Modular Monolith** untuk backend dan **Feature-Based** untuk frontend.

```
┌──────────────────────────────────────────────────────────┐
│                        COMBAT System                      │
│                                                          │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │
│  │  web-user   │    │  web-admin  │    │   External  │  │
│  │  (React)    │    │  (React)    │    │   Clients   │  │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘  │
│         │                  │                  │          │
│         └──────────────────┼──────────────────┘          │
│                            │ HTTPS                        │
│                     ┌──────▼──────┐                       │
│                     │    Nginx    │                       │
│                     │  (Reverse  │                       │
│                     │   Proxy)   │                       │
│                     └──────┬──────┘                       │
│                            │                              │
│                     ┌──────▼──────┐                       │
│                     │  Node.js   │                       │
│                     │  REST API  │                       │
│                     └──────┬──────┘                       │
│              ┌─────────────┼──────────────┐               │
│       ┌──────▼──────┐ ┌────▼─────┐ ┌─────▼──────┐       │
│       │ PostgreSQL  │ │  Redis   │ │  Storage   │       │
│       │  (Database) │ │  (Cache) │ │  (Files)   │       │
│       └─────────────┘ └──────────┘ └────────────┘       │
└──────────────────────────────────────────────────────────┘
```

---

## 2. Monorepo Structure

Repository ini menggunakan **npm workspaces** (atau Turborepo) untuk mengelola multiple packages dalam satu repository.

### Keuntungan Monorepo

- **Shared code** — satu perubahan di `packages/shared` langsung dipakai semua app
- **Atomic commits** — satu commit bisa mencakup BE + FE sekaligus
- **Konsistensi tooling** — satu konfigurasi lint/test untuk semua package
- **Mudah refactor** — tidak perlu sinkronisasi antar repo

### Workspace Packages

```
root/
├── apps/api          → @combat/api
├── apps/web-user     → @combat/web-user
├── apps/web-admin    → @combat/web-admin
└── packages/shared   → @combat/shared
```

---

## 3. Backend Architecture

### Pola: Modular Monolith

Backend dibangun sebagai **Modular Monolith** — satu aplikasi Node.js/Express yang dibagi menjadi modul-modul terpisah berdasarkan domain bisnis.

```
apps/api/src/
├── config/         ← Konfigurasi global (env, DB, security)
├── core/           ← Foundation: error, response, constants
├── middleware/     ← Cross-cutting: auth, role, validation
├── services/       ← External integrations: email, cache, storage
├── modules/        ← Domain modules (INTI BISNIS)
│   ├── auth/
│   ├── user/
│   ├── prajurit/
│   └── admin/
├── jobs/           ← Background tasks (cron jobs)
├── utils/          ← Pure helper functions
├── docs/           ← Swagger API docs
├── app.js          ← Express app setup
└── server.js       ← Server entry point
```

### Layer Architecture

Setiap request melewati layer berikut secara berurutan:

```
Request → Nginx → Express → Middleware → Route
       → Controller → Service → Repository → Prisma → DB
```

| Layer | File | Tanggung Jawab |
|-------|------|----------------|
| **Route** | `*.routes.js` | Daftarkan URL endpoint & middleware |
| **Middleware** | `middleware/` | Auth, role check, validasi, rate limit |
| **Controller** | `*.controller.js` | Handle HTTP req/res, panggil service |
| **Service** | `*.service.js` | Business logic, orchestration |
| **Repository** | `*.repository.js` | Akses database via Prisma |
| **Database** | Prisma + PostgreSQL | Penyimpanan data |

### Domain Modules

#### `auth/` — Autentikasi
- Login/logout prajurit dan admin
- Refresh token
- Reset password via email

#### `user/` — Manajemen User
- CRUD data user
- Update profil
- Manajemen akun

#### `prajurit/` — Manajemen Prajurit
- Data lengkap prajurit (NRP, pangkat, satuan)
- Rekam absensi keluar/kembali
- Riwayat absensi

#### `admin/` — Administrasi
- Dashboard dan statistik
- Kelola semua user/prajurit
- Pengaturan sistem

---

## 4. Frontend Architecture

Kedua aplikasi frontend (`web-user` dan `web-admin`) menggunakan pola **Feature-Based Architecture**.

```
src/
├── app/            ← Router, providers, global setup
├── features/       ← Domain-based feature modules
│   ├── auth/
│   ├── profile/ (web-user) / users/ (web-admin)
│   └── dashboard/  / analytics/ (web-admin)
├── components/     ← Reusable UI components
├── services/       ← API call functions (axios)
├── hooks/          ← Custom React hooks
├── store/          ← Global state management
└── utils/          ← Helper functions
```

### Perbedaan web-user vs web-admin

| Fitur | web-user | web-admin |
|-------|----------|-----------|
| Absensi keluar/kembali | ✅ | ❌ |
| Lihat riwayat sendiri | ✅ | ❌ |
| Kelola semua prajurit | ❌ | ✅ |
| Analitik & laporan | ❌ | ✅ |
| Pengaturan sistem | ❌ | ✅ |

---

## 5. Database Design

Database menggunakan **PostgreSQL** dengan **Prisma ORM**.

### Entity Utama

```
User
  - id
  - nrp (NRP/NIM unik)
  - nama
  - email
  - password (hashed)
  - role (PRAJURIT | ADMIN)
  - createdAt / updatedAt

Prajurit
  - id
  - userId (FK → User)
  - pangkat
  - satuan
  - jabatan
  - foto

Absensi
  - id
  - prajuritId (FK → Prajurit)
  - waktuKeluar
  - waktuKembali
  - keperluan
  - tujuan
  - status (KELUAR | KEMBALI)
  - approvedBy (FK → User admin)
  - createdAt
```

### Prisma Schema Location

```
apps/api/prisma/schema.prisma
```

---

## 6. Authentication & Authorization

### Flow Autentikasi (JWT)

```
1. Client POST /api/v1/auth/login { nrp, password }
2. Server validasi credentials
3. Server generate accessToken (15 menit) + refreshToken (7 hari)
4. Client simpan token
5. Client kirim accessToken di setiap request: Authorization: Bearer <token>
6. Middleware verifikasi token setiap request
7. Jika token expired → gunakan refreshToken untuk minta token baru
```

### Role-Based Access Control (RBAC)

| Role | Akses |
|------|-------|
| `PRAJURIT` | Endpoint user biasa (absensi diri sendiri) |
| `ADMIN` | Semua endpoint + admin endpoints |

Implementasi di:
- `middleware/auth.middleware.js` — verifikasi JWT
- `middleware/role.middleware.js` — verifikasi role

---

## 7. Deployment Architecture

### Development

```bash
docker-compose up
```

Service yang dijalankan:
- `api` — Node.js backend (port 3000)
- `web-user` — React dev server (port 5173)
- `web-admin` — React dev server (port 5174)
- `postgres` — PostgreSQL (port 5432)
- `redis` — Redis (port 6379)

### Production

```
Internet
  │
  ▼
Nginx (port 80/443)
  ├── /api      → api:3000
  ├── /         → web-user:80
  └── /admin    → web-admin:80
```

Konfigurasi: `infra/nginx/default.conf`  
Docker: `infra/docker/production.yml`

### CI/CD Pipeline

```
Push ke branch → GitHub Actions
  ├── Lint & Test
  ├── Build Docker images
  └── Deploy ke server (jika push ke main)
```

Konfigurasi: `.github/workflows/ci-cd.yml`

---

## 8. Shared Packages

`packages/shared/` berisi kode yang digunakan bersama oleh backend dan frontend.

```
packages/shared/
├── api-client/
│   └── api-client.js       ← Axios instance dengan interceptor
├── constants/
│   ├── roles.constants.js  ← PRAJURIT, ADMIN
│   └── endpoints.constants.js ← URL endpoint API
├── utils/
│   └── format.util.js      ← Format tanggal, nama, dll
├── types/                  ← TypeScript types (jika digunakan)
└── validation/
    └── auth.validation.js  ← Schema validasi auth (shared)
```

### Cara Menggunakan

```js
// Di backend atau frontend
const { ROLES } = require('@combat/shared/constants/roles.constants');
const { API_ENDPOINTS } = require('@combat/shared/constants/endpoints.constants');
```

---

*Dokumen ini mencerminkan arsitektur yang telah disepakati dan dikunci untuk proyek COMBAT.*
