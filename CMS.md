# Panduan Admin (CMS)

Website ini punya panel admin agar berita, kegiatan, galeri, data kepala sekolah dan guru, informasi kontak, isi halaman **Beranda**, **Profil**, **PPDB**, serta **logo sekolah dan angka siswa aktif/rombongan belajar** bisa diperbarui tanpa mengedit HTML. Semua isi disimpan sebagai file JSON di folder `content/`, lalu situs membacanya saat dibuka.

> **Penting soal password.** Panel admin **tidak memakai password `sdnapkii2`**. CMS berbasis Git harus menulis ke repositori GitHub, jadi login memakai akun GitHub/Turbo atau tautan email. Password `sdnapkii2` lemah dan sudah pernah ditulis di percakapan, sehingga **jangan** dipakai untuk admin dan **jangan** disimpan di file situs (semua file di sini bisa dibaca publik). Gunakan password baru yang kuat + verifikasi dua langkah (2FA).

Ada dua pilihan admin. **Pilih salah satu saja** — keduanya mengedit file JSON yang sama.

| | Opsi A — Pages CMS | Opsi B — Decap CMS |
| --- | --- | --- |
| Alamat admin | `https://app.pagescms.org` | `https://sdnapkii2.netlify.app/admin/` |
| Bahasa | Inggris (label kolom tetap Indonesia) | Indonesia |
| Login | Akun GitHub | Akun Decap Turbo |
| Mengundang guru lain | Gratis, lewat email (tanpa akun GitHub) | Gratis hanya 1 akun; beberapa akun perlu paket Pro |
| Server tambahan | Tidak ada | Tidak ada (auth diurus Turbo) |
| Cocok untuk | Sekolah yang ingin beberapa guru ikut mengedit | Sekolah yang ingin tampilan admin berbahasa Indonesia |

**Rekomendasi:** mulai dengan **Opsi A (Pages CMS)** karena paling mudah dan bisa mengundang beberapa guru tanpa biaya. Opsi B tetap tersedia di folder `admin/` jika tampilan berbahasa Indonesia lebih penting.

---

## Sebelum memilih: situs harus ada di GitHub

Kedua opsi membutuhkan repositori GitHub karena CMS menyimpan perubahan sebagai commit. Situs membaca `content/*.json` langsung dari repositori GitHub, jadi perubahan konten tampil tanpa menunggu deploy ulang. Repositori harus **publik** agar situs dapat membacanya tanpa token rahasia.

1. Buat akun GitHub atas nama sekolah (gunakan email resmi sekolah).
2. Buat repositori baru, misalnya `website-sekolah` (boleh publik atau privat).
3. Unggah **isi** folder `website-sekolah` sebagai root repositori — bukan foldernya. Pastikan `index.html` berada di halaman utama repositori.
4. Di Netlify: **Add new site → Import an existing project → GitHub**, pilih repositori tersebut.
5. Isi pengaturan deploy:
   - **Build command:** kosongkan
   - **Publish directory:** `.`
   - **Branch:** `main`
6. Setelah deploy selesai, buka **Site configuration → Site details → Change site name** dan pakai `sdnanjirpasarkotaii2` (atau sesuaikan domain dengan `php tools/set-domain.php`).

Setiap kali CMS menyimpan perubahan, GitHub mendapat commit baru. Situs membaca konten dari GitHub dengan cache maksimal ±1 menit, sehingga perubahan tampil tanpa menunggu deploy Netlify. Perubahan pada HTML, CSS, atau JavaScript tetap perlu deploy ulang.

---

## Opsi A — Pages CMS (disarankan)

### 1. Aktifkan

File `.pages.yml` sudah disiapkan di root repositori. Tidak ada yang perlu diubah.

### 2. Hubungkan repositori

