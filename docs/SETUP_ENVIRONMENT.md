# ⚙️ Panduan Setup Lingkungan Pengembangan

Panduan ini menjelaskan cara menyiapkan lingkungan pengembangan lokal untuk proyek COMBAT dari nol.

---

## 📋 Prasyarat

Pastikan software berikut sudah terinstall sebelum memulai:

| Software | Versi Minimum | Link Download |
|----------|--------------|---------------|
| Node.js | v18.x LTS | https://nodejs.org |
| npm | v9.x | (bundled dengan Node.js) |
| Docker | v24.x | https://www.docker.com |
| Docker Compose | v2.x | (bundled dengan Docker Desktop) |
| Git | v2.x | https://git-scm.com |
| VS Code | Terbaru | https://code.visualstudio.com |

### Cek versi yang terinstall

```bash
node --version     # v18.x.x
npm --version      # 9.x.x
docker --version   # Docker version 24.x.x
git --version      # git version 2.x.x
```

---

## 🚀 Setup Pertama Kali

### Langkah 1: Clone Repository

```bash
git clone https://github.com/maulana92-cmd/COMBAT.git
cd COMBAT
```

### Langkah 2: Konfigurasi Environment Variables

```bash
# Salin template environment
cp .env.example .env

# Edit file .env
nano .env   # atau buka di VS Code: code .env
```

Isi minimal yang perlu dikonfigurasi:

```env
# Database
DATABASE_URL="postgresql://combat_user:combat_pass@localhost:5432/combat_db"

# JWT
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters
JWT_REFRESH_SECRET=your-super-secret-refresh-key-minimum-32

# Redis
REDIS_URL=redis://localhost:6379

# App
NODE_ENV=development
PORT=3000
```

> Lihat [.env.example](../.env.example) untuk daftar lengkap variabel yang tersedia.

### Langkah 3: Install Dependencies

```bash
# Install semua dependencies (root + semua workspaces)
npm install
```

---

## 🐳 Cara A: Jalankan dengan Docker (Direkomendasikan)

Cara termudah — semua service dijalankan otomatis oleh Docker.

```bash
# Build dan jalankan semua service
docker-compose up --build

# Atau jalankan di background
docker-compose up --build -d
```

### Service yang berjalan:

| Service | URL | Keterangan |
|---------|-----|-----------|
| API Backend | http://localhost:3000 | Node.js REST API |
| Swagger Docs | http://localhost:3000/api-docs | Dokumentasi API |
| Web User | http://localhost:5173 | Aplikasi Prajurit |
| Web Admin | http://localhost:5174 | Aplikasi Admin |
| PostgreSQL | localhost:5432 | Database |
| Redis | localhost:6379 | Cache |

### Menjalankan database migration

```bash
# Setelah docker-compose up berjalan
docker-compose exec api npx prisma migrate dev
docker-compose exec api node scripts/seed.js
```

### Perintah Docker berguna

```bash
# Lihat log semua service
docker-compose logs -f

# Lihat log service tertentu
docker-compose logs -f api

# Stop semua service
docker-compose down

# Stop dan hapus data (volume)
docker-compose down -v

# Restart service tertentu
docker-compose restart api
```

---

## 💻 Cara B: Jalankan Manual (Tanpa Docker)

Gunakan cara ini jika ingin lebih kontrol atau debugging lebih mudah.

### Langkah 1: Siapkan PostgreSQL

Install dan jalankan PostgreSQL secara lokal, lalu buat database:

```sql
CREATE USER combat_user WITH PASSWORD 'combat_pass';
CREATE DATABASE combat_db OWNER combat_user;
GRANT ALL PRIVILEGES ON DATABASE combat_db TO combat_user;
```

### Langkah 2: Siapkan Redis

Install dan jalankan Redis:

```bash
# macOS
brew install redis && brew services start redis

# Ubuntu/Debian
sudo apt install redis-server && sudo systemctl start redis

# Windows: gunakan WSL atau Docker untuk Redis saja
docker run -d -p 6379:6379 redis:alpine
```

### Langkah 3: Setup dan Jalankan Backend

```bash
cd apps/api

# Install dependencies (jika belum)
npm install

# Jalankan database migration
npx prisma migrate dev

# Seed data awal (opsional)
node scripts/seed.js

# Jalankan server development
npm run dev
```

Backend tersedia di: http://localhost:3000

### Langkah 4: Jalankan Frontend (Terminal Baru)

**Web User:**
```bash
cd apps/web-user
npm install
npm run dev
```
Tersedia di: http://localhost:5173

**Web Admin:**
```bash
cd apps/web-admin
npm install
npm run dev
```
Tersedia di: http://localhost:5174

---

## 🗄️ Manajemen Database

### Prisma Commands

```bash
# Masuk ke folder api
cd apps/api

# Buat migration baru setelah ubah schema.prisma
npx prisma migrate dev --name nama_migration

# Apply migration ke database (production)
npx prisma migrate deploy

# Reset database (hapus semua data!)
npx prisma migrate reset

# Buka Prisma Studio (GUI database)
npx prisma studio

# Generate Prisma Client setelah ubah schema
npx prisma generate
```

### Seed Data

```bash
# Jalankan seed data awal
cd apps/api
node scripts/seed.js
```

Seed akan membuat:
- 1 akun admin default
- Beberapa data prajurit contoh

**Kredensial admin default:**
```
NRP: ADMIN001
Password: Admin@123
```

> ⚠️ Ubah password admin segera setelah login pertama kali!

---

## 🧪 Menjalankan Tests

```bash
# Jalankan semua test
npm test

# Test backend saja
npm test --workspace=apps/api

# Test dengan coverage
cd apps/api && npm run test:coverage

# Watch mode (otomatis re-run saat file berubah)
cd apps/api && npm run test:watch
```

---

## 🔍 VS Code Extensions yang Direkomendasikan

Install extension berikut untuk produktivitas optimal:

```json
// .vscode/extensions.json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "Prisma.prisma",
    "bradlc.vscode-tailwindcss",
    "ms-azuretools.vscode-docker",
    "humao.rest-client",
    "streetsidesoftware.code-spell-checker"
  ]
}
```

---

## 🐛 Troubleshooting

### Error: `Cannot connect to database`

1. Pastikan PostgreSQL berjalan: `pg_isready` atau `docker ps`
2. Cek `DATABASE_URL` di file `.env`
3. Pastikan user dan database sudah dibuat

### Error: `Port 3000 already in use`

```bash
# Temukan proses yang menggunakan port 3000
lsof -i :3000

# Kill proses
kill -9 <PID>
```

### Error: `Prisma Client not generated`

```bash
cd apps/api
npx prisma generate
```

### Error: `Module not found`

```bash
# Pastikan semua dependencies terinstall
npm install

# Clear cache dan install ulang
rm -rf node_modules
npm install
```

### Docker: `Permission denied`

```bash
# Linux: tambahkan user ke group docker
sudo usermod -aG docker $USER
# Logout dan login kembali
```

---

## 📞 Butuh Bantuan?

Jika mengalami masalah yang tidak ada di panduan ini:
1. Cek [dokumentasi Prisma](https://www.prisma.io/docs)
2. Hubungi lead developer tim
3. Buat issue di repository dengan label `help wanted`
