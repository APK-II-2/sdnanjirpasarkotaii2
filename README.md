# Website SD Negeri Anjir Pasar Kota II.2

Website resmi sekolah statis (HTML, CSS, JavaScript murni) — tanpa framework, tanpa proses build, dan tanpa dependensi. Cukup buka `index.html` di browser. Berita, kegiatan, dan galeri dapat diperbarui lewat panel admin berbasis Git (CMS) tanpa mengedit HTML.

## Halaman

| File | Isi |
| --- | --- |
| `index.html` | Beranda: hero, keunggulan, sambutan kepala sekolah, statistik, berita terbaru, program, galeri, ajakan PPDB |
| `profil.html` | Sejarah, visi & misi, struktur organisasi, data guru, fasilitas, akreditasi & prestasi |
| `kegiatan.html` | Kegiatan akademik, ekstrakurikuler, keagamaan, sosial + filter, agenda, jadwal ekskul |
| `berita.html` | Berita utama, arsip berita + filter kategori, artikel dibuka dalam modal |
| `galeri.html` | Galeri 11 momen dengan filter dan lightbox |
| `ppdb.html` | Info PPDB, alur, syarat, jadwal, formulir, FAQ |
| `kontak.html` | Alamat, telepon, email, jam layanan, peta, formulir pesan |

## Menjalankan

- **Paling mudah:** klik dua kali `index.html`.
- **Disarankan (agar peta & font tampil optimal):** jalankan server lokal, misalnya
  `php -S 127.0.0.1:8080 -t .` di folder ini, lalu buka `http://localhost:8080`.
- Website juga bisa langsung diunggah ke hosting statis seperti GitHub Pages, Netlify, Vercel, atau cPanel.

## Domain & publikasi

Situs ini sudah diarahkan ke alamat gratis Netlify: **`https://sdnapkii2.netlify.app`** (tercatat pada `canonical` di `index.html`). Panduan lengkap ada di **[DOMAIN.md](DOMAIN.md)**.

