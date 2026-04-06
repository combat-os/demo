🧱 📦 STRUKTUR REPOSITORY FINAL (LOCKED)

root/
├── apps/
│   ├── api/                                # 🔥 Backend (Modular Monolith)
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   │
│   │   ├── src/
│   │   │   ├── config/
│   │   │   │   ├── env.config.js
│   │   │   │   ├── database.config.js
│   │   │   │   ├── logger.config.js
│   │   │   │   └── security.config.js
│   │   │   │
│   │   │   ├── core/
│   │   │   │   ├── errors/
│   │   │   │   │   ├── app-error.js
│   │   │   │   │   └── error-codes.js
│   │   │   │   ├── response/
│   │   │   │   │   └── response.util.js
│   │   │   │   └── constants/
│   │   │   │       └── global.constants.js
│   │   │   │
│   │   │   ├── middleware/
│   │   │   │   ├── auth.middleware.js
│   │   │   │   ├── role.middleware.js
│   │   │   │   ├── error.middleware.js
│   │   │   │   ├── validation.middleware.js
│   │   │   │   └── rate-limit.middleware.js
│   │   │   │
│   │   │   ├── services/
│   │   │   │   ├── email.service.js
│   │   │   │   ├── storage.service.js
│   │   │   │   ├── cache.service.js
│   │   │   │   └── logger.service.js
│   │   │   │
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── auth.controller.js
│   │   │   │   │   ├── auth.service.js
│   │   │   │   │   ├── auth.repository.js
│   │   │   │   │   ├── auth.routes.js
│   │   │   │   │   ├── auth.validation.js
│   │   │   │   │   ├── auth.mapper.js
│   │   │   │   │   └── auth.constants.js
│   │   │   │   │
│   │   │   │   ├── user/
│   │   │   │   │   ├── user.controller.js
│   │   │   │   │   ├── user.service.js
│   │   │   │   │   ├── user.repository.js
│   │   │   │   │   ├── user.routes.js
│   │   │   │   │   ├── user.validation.js
│   │   │   │   │   └── user.mapper.js
│   │   │   │   │
│   │   │   │   ├── prajurit/
│   │   │   │   │   ├── prajurit.controller.js
│   │   │   │   │   ├── prajurit.service.js
│   │   │   │   │   ├── prajurit.repository.js
│   │   │   │   │   ├── prajurit.routes.js
│   │   │   │   │   └── prajurit.validation.js
│   │   │   │   │
│   │   │   │   └── admin/
│   │   │   │       ├── admin.controller.js
│   │   │   │       ├── admin.service.js
│   │   │   │       ├── admin.repository.js
│   │   │   │       └── admin.routes.js
│   │   │   │
│   │   │   ├── jobs/
│   │   │   │   ├── email.job.js
│   │   │   │   └── cleanup.job.js
│   │   │   │
│   │   │   ├── docs/
│   │   │   │   └── swagger.js
│   │   │   │
│   │   │   ├── utils/
│   │   │   │   ├── hash.util.js
│   │   │   │   ├── token.util.js
│   │   │   │   ├── date.util.js
│   │   │   │   └── formatter.util.js
│   │   │   │
│   │   │   ├── app.js
│   │   │   └── server.js
│   │   │
│   │   ├── tests/
│   │   │   ├── unit/
│   │   │   └── integration/
│   │   │
│   │   ├── scripts/
│   │   │   ├── seed.js
│   │   │   └── migrate.js
│   │   │
│   │   ├── logs/
│   │   ├── uploads/                      # dev only
│   │   ├── Dockerfile
│   │   └── package.json
│
│   ├── web-user/                         # 🪖 User App
│   │   ├── src/
│   │   │   ├── app/
│   │   │   ├── features/
│   │   │   │   ├── auth/
│   │   │   │   ├── profile/
│   │   │   │   └── dashboard/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   ├── hooks/
│   │   │   ├── store/
│   │   │   └── utils/
│   │   ├── public/
│   │   ├── tests/
│   │   ├── .env
│   │   ├── Dockerfile
│   │   └── package.json
│
│   ├── web-admin/                        # 🛡️ Admin App
│   │   ├── src/
│   │   │   ├── app/
│   │   │   ├── features/
│   │   │   │   ├── users/
│   │   │   │   ├── prajurit/
│   │   │   │   └── analytics/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   ├── hooks/
│   │   │   ├── store/
│   │   │   └── utils/
│   │   ├── public/
│   │   ├── tests/
│   │   ├── .env
│   │   ├── Dockerfile
│   │   └── package.json
│
├── packages/
│   ├── shared/
│   │   ├── api-client/
│   │   │   └── api-client.js
│   │   ├── constants/
│   │   │   ├── roles.constants.js
│   │   │   └── endpoints.constants.js
│   │   ├── utils/
│   │   │   └── format.util.js
│   │   ├── types/
│   │   └── validation/
│   │       └── auth.validation.js
│
├── infra/
│   ├── nginx/
│   │   └── default.conf
│   ├── docker/
│   │   └── production.yml
│   └── scripts/
│       └── deploy.sh
│
├── .github/
│   └── workflows/
│       └── ci-cd.yml
│
├── docker-compose.yml
├── package.json
├── turbo.json (optional)
├── .env
├── .env.example
├── .gitignore
└── README.md



---

🧱 OVERVIEW REPOSITORY

