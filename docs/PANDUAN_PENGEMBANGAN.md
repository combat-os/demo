# 📘 Panduan Pengembangan COMBAT

Dokumen ini adalah **panduan wajib** bagi seluruh anggota tim developer COMBAT. Baca dan pahami sebelum mulai berkontribusi.

---

## 📋 Daftar Isi

1. [Prinsip Dasar](#1-prinsip-dasar)
2. [Struktur Module Backend](#2-struktur-module-backend)
3. [Alur Data (Data Flow)](#3-alur-data-data-flow)
4. [Konvensi Penamaan](#4-konvensi-penamaan)
5. [Standar Penulisan Kode](#5-standar-penulisan-kode)
6. [Penanganan Error](#6-penanganan-error)
7. [Format Response API](#7-format-response-api)
8. [Validasi Input](#8-validasi-input)
9. [Testing](#9-testing)
10. [Aturan yang Dilarang](#10-aturan-yang-dilarang)

---

## 1. Prinsip Dasar

Proyek ini dibangun berdasarkan empat prinsip utama:

| Prinsip | Penjelasan |
|---------|-----------|
| **Domain-Based** | Setiap fitur dikelompokkan berdasarkan domain bisnis |
| **Layered Architecture** | Controller → Service → Repository (tidak boleh lompat layer) |
| **Separation of Concern** | Setiap folder/file hanya punya satu tanggung jawab |
| **Reusability** | Kode yang dipakai bersama diletakkan di `packages/shared/` |

---

## 2. Struktur Module Backend

Setiap domain/fitur di `apps/api/src/modules/` **wajib** mengikuti struktur ini:

```
modules/
└── [nama-domain]/
    ├── [domain].controller.js   ← Handle HTTP request/response
    ├── [domain].service.js      ← Business logic
    ├── [domain].repository.js   ← Akses database (via Prisma)
    ├── [domain].routes.js       ← Definisi endpoint & middleware
    ├── [domain].validation.js   ← Schema validasi input
    ├── [domain].mapper.js       ← Transform data (DTO)
    └── [domain].constants.js    ← Konstanta khusus domain
```

### Tanggung Jawab Tiap File

#### `[domain].routes.js`
- Mendaftarkan endpoint HTTP
- Memasang middleware (auth, role, validasi)
- **Tidak boleh** ada logic bisnis di sini

```js
// ✅ Benar
router.post('/login', validate(loginSchema), authController.login);

// ❌ Salah — jangan taruh logic di routes
router.post('/login', async (req, res) => {
  const user = await prisma.user.findFirst(...);
});
```

#### `[domain].controller.js`
- Menerima request, meneruskan ke service
- Memanggil formatter untuk response
- **Tidak boleh** akses database langsung

```js
// ✅ Benar
async login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    return res.success(result, 'Login berhasil');
  } catch (err) {
    next(err);
  }
}
```

#### `[domain].service.js`
- Berisi semua **business logic**
- Memanggil repository untuk akses data
- Tidak boleh langsung akses `prisma`

```js
// ✅ Benar
async login({ nrp, password }) {
  const user = await authRepository.findByNrp(nrp);
  if (!user) throw new AppError('USER_NOT_FOUND');
  const valid = await compareHash(password, user.password);
  if (!valid) throw new AppError('INVALID_CREDENTIALS');
  return generateToken(user);
}
```

#### `[domain].repository.js`
- **Satu-satunya** tempat akses Prisma/database
- Hanya operasi CRUD murni
- Tidak ada business logic

```js
// ✅ Benar
async findByNrp(nrp) {
  return prisma.user.findUnique({ where: { nrp } });
}
```

#### `[domain].validation.js`
- Schema validasi menggunakan Joi/Zod
- Digunakan oleh `validation.middleware.js`

#### `[domain].mapper.js`
- Transform data sebelum dikirim ke client
- Menghapus field sensitif (password, token, dll)

---

## 3. Alur Data (Data Flow)

```
HTTP Request
    │
    ▼
[routes.js]          → Daftarkan endpoint + pasang middleware
    │
    ▼
[middleware]         → auth → role → validation
    │
    ▼
[controller.js]      → Terima req, panggil service, kirim response
    │
    ▼
[service.js]         → Business logic, panggil repository
    │
    ▼
[repository.js]      → Akses database via Prisma
    │
    ▼
[Database]           → PostgreSQL
```

> ⚠️ **Wajib ikuti alur ini. Tidak boleh skip layer.**

---

## 4. Konvensi Penamaan

### File & Folder

| Tipe | Konvensi | Contoh |
|------|----------|--------|
| File JS | `kebab-case` | `auth.service.js` |
| Folder | `kebab-case` | `web-user/` |
| Variabel | `camelCase` | `userData` |
| Konstanta | `UPPER_SNAKE_CASE` | `MAX_LOGIN_ATTEMPT` |
| Class | `PascalCase` | `AppError` |
| Fungsi async | `camelCase` | `getUserById` |

### Endpoint API

| Method | Pattern | Contoh |
|--------|---------|--------|
| GET (list) | `/resource` | `GET /prajurit` |
| GET (single) | `/resource/:id` | `GET /prajurit/:id` |
| POST (create) | `/resource` | `POST /prajurit` |
| PUT (update) | `/resource/:id` | `PUT /prajurit/:id` |
| DELETE | `/resource/:id` | `DELETE /prajurit/:id` |
| POST (action) | `/resource/:id/action` | `POST /absensi/:id/kembali` |

### Prefix Versi API

Semua endpoint wajib menggunakan prefix versi:

```
/api/v1/auth/login
/api/v1/prajurit
/api/v1/admin/users
```

---

## 5. Standar Penulisan Kode

### Gunakan `async/await`, bukan callback

```js
// ✅ Benar
const user = await userRepository.findById(id);

// ❌ Salah
userRepository.findById(id).then(user => { ... });
```

### Selalu gunakan `try/catch` di controller

```js
// ✅ Benar
async getUser(req, res, next) {
  try {
    const user = await userService.getById(req.params.id);
    return res.success(user);
  } catch (err) {
    next(err); // Teruskan ke error middleware
  }
}
```

### Jangan hardcode konfigurasi

```js
// ✅ Benar
const { JWT_SECRET } = require('../config/env.config');

// ❌ Salah
const token = jwt.sign(payload, 'mysecretkey123');
```

### Import path harus konsisten

```js
// ✅ Gunakan path relatif yang jelas
const { AppError } = require('../../core/errors/app-error');
const prisma = require('../../config/database.config');
```

---

## 6. Penanganan Error

### Gunakan `AppError` untuk semua error yang diketahui

```js
// Di core/errors/app-error.js
class AppError extends Error {
  constructor(code, statusCode = 400) {
    super(code);
    this.code = code;
    this.statusCode = statusCode;
  }
}
```

### Error codes didefinisikan di `error-codes.js`

```js
// Di core/errors/error-codes.js
module.exports = {
  USER_NOT_FOUND: { code: 'USER_NOT_FOUND', statusCode: 404 },
  INVALID_CREDENTIALS: { code: 'INVALID_CREDENTIALS', statusCode: 401 },
  UNAUTHORIZED: { code: 'UNAUTHORIZED', statusCode: 403 },
  VALIDATION_ERROR: { code: 'VALIDATION_ERROR', statusCode: 422 },
};
```

### Error middleware menangani semua error

Semua error yang di-`next(err)` akan ditangani oleh `error.middleware.js` secara otomatis.

---

## 7. Format Response API

Semua response API **wajib** menggunakan format standar melalui `response.util.js`:

### Response Sukses

```json
{
  "success": true,
  "message": "Data berhasil diambil",
  "data": { ... },
  "meta": {
    "page": 1,
    "total": 100
  }
}
```

### Response Error

```json
{
  "success": false,
  "message": "User tidak ditemukan",
  "code": "USER_NOT_FOUND"
}
```

> Gunakan helper `res.success()` dan `res.error()` dari `response.util.js`.

---

## 8. Validasi Input

Validasi request **wajib** dilakukan sebelum masuk ke controller, menggunakan `validation.middleware.js`.

```js
// Di routes
router.post('/login', validate(loginSchema), authController.login);

// Di validation.js
const loginSchema = Joi.object({
  nrp: Joi.string().required(),
  password: Joi.string().min(6).required(),
});
```

> Jangan validasi manual di controller atau service.

---

## 9. Testing

### Struktur Test

```
tests/
├── unit/           → Test fungsi/service terisolasi
│   └── auth.service.test.js
└── integration/    → Test endpoint API end-to-end
    └── auth.routes.test.js
```

### Aturan Testing

- Setiap service **wajib** punya unit test
- Setiap endpoint **wajib** punya integration test
- Mock database di unit test, gunakan test DB di integration test
- Jalankan test sebelum push: `npm test`

### Contoh Unit Test

```js
describe('AuthService.login', () => {
  it('harus melempar error jika NRP tidak ditemukan', async () => {
    mockRepository.findByNrp.mockResolvedValue(null);
    await expect(authService.login({ nrp: '123', password: 'abc' }))
      .rejects.toThrow('USER_NOT_FOUND');
  });
});
```

---

## 10. Aturan yang Dilarang

### ❌ DILARANG

| Larangan | Alasan |
|----------|--------|
| Akses `prisma` langsung di controller/service | Melanggar layered architecture |
| Taruh business logic di routes | Melanggar separation of concern |
| Buat file `helper.js` atau `utils.js` sembarangan | Masukkan ke `utils/` atau `packages/shared/` |
| Hardcode nilai konfigurasi | Gunakan `config/env.config.js` |
| Skip validasi input | Wajib gunakan validation middleware |
| Commit langsung ke `main`/`develop` | Wajib lewat Pull Request |
| Push kode tanpa test lulus | Jalankan `npm test` terlebih dahulu |

### ✅ WAJIB

- Gunakan `repository` untuk semua operasi database
- Gunakan `AppError` dengan error code yang sesuai
- Format response menggunakan `response.util.js`
- Naming file dan variabel konsisten sesuai konvensi
- Setiap fitur baru wajib disertai test
- Buat PR dan minta review sebelum merge

---

*Dokumen ini wajib diperbarui jika ada perubahan standar yang disepakati tim.*