1. Buka [app.netlify.com/drop](https://app.netlify.com/drop), lalu tarik folder `website-sekolah` ke sana.
2. Di Netlify, buka **Site configuration → Site details → Change site name** dan pakai `sdnanjirpasarkotaii2`. Kalau nama itu sudah dipakai, pilih nama lain lalu perbarui domain:
   ```bash
   php tools/set-domain.php nama-baru.netlify.app --no-cname
   ```
3. Unggah ulang folder setelah mengganti domain.
4. Saat domain resmi sudah dibeli, jalankan `php tools/set-domain.php domainsekolah.sch.id` (tanpa `--no-cname`) lalu arahkan DNS ke hosting.

File `_headers` (header & cache untuk Netlify), `.htaccess` (untuk Apache/cPanel), dan `404.html` sudah disiapkan. File `CNAME` hanya dibuat bila memakai GitHub Pages atau domain kustom. Folder `tools/` tidak perlu diunggah ke hosting.

> **Catatan:** pendaftaran/pembelian domain harus dilakukan sendiri oleh pihak sekolah. File di sini hanya menyiapkan konfigurasi teknisnya.

## Admin / CMS

Berita, kegiatan, dan galeri bisa diedit lewat panel admin. Isinya tersimpan sebagai JSON di `content/`, sehingga situs tetap statis dan cepat.

- **Paling mudah — Pages CMS:** hubungkan repositori GitHub ke [app.pagescms.org](https://app.pagescms.org), lalu edit. Bisa mengundang guru lewat email tanpa akun GitHub. Konfigurasi ada di `.pages.yml`.
- **Tampilan Indonesia — Decap CMS:** panel ada di `/admin/` dan login memakai [Decap Turbo](https://turbo.decapcms.org) (gratis 1 situs + 1 akun). Konfigurasi ada di `admin/config.yml`.

Panduan langkah demi langkah, termasuk cara memasang Site ID Turbo, mengundang editor, dan mengunggah foto, ada di **[CMS.md](CMS.md)**.

> **Soal password:** admin memakai login GitHub/Turbo atau tautan email, bukan password `sdnapkii2`. Password tersebut lemah dan tidak boleh disimpan di file situs. Gunakan password baru yang kuat + 2FA.

Konten statis di HTML tetap dipertahankan sebagai cadangan saat situs dibuka lewat `file://` atau saat JavaScript/JSON gagal dimuat. Karena itu, perubahan CMS hanya terlihat di situs yang di-hosting (atau lewat server lokal `php -S`), bukan saat membuka file HTML langsung.

## Struktur folder

```
website-sekolah/
├── index.html
├── profil.html
├── kegiatan.html
├── berita.html
├── galeri.html
├── ppdb.html
├── kontak.html
├── 404.html
├── _headers
├── .htaccess
├── .pages.yml
├── robots.txt
├── sitemap.xml
├── README.md
├── DOMAIN.md
├── CMS.md
├── content/
│   ├── berita.json
│   ├── kegiatan.json
│   └── galeri.json
├── admin/
│   ├── index.html
│   └── config.yml
├── tools/
│   ├── set-domain.php
│   └── .htaccess
└── assets/
    ├── css/style.css
    ├── js/
    │   ├── content.js   (membaca content/*.json)
    │   └── main.js
    └── img/
        ├── logo.svg
        ├── hero.svg
        ├── og-image.png   (gambar pratinjau 1200x630 untuk media sosial)
        ├── art-*.svg   (ilustrasi kartu & galeri)
        └── uploads/   (foto unggahan CMS)
```

## Fitur

- Desain responsif (desktop, tablet, ponsel) dan navigasi menu mobile.
- Animasi muncul saat halaman digulir, counter statistik, dan ticker pengumuman.
- Filter kategori dan kotak pencarian pada halaman Kegiatan, Berita, dan Galeri.
- Konten Berita, Kegiatan, dan Galeri dimuat dari `content/*.json` sehingga bisa dikelola lewat CMS, dengan konten HTML statis sebagai cadangan.
- Lightbox galeri dengan tombol sebelumnya/berikutnya dan navigasi keyboard (`←`/`→`), serta modal artikel berita.
- Tombol kembali ke atas yang muncul otomatis saat halaman digulir.
- Validasi formulir PPDB dan Kontak di sisi browser.
- Aksesibilitas: skip link, label formulir, atribut ARIA, jebakan fokus pada modal/lightbox, fokus keyboard, serta dukungan `prefers-reduced-motion`.
- `robots.txt` dan `sitemap.xml` dasar untuk mesin pencari.
- Canonical URL, Open Graph, dan Twitter Card di setiap halaman, lengkap dengan gambar pratinjau `og-image.png` (1200x630).
- Halaman `404.html` khusus, konfigurasi HTTPS/`www` di `.htaccess` (Apache), header & cache di `_headers` (Netlify), serta `CNAME` bila memakai GitHub Pages/domain kustom.

> **Catatan:** formulir PPDB dan Kontak hanya simulasi di sisi browser. Belum ada pengiriman data ke server/email. Untuk produksi, hubungkan ke backend, Google Apps Script, Formspree, atau layanan serupa.

## Yang perlu diganti dengan data resmi

Semua data berikut adalah contoh agar tampilan terlihat utuh. Mohon sesuaikan dengan data sekolah:

1. **Identitas:** NPSN, nomor SK/izin, akreditasi, tahun berdiri, nama kepala sekolah dan guru.
2. **Kontak:** alamat lengkap, nomor telepon/WhatsApp, email, tautan media sosial, dan titik peta.
3. **Angka statistik:** jumlah siswa, guru, rombongan belajar, dan prestasi.
4. **Jadwal & tanggal:** PPDB, agenda kegiatan, tahun ajaran, dan jam layanan.
5. **Berita, kegiatan, galeri:** ganti dengan dokumentasi dan informasi nyata.
6. **Gambar:** ilustrasi SVG saat ini adalah pengganti foto. Ganti dengan foto asli sekolah (format `.jpg`/`.webp`, lebar ±1200 px) agar lebih personal.
7. **Peta:** ganti URL `iframe` Google Maps di `kontak.html` dengan lokasi sekolah yang tepat.

## Cara menyesuaikan

### Warna & font
Buka `assets/css/style.css`, ubah variabel di bagian `:root`:

```css
--green-700: #16694f;  /* warna utama */
--amber-500: #f5a524;  /* warna aksen */
--cream: #f8f6f0;      /* latar halaman */
```

Font memakai **Plus Jakarta Sans** dari Google Fonts (tautan ada di setiap halaman `<head>`).

### Menu navigasi
Menu ada di setiap file HTML (blok `<nav class="nav">`). Jika menambah halaman baru, salin blok header/footer dari halaman lain, lalu ubah kelas `is-active` pada menu yang sesuai.

### Mengganti foto
Cara termudah: unggah lewat panel admin (lihat [CMS.md](CMS.md)). Foto akan masuk ke `assets/img/uploads/` dan otomatis dipakai di kartu.

Jika mengedit HTML manual, letakkan foto di `assets/img/`, lalu ganti elemen ilustrasi dan **pakai kelas `thumb__photo`** agar foto memenuhi area kartu:

```html
<!-- sebelum -->
<img class="thumb__art" src="assets/img/art-book.svg" alt="" width="120" height="120">
<!-- sesudah -->
<img class="thumb__photo" src="assets/img/foto-literasi.jpg" alt="Siswa membaca di kelas">
```

Kelas `thumb__photo` sudah diatur `object-fit: cover`, jadi foto tidak gepeng. Untuk galeri, cukup ganti gambar di dalam tombol `.gallery-item`; latar warna tema tetap menjadi cadangan.

### Formulir
Logika validasi ada di `assets/js/main.js` (bagian *Validasi formulir*). Formulir dengan atribut `data-validate` akan dicek otomatis. Pesan sukses memakai elemen `.form-status`.

### Pencarian & filter
Kotak pencarian dibuat otomatis oleh JavaScript untuk setiap elemen `[data-filter-group]`, lalu digabungkan dengan filter kategori. Kartu yang disaring cukup diberi atribut `data-category`. Tidak perlu mengubah HTML jika ingin menambah kartu baru.

### SEO
Domain saat ini sudah diarahkan ke `https://sdnapkii2.netlify.app`. Saat domain resmi sudah tersedia, ganti domain di `canonical`/Open Graph setiap halaman, `sitemap.xml`, `robots.txt`, dan `CNAME` sekaligus dengan:

```bash
php tools/set-domain.php domainsekolah.sch.id
```

Tambahkan `--no-cname` jika hosting tidak memakai file `CNAME`. Perbarui juga tanggal `lastmod` di `sitemap.xml` bila isi halaman berubah.

## Browser yang didukung

Edisi terbaru Chrome, Edge, Firefox, Safari, dan browser ponsel modern. Fitur `backdrop-filter` dan animasi akan dinonaktifkan otomatis pada perangkat yang meminta pengurangan gerak.

---

Dibuat untuk mendukung pendidikan di Anjir Pasar, Barito Kuala.
