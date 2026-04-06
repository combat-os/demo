# 🪖 COMBAT — Sistem Absensi Keluar & Kembali Satuan TNI

> Sistem manajemen absensi digital untuk personel TNI, meliputi pencatatan keluar dan kembali dari satuan secara real-time.

---

## 📋 Daftar Isi

- [Tentang Proyek](#-tentang-proyek)
- [Teknologi](#-teknologi)
- [Struktur Repository](#-struktur-repository)
- [Cara Memulai](#-cara-memulai)
- [Dokumentasi](#-dokumentasi)
- [Kontribusi](#-kontribusi)
- [Tim](#-tim)

---

## 🎯 Tentang Proyek

**COMBAT** adalah sistem absensi digital berbasis web untuk satuan TNI. Sistem ini memungkinkan:

- ✅ Pencatatan prajurit keluar dan kembali satuan secara digital
- ✅ Manajemen data prajurit oleh admin satuan
- ✅ Dashboard real-time untuk monitoring kehadiran
- ✅ Laporan dan analitik absensi
- ✅ Notifikasi otomatis via email

### Aktor Sistem

| Aktor | Akses |
|-------|-------|
| **Prajurit** | Absen keluar/kembali, lihat riwayat, profil |
| **Admin** | Kelola prajurit, laporan, analitik, pengaturan sistem |

---

## 🔧 Teknologi

### Backend
| Teknologi | Kegunaan |
|-----------|----------|
| Node.js + Express | REST API server |
| Prisma ORM | Database access layer |
| PostgreSQL | Database utama |
| Redis | Caching & session |
| JWT | Autentikasi |
| Nodemailer | Pengiriman email |
| Swagger/OpenAPI | Dokumentasi API |

### Frontend
| Teknologi | Kegunaan |
|-----------|----------|
| React.js | UI framework |
| React Router | Client-side routing |
| State Management | Global state (store/) |
| Axios | HTTP client |

### DevOps
| Teknologi | Kegunaan |
|-----------|----------|
| Docker + Docker Compose | Containerization |
| Nginx | Reverse proxy |
| GitHub Actions | CI/CD pipeline |

---

## 📁 Struktur Repository

```
root/
├── apps/
│   ├── api/              # 🔥 Backend (Modular Monolith)
│   ├── web-user/         # 🪖 Aplikasi untuk Prajurit
│   └── web-admin/        # 🛡️ Aplikasi untuk Admin
│
├── packages/
│   └── shared/           # ♻️ Shared code (FE & BE)
│
├── infra/
│   ├── nginx/            # Konfigurasi reverse proxy
│   ├── docker/           # Docker production config
│   └── scripts/          # Skrip deployment
│
├── docs/                 # 📄 Dokumentasi proyek
├── .github/workflows/    # 🤖 CI/CD automation
├── docker-compose.yml    # Dev environment
├── .env.example          # Template environment
└── README.md
```

> Lihat [`PANDUAN/STRUKTUR_REPOSITORY`](PANDUAN/STRUKTUR_REPOSITORY) untuk detail lengkap arsitektur.

---

## 🚀 Cara Memulai

### Prasyarat

Pastikan sudah terinstall:
- [Node.js](https://nodejs.org/) v18+
- [Docker](https://www.docker.com/) & Docker Compose
- [Git](https://git-scm.com/)

### 1. Clone Repository

```bash
git clone https://github.com/maulana92-cmd/COMBAT.git
cd COMBAT
```

### 2. Setup Environment

```bash
cp .env.example .env
# Edit file .env sesuai konfigurasi lokal
```

### 3. Jalankan dengan Docker (Direkomendasikan)

```bash
docker-compose up --build
```

### 4. Jalankan Manual (Development)

```bash
# Install dependencies
npm install

# Jalankan database migration
cd apps/api && npx prisma migrate dev

# Seed data awal
node scripts/seed.js

# Jalankan backend
npm run dev --workspace=apps/api

# Jalankan frontend user (terminal baru)
npm run dev --workspace=apps/web-user

# Jalankan frontend admin (terminal baru)
npm run dev --workspace=apps/web-admin
```

### 5. Akses Aplikasi

| Layanan | URL |
|---------|-----|
| API Backend | http://localhost:3000 |
| Swagger Docs | http://localhost:3000/api-docs |
| Web User | http://localhost:5173 |
| Web Admin | http://localhost:5174 |

---

## 📄 Dokumentasi

| Dokumen | Deskripsi |
|---------|-----------|
| [Panduan Pengembangan](docs/PANDUAN_PENGEMBANGAN.md) | Konvensi kode, alur kerja, dan standar tim |
| [Arsitektur Sistem](docs/ARSITEKTUR.md) | Penjelasan mendalam arsitektur dan pola desain |
| [Setup Environment](docs/SETUP_ENVIRONMENT.md) | Panduan lengkap setup lingkungan pengembangan |
| [Panduan Kontribusi](docs/CONTRIBUTING.md) | Aturan kontribusi dan branching strategy |
| [Struktur Repository](PANDUAN/STRUKTUR_REPOSITORY) | Blueprint lengkap struktur folder |

---

## 🤝 Kontribusi

Lihat [CONTRIBUTING.md](docs/CONTRIBUTING.md) untuk panduan lengkap cara berkontribusi ke proyek ini.

---

## 👥 Tim

Proyek ini dikembangkan oleh tim TNI untuk keperluan manajemen satuan internal.

---

## 📜 Lisensi

Proyek ini bersifat internal dan rahasia. Dilarang mendistribusikan tanpa izin.
