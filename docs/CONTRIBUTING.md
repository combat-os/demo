# 🤝 Panduan Kontribusi

Terima kasih telah berkontribusi pada proyek COMBAT. Dokumen ini menjelaskan alur kerja dan aturan yang **wajib** diikuti oleh seluruh anggota tim.

---

## 📋 Daftar Isi

1. [Branching Strategy](#1-branching-strategy)
2. [Alur Kerja Pengembangan](#2-alur-kerja-pengembangan)
3. [Konvensi Commit Message](#3-konvensi-commit-message)
4. [Pull Request](#4-pull-request)
5. [Code Review](#5-code-review)
6. [Aturan Merge](#6-aturan-merge)

---

## 1. Branching Strategy

Proyek ini menggunakan **Git Flow** yang disederhanakan:

```
main
  └── develop
        ├── feature/nama-fitur
        ├── fix/nama-bug
        └── hotfix/nama-perbaikan-darurat
```

### Deskripsi Branch

| Branch | Tujuan | Deploy ke |
|--------|--------|-----------|
| `main` | Kode production yang stabil | Production server |
| `develop` | Branch integrasi semua fitur | Staging server |
| `feature/*` | Pengembangan fitur baru | — |
| `fix/*` | Perbaikan bug | — |
| `hotfix/*` | Perbaikan darurat di production | Production (langsung ke main) |

### Aturan Branch

- ❌ **Dilarang** commit langsung ke `main` atau `develop`
- ✅ Semua perubahan harus melalui **Pull Request**
- ✅ Branch fitur dibuat dari `develop`
- ✅ Hotfix dibuat dari `main`

---

## 2. Alur Kerja Pengembangan

### Membuat Fitur Baru

```bash
# 1. Pastikan develop lokal up-to-date
git checkout develop
git pull origin develop

# 2. Buat branch fitur baru
git checkout -b feature/nama-fitur-singkat

# 3. Kerjakan fitur...
# ... tulis kode, tambah test ...

# 4. Commit secara bertahap
git add .
git commit -m "feat(prajurit): tambah endpoint absensi keluar"

# 5. Push branch ke remote
git push origin feature/nama-fitur-singkat

# 6. Buat Pull Request ke develop di GitHub
```

### Memperbaiki Bug

```bash
# 1. Buat branch fix dari develop
git checkout develop
git pull origin develop
git checkout -b fix/nama-bug

# 2. Perbaiki bug dan tambah test
# 3. Commit dan push
git commit -m "fix(auth): perbaiki validasi token expired"
git push origin fix/nama-bug

# 4. Buat Pull Request ke develop
```

### Hotfix (Darurat)

```bash
# 1. Buat hotfix branch dari main
git checkout main
git pull origin main
git checkout -b hotfix/deskripsi-singkat

# 2. Perbaiki, commit, push
git commit -m "hotfix: perbaiki crash saat login NRP kosong"
git push origin hotfix/deskripsi-singkat

# 3. Buat PR ke BOTH main DAN develop
```

---

## 3. Konvensi Commit Message

Gunakan format **Conventional Commits**:

```
<type>(<scope>): <deskripsi singkat>

[body opsional]

[footer opsional]
```

### Tipe Commit

| Type | Kapan Digunakan |
|------|----------------|
| `feat` | Fitur baru |
| `fix` | Perbaikan bug |
| `docs` | Perubahan dokumentasi |
| `style` | Format kode (bukan logic) |
| `refactor` | Refactor tanpa tambah fitur/fix |
| `test` | Tambah atau ubah test |
| `chore` | Update dependency, config, dll |
| `hotfix` | Perbaikan darurat production |

### Scope (opsional tapi direkomendasikan)

Gunakan nama module: `auth`, `user`, `prajurit`, `admin`, `api`, `web-user`, `web-admin`, `shared`

### Contoh Commit Message yang Benar

```bash
# ✅ Fitur baru
git commit -m "feat(prajurit): tambah API absensi keluar satuan"

# ✅ Perbaikan bug
git commit -m "fix(auth): perbaiki refresh token tidak diperbarui"

# ✅ Dokumentasi
git commit -m "docs: perbarui panduan setup environment"

# ✅ Refactor
git commit -m "refactor(user): pisahkan logic validasi ke file terpisah"

# ✅ Test
git commit -m "test(auth): tambah unit test untuk AuthService.login"

# ✅ Chore
git commit -m "chore: update dependensi prisma ke versi 5.x"
```

### Contoh Commit Message yang Salah

```bash
# ❌ Tidak deskriptif
git commit -m "update"
git commit -m "fix bug"
git commit -m "WIP"

# ❌ Terlalu panjang di subject
git commit -m "feat: tambah fitur absensi keluar dan kembali untuk semua prajurit dengan validasi NRP dan tanda tangan digital"
```

---

## 4. Pull Request

### Sebelum Membuat PR

Pastikan sudah:
- [ ] Semua test lulus: `npm test`
- [ ] Tidak ada error lint: `npm run lint`
- [ ] Kode sudah direview sendiri (*self-review*)
- [ ] Branch sudah di-update dengan branch target (rebase/merge dari develop)

### Judul PR

Gunakan format sama seperti commit message:

```
feat(prajurit): tambah endpoint absensi keluar satuan
fix(auth): perbaiki validasi JWT expired
```

### Template Deskripsi PR

```markdown
## 📋 Deskripsi
[Jelaskan singkat apa yang dilakukan PR ini]

## 🔄 Jenis Perubahan
- [ ] Fitur baru (feat)
- [ ] Perbaikan bug (fix)
- [ ] Refactor
- [ ] Dokumentasi
- [ ] Lainnya: ___

## ✅ Checklist
- [ ] Kode sudah mengikuti konvensi tim
- [ ] Test sudah ditambahkan/diperbarui
- [ ] Semua test lulus
- [ ] Dokumentasi sudah diperbarui (jika perlu)
- [ ] Tidak ada data sensitif di kode

## 📸 Screenshot (jika ada perubahan UI)

## 🔗 Issue Terkait
Closes #[nomor issue]
```

---

## 5. Code Review

### Reviewer

Setiap PR membutuhkan **minimal 1 approval** dari reviewer sebelum bisa di-merge.

### Yang Diperiksa Reviewer

- ✅ Kode mengikuti standar dan konvensi tim
- ✅ Tidak ada logic di luar layer yang seharusnya
- ✅ Error handling sudah benar
- ✅ Test sudah mencakup kasus yang relevan
- ✅ Tidak ada security vulnerability
- ✅ Performa tidak terdampak negatif

### Etika Review

- **Reviewer**: Berikan feedback yang konstruktif dan spesifik
- **Author**: Jangan anggap feedback sebagai serangan personal
- Gunakan komentar `nit:` untuk masukan minor yang tidak blocking
- Jika tidak setuju, diskusikan dengan respect

### Contoh Komentar Review yang Baik

```
✅ "Sebaiknya tambah validasi jika `nrp` kosong di baris ini, 
   karena bisa menyebabkan crash jika data tidak lengkap."

nit: "Nama variabel `d` kurang deskriptif, mungkin `absensiData` lebih jelas?"

❌ "Kode ini jelek, kenapa ditulis begini?"
```

---

## 6. Aturan Merge

### Merge ke `develop`

- Minimal 1 approval dari reviewer
- Semua CI checks lulus (lint, test, build)
- Tidak ada conflict

### Merge ke `main`

- Minimal 2 approval (termasuk lead developer)
- Semua CI checks lulus
- Sudah ditest di staging
- Tidak ada conflict

### Strategi Merge

- **Squash and Merge** — untuk feature branch (agar history bersih)
- **Merge Commit** — untuk hotfix (agar ada audit trail jelas)
- **Rebase** — tidak digunakan untuk branch shared

---

## 📝 Catatan Penting

- Jangan merge PR sendiri (kecuali darurat dengan notifikasi tim)
- Hapus branch setelah PR di-merge
- Sync branch lokal setelah merge: `git pull origin develop`
- Jika ada konflik, selesaikan di branch kamu sebelum minta review

---

*Panduan ini berlaku untuk semua anggota tim tanpa terkecuali.*