Repository ini menggunakan konsep:

🧩 Modular Monolith

🧠 Clean Architecture

🔁 Domain-based structure

🚀 Monorepo (multi-app dalam satu repo)



---

📦 STRUKTUR UTAMA

root/
 ├── apps/        → semua aplikasi (backend + frontend)
 ├── packages/    → shared code
 ├── infra/       → deployment & devops
 ├── .github/     → CI/CD


---

🔥 1. apps/ — CORE APLIKASI

Folder ini berisi semua aplikasi utama.


---

🧠 apps/api/ — BACKEND

Ini adalah jantung sistem (server + API).


---

📁 prisma/

Digunakan oleh Prisma ORM

Isi:

schema.prisma → struktur database

migrations/ → riwayat perubahan database


👉 Semua tabel & relasi didefinisikan di sini


---

📁 src/ — SOURCE CODE UTAMA


---

⚙️ config/ — KONFIGURASI GLOBAL

Tempat semua konfigurasi sistem:

env.config.js        → environment variables
database.config.js   → koneksi database
logger.config.js     → logging
security.config.js   → CORS, helmet, dll

👉 Tidak boleh hardcode di file lain


---

🧠 core/ — SYSTEM FOUNDATION

Berisi logic dasar yang dipakai seluruh app.

errors/     → custom error
response/   → format response API
constants/  → konstanta global

👉 Ini seperti “mini framework” internal kamu


---

🧩 middleware/ — INTERCEPTOR REQUEST

Digunakan sebelum request masuk ke controller.

auth.middleware.js        → cek login
role.middleware.js        → cek role
validation.middleware.js  → validasi request
error.middleware.js       → handle error
rate-limit.middleware.js  → anti spam


---

🌐 services/ — EXTERNAL LOGIC

Berisi integrasi ke luar sistem:

email.service.js    → kirim email
storage.service.js  → upload file
cache.service.js    → redis/cache
logger.service.js   → logging system

👉 Tidak mengandung business logic utama


---

🧩 modules/ — DOMAIN (INTI BISNIS)

Ini bagian TERPENTING.

Setiap folder = 1 fitur/domain:

auth/
user/
prajurit/
admin/


---

📦 Contoh isi module (auth/)

auth.controller.js   → handle request/response
auth.service.js      → business logic
auth.repository.js   → akses database
auth.routes.js       → endpoint API
auth.validation.js   → validasi input
auth.mapper.js       → transform data
auth.constants.js    → konstanta khusus


---

🔁 FLOW DATA (WAJIB)

Request
 → Route
 → Controller
 → Service
 → Repository
 → Database

👉 Ini yang bikin code kamu tidak berantakan


---

⏱️ jobs/ — BACKGROUND PROCESS

email.job.js
cleanup.job.js

👉 Untuk cron job / async task


---

📄 docs/ — API DOCUMENTATION

swagger.js

👉 Untuk dokumentasi API (Swagger/OpenAPI)


---

🪶 utils/ — HELPER KECIL

hash.util.js
token.util.js
date.util.js
formatter.util.js

👉 Pure function (tanpa logic besar)


---

🧪 tests/

unit/         → test fungsi kecil
integration/  → test API


---

📜 scripts/

seed.js     → isi data awal
migrate.js  → jalankan migration


---


---

🌐 2. web-user/ — USER APP

Frontend untuk user biasa.


---

Struktur:

features/   → domain-based frontend
components/ → UI reusable
services/   → API call
hooks/      → custom hook
store/      → state management


---


---

🛡️ 3. web-admin/ — ADMIN APP

Frontend khusus admin.

Struktur sama dengan web-user, tapi fitur lebih kompleks:

users/
prajurit/
analytics/


---


---

♻️ 4. packages/shared/

Digunakan bersama oleh backend & frontend.


---

Isi:

api-client/   → axios config
constants/    → roles, endpoints
utils/        → helper shared
types/        → typing
validation/   → schema validation

👉 Menghindari duplikasi code


---


---

🚀 5. infra/ — DEVOPS

Untuk deployment & production.

nginx/        → reverse proxy config
docker/       → production docker config
scripts/      → deploy automation


---


---

🤖 6. .github/workflows/

CI/CD automation:

ci-cd.yml

👉 Bisa untuk:

build

test

deploy otomatis



---


---

⚙️ FILE ROOT

docker-compose.yml → dev environment
.env               → config utama
.env.example       → template env
package.json       → workspace config
README.md          → dokumentasi


---


---

🧠 KONSEP PENTING (HARUS DIPAHAMI TIM)

1. 🧩 Domain-Based

Semua logic berdasarkan fitur:

auth → semua di auth/


---

2. 🔁 Layered Architecture

Controller → Service → Repository

👉 Tidak boleh lompat layer


---

3. Separation of Concern

Folder	Fungsi

modules	bisnis
services	external
utils	helper
core	system



---

4. Reusability

packages/shared/

👉 FE & BE pakai bersama


---

⚠️ ATURAN WAJIB TIM

❌ DILARANG

akses DB di controller

logic di routes

file helper.js random

hardcode config



---

✅ WAJIB

pakai repository untuk DB

validasi di file validation

response pakai formatter

naming konsisten



---

💎 KESIMPULAN

Struktur ini memberikan:

🔥 scalable untuk tim besar

🧠 mudah dipahami

🔁 mudah refactor

🚀 siap production