1. Buka [app.pagescms.org](https://app.pagescms.org) dan **Sign in with GitHub**.
2. Pilih **Open a project** → pasang **Pages CMS GitHub App** pada akun/organisasi sekolah.
3. Pilih repositori `website-sekolah`.
4. Jika `.pages.yml` terbaca, menu **Berita**, **Kegiatan**, **Galeri**, **Kepala Sekolah & Guru**, **Kontak**, **Beranda**, **Profil Sekolah**, **PPDB**, dan **Identitas & Logo Sekolah** akan muncul di sidebar.

### 3. Undang guru/operator

1. Buka proyek → **Collaborators** → **Invite collaborator**.
2. Masukkan email guru/operator, kirim undangan.
3. Mereka membuka tautan di email, masuk dengan alamat email tersebut, lalu bisa mengedit tanpa akun GitHub.

### 4. Mengedit

- **Berita:** tambah/edit item, isi judul, tanggal, kategori, ringkasan, isi, gambar, dan tandai satu berita utama.
- **Kegiatan:** tambah/edit kegiatan beserta kategori dan info tambahan (jadwal, peserta, lokasi).
- **Galeri:** tambah/edit momen, keterangan, kategori, dan gambar.
- **Kepala Sekolah & Guru:** ganti nama/jabatan kepala sekolah, lalu tambah, urutkan, atau hapus guru dan tenaga kependidikan. Perubahan otomatis tampil di halaman Beranda (sambutan) dan Profil (bagan organisasi + kartu guru).
- **Kontak:** ubah alamat, telepon, WhatsApp, email, jam layanan, lokasi peta, dan **URL penerima formulir** (Google Apps Script). Perubahan tampil di halaman Kontak serta header/footer semua halaman.
- **Beranda:** ubah teks info berjalan, judul/deskripsi pembuka, tombol, keunggulan, sambutan kepala sekolah, statistik, program, dan ajakan PPDB.
- **Profil Sekolah:** ubah pembuka halaman, sekilas sekolah, fakta singkat, sejarah/linimasa, visi & misi, struktur organisasi, fasilitas, prestasi, dan ajakan.
- **PPDB:** ubah info singkat, alur pendaftaran, syarat, jadwal, teks formulir, pertanyaan umum (FAQ), dan ajakan. Nomor telepon/WhatsApp/jam panitia mengikuti menu **Kontak**.
- **Identitas & Logo Sekolah:** unggah/ganti logo sekolah (berlaku di header, footer, favicon, dan halaman 404 di semua halaman), ubah nama sekolah, serta atur **jumlah siswa aktif** dan **jumlah rombongan belajar**. Kedua angka ini otomatis menyinkronkan kartu di pembuka Beranda dan kotak statistik Beranda.
- Tombol simpan membuat satu commit. Perubahan tampil di situs setelah ±1 menit (muat ulang halaman).

> Catatan: antarmuka Pages CMS berbahasa Inggris, tetapi nama kolom yang tampil sudah berbahasa Indonesia. Jika ingin antarmuka Indonesia, gunakan Opsi B.

---

## Opsi B — Decap CMS + Decap Turbo

Panel ada di `/admin/` dan memakai Decap CMS. Login diurus **Decap Turbo** (paket gratis: 1 situs + 1 akun admin). Tidak perlu membuat server OAuth sendiri.

### 1. Buat akun Turbo

1. Buka [turbo.decapcms.org/signup](https://turbo.decapcms.org/signup).
2. Daftar dengan email sekolah dan password kuat (boleh juga dengan GitHub/Google).
3. Aktifkan 2FA pada akun email/GitHub yang dipakai.

### 2. Hubungkan GitHub dan buat situs

1. Di Turbo, buka **Git connection** → pasang **Turbo GitHub App** pada repositori sekolah.
2. Buka **Sites → Create site**, lalu isi:
   - **Git provider:** GitHub
   - **Repo:** `username/website-sekolah`
   - **Branch:** `main`
   - **Config path:** `admin/config.yml`
   - **Admin interface URL:**
     ```
     https://sdnapkii2.netlify.app/admin/
     ```
     Tambahkan juga alamat domain resmi nanti, satu per baris.
3. Setelah situs dibuat, buka tab **Overview** dan salin **Site ID** (berupa UUID).

### 3. Pasang Site ID

Buka `admin/config.yml`, ganti:

```yaml
backend:
  name: turbo-github
  turbo_site_id: GANTI-SITE-ID
```

dengan Site ID dari Turbo, lalu commit. Muat ulang situs setelah ±1 menit.

### 4. Masuk dan mengedit

1. Buka `https://sdnapkii2.netlify.app/admin/`.
2. Klik **Login with Turbo**, masuk dengan akun tadi.
3. Pilih **Berita**, **Kegiatan**, **Galeri**, **Kepala Sekolah & Guru**, **Kontak**, **Beranda**, **Profil Sekolah**, **PPDB**, atau **Identitas & Logo Sekolah**, edit, lalu **Publish**.
4. Perubahan masuk ke GitHub dan tampil di situs setelah ±1 menit.

### Batas paket gratis

Paket gratis Turbo hanya **1 situs + 1 akun**. Jika beberapa guru perlu login masing-masing, gunakan Opsi A (Pages CMS) atau pertimbangkan paket Pro Turbo.

---

## Yang bisa dan belum bisa diedit lewat CMS

| Bagian | Cara mengedit |
| --- | --- |
| Berita | CMS → `content/berita.json` |
| Kegiatan | CMS → `content/kegiatan.json` |
| Galeri | CMS → `content/galeri.json` |
| Kepala sekolah, guru & tenaga kependidikan | CMS → `content/guru.json` |
| Alamat, telepon, WhatsApp, email, jam layanan, peta, URL penerima formulir | CMS → `content/kontak.json` |
| Isi Beranda (pembuka, keunggulan, sambutan, statistik, program, ajakan) | CMS → `content/beranda.json` |
| Isi Profil (sekilas, sejarah, visi misi, struktur, fasilitas, prestasi) | CMS → `content/profil.json` |
| Isi PPDB (info, alur, syarat, jadwal, formulir, FAQ) | CMS → `content/ppdb.json` |
| Logo sekolah, nama sekolah, jumlah siswa aktif & rombongan belajar | CMS → `content/identitas.json` (menu **Identitas & Logo Sekolah**) |
| Menu, warna, footer | HTML/CSS (`assets/css/style.css`, semua file `.html`) |

Untuk mengubah teks halaman non-CMS, edit file HTML terkait. Blok header/footer diulang di setiap halaman, jadi jika mengubah menu, ubah di semua file.

---

## Gambar

- Unggahan CMS disimpan di `assets/img/uploads/`.
- Gunakan JPG/WebP/PNG, lebar sekitar 1200 px, ukuran < 300 KB agar situs tetap cepat.
- Jika sebuah item tidak punya gambar, kartu memakai warna tema (`thumb--1` sampai `thumb--6`) dan ilustrasi bawaan.
- Gambar SVG bawaan adalah ilustrasi pengganti, bukan foto asli sekolah.

---

## Pratinjau lokal

- **Klik dua kali `index.html` (`file://`):** situs memakai konten statis yang tertanam di HTML. Perubahan CMS **tidak** akan terlihat di sini.
- **Ingin melihat hasil JSON:** jalankan dari folder `website-sekolah`:

  ```bash
  php -S 127.0.0.1:8767 -t .
  ```

  lalu buka `http://127.0.0.1:8767`. Halaman Beranda, Profil, PPDB, Berita, Kegiatan, dan Galeri akan membaca `content/*.json`, termasuk nama kepala sekolah di Beranda.

Jika JavaScript dimatikan atau JSON gagal dimuat, situs otomatis kembali memakai konten statis di HTML — halaman tetap tampil.

---

## Alur publikasi

```
Admin (Pages CMS / Decap)
        │ simpan
        ▼
GitHub (commit ke content/*.json + gambar)
        │ dibaca langsung (cache ±1 menit)
        ▼
Situs diperbarui (muat ulang / Ctrl+F5 jika masih terlihat lama)
```

---

## Jika ada masalah

| Gejala | Penyebab & solusi |
| --- | --- |
| Muncul halaman **Login Redirect** Netlify | Situs dilindungi **Netlify Edge Access** (password situs). Masukkan password situs tersebut, atau matikan proteksi di Netlify bila ingin situs publik. Password ini hanya untuk membuka situs, bukan untuk mengedit. |
| `/admin/` kosong atau layar putih | CDN Decap diblokir/jaringan lambat. Muat ulang; coba jaringan lain. Pastikan `admin/config.yml` valid. |
| Login Turbo gagal | `turbo_site_id` salah, atau Admin interface URL di Turbo tidak sama dengan alamat asal situs. Perbaiki di dashboard Turbo. |
| Config error di Turbo | **Config path** harus `admin/config.yml` dan file itu harus ada di branch `main`. |
| Pages CMS tidak menampilkan menu | `.pages.yml` harus berada di **root repositori**. Cek juga tab **Configuration** untuk pesan validasi. |
| Simpan berhasil tetapi situs belum berubah | Tunggu ±1 menit, lalu muat ulang dengan Ctrl+F5. Pastikan repositori GitHub masih publik. |
| Gambar tidak muncul | Pastikan file ada di `assets/img/uploads/` dan path di JSON diawali `assets/img/uploads/`. |
| Perubahan tidak terlihat saat buka `file://` | Normal. Konten dinamis hanya dimuat lewat server/ hosting. |

---

## Keamanan

- Jangan menaruh password di `admin/config.yml`, JavaScript, atau file lain di folder situs — semuanya dapat dibaca publik.
- Aktifkan 2FA pada akun GitHub, Netlify, dan Turbo/Pages CMS.
- Beri akses hanya kepada guru/operator yang membutuhkan.
- Jika ada akun yang tidak lagi bertugas, cabut aksesnya di GitHub/Pages CMS/Turbo.
- Beri akses Spreadsheet pengumpulan formulir hanya kepada panitia; jangan jadikan publik.

---

## Mengumpulkan data formulir PPDB & Kontak (Google Sheets)

Kedua formulir memakai satu **Google Apps Script Web App** yang menulis ke dua tab
(`PPDB` dan `Kontak`) dalam satu Google Spreadsheet, lalu mengirim notifikasi email
ke panitia. Kode siap pakai ada di `PengumpulanFormulir.gs`.

**Pemasangan sekali saja:**

1. Buat Spreadsheet baru di Google Sheets (atau biarkan kosong agar dibuat otomatis).
2. Buka https://script.google.com → **New project**, tempel isi `PengumpulanFormulir.gs`.
3. Isi `SPREADSHEET_ID` (ambil dari URL Spreadsheet: `/d/ID_INI/edit`) dan
   `NOTIFY_EMAIL` (default: email sekolah).
   - Jika `SPREADSHEET_ID` dibiarkan kosong: pilih fungsi `setup()` di editor,
     klik **Run**, izinkan akses, lalu salin ID yang muncul di **Logs** ke variabel itu.
   - Jalankan `setup()` juga untuk memastikan tab `PPDB`, `Kontak`, dan baris judul ada.
4. Klik **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
   - Klik **Deploy**, lalu salin **Web app URL** (`https://script.google.com/macros/s/.../exec`).
5. Buka CMS → menu **Kontak** → isi **URL penerima formulir** (`urlFormulir`)
   dengan Web app URL tersebut, lalu simpan. Berlaku untuk formulir PPDB **dan** Kontak.
6. Uji: buka Web app URL di browser (harus muncul `{"ok":true,...}`), lalu isi
   formulir di halaman PPDB/Kontak dan cek baris baru di Spreadsheet serta email notifikasi.

**Catatan:**
- Selama `urlFormulir` kosong, tombol kirim menampilkan pesan "belum diaktifkan"
  dan tidak mengirim data palsu.
- Formulir mengirim `POST` dengan `Content-Type: text/plain` (tanpa preflight CORS)
  dan membaca balasan JSON `{ok:true}` dari Apps Script; jika Apps Script gagal
  menyimpan, pengguna melihat pesan gagal dan isian tidak dihapus. Detail error
  bisa dicek di **Executions / Logs** editor Apps Script.
- Bila URL Web App diganti (deployment baru), cukup ubah `urlFormulir` di CMS.
