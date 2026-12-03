# Panduan Domain & Publikasi

Website ini sudah siap dipasang di domain resmi. Namun **pembelian/registrasi domain tidak bisa dilakukan oleh script** — itu memerlukan akun registrar, pembayaran, dan dokumen sekolah. Dokumen ini menjelaskan langkah lengkapnya.

Domain yang sedang dipakai website ini tercatat pada `canonical` di `index.html` (saat ini `https://sdnapkii2.netlify.app`, alamat gratis Netlify). File `CNAME` hanya diperlukan untuk GitHub Pages atau domain kustom, dan tidak dipakai di Netlify/Cloudflare Pages. Di bawah ini dipakai contoh `domainsekolah.sch.id` untuk domain resmi yang dibeli nanti.

---

## 0. Opsi gratis (tanpa membeli apa pun)

Untuk website statis seperti ini, **hosting bisa benar-benar gratis**. Yang berbayar hanyalah domain resmi.

### Hosting gratis

| Layanan | Alamat gratis | Catatan |
| --- | --- | --- |
| **Netlify** | `nama-sekolah.netlify.app` | Paling mudah: tarik folder, langsung online. SSL otomatis. |
| **Cloudflare Pages** | `nama-sekolah.pages.dev` | Cepat, SSL otomatis, cocok jika nanti memakai Cloudflare. |
| **GitHub Pages** | `username.github.io` | Gratis selama repo publik. SSL otomatis. |
| **Vercel** | `nama-sekolah.vercel.app` | Alternatif lain, SSL otomatis. |

Semuanya cukup untuk kebutuhan sekolah: tanpa PHP, database, atau iklan dari penyedia.

### Domain gratis?

- Domain resmi seperti `.sch.id`, `.id`, atau `.com` **selalu berbayar tahunan** — tidak ada pendaftaran gratis resmi.
- Yang gratis hanyalah **subdomain** dari layanan di atas (mis. `nama-sekolah.netlify.app`). Ini sah dipakai untuk website sekolah, hanya kurang singkat dan kurang "resmi".
- Ada layanan domain gratis seperti `eu.org`, `is-a.dev`, atau `js.org`, tetapi prosesnya manual, lama, bukan domain pendidikan Indonesia, dan berisiko dicabut jika tidak aktif. Untuk website resmi sekolah, tetap disarankan `.sch.id`.

### Cara mulai gratis

1. Unggah folder `website-sekolah` ke Netlify Drop (atau layanan lain di atas).
2. Salin alamat gratis yang diberikan, misalnya `sdnanjirpasarkotaii2.netlify.app`. Website ini sudah diarahkan ke alamat tersebut; jika alamat itu sudah terpakai, ganti nama situs di Netlify lalu jalankan ulang langkah 3 dengan alamat baru.
3. Jalankan dari folder `website-sekolah`:

   ```bash
   php tools/set-domain.php sdnanjirpasarkotaii2.netlify.app --no-cname
   ```

4. Untuk GitHub Pages, jangan pakai `--no-cname`; script akan membuat file `CNAME` berisi domain. Isi dengan `username.github.io` (atau hapus `CNAME` jika memakai alamat `github.io` bawaan).
5. Saat domain resmi sudah dibeli, jalankan lagi `set-domain.php` dengan domain baru (tanpa `--no-cname` jika memakai GitHub Pages/domain kustom).

> Alamat gratis bergantung pada kebijakan penyedia dan bisa berubah. Untuk jangka panjang, domain sekolah sendiri lebih aman dan lebih mudah diingat.

---

## 1. Pilih nama domain

Contoh yang cocok untuk sekolah dasar negeri:

| Pilihan | Keterangan |
| --- | --- |
| `domainsekolah.sch.id` | Paling deskriptif, memakai domain pendidikan Indonesia |
| `sdn-anjirpasarkotaii2.sch.id` | Alternatif dengan tanda hubung |
| `sdnanjirpasarkotaii2.id` | Jika `.sch.id` sulit dipenuhi |

Cek ketersediaan dan harga di registrar. Untuk `.sch.id`, umumnya diperlukan dokumen sekolah (surat permohonan berkop, SK pendirian/izin operasional, KTP penanggung jawab, dan dokumen lain sesuai kebijakan registrar).

Registrar yang umum melayani domain `.id`: Rumahweb, Niagahoster, IDCloudHost, Domainesia, atau Jagoan Hosting. Untuk domain internasional bisa memakai Cloudflare Registrar atau Namecheap.

> **Penting:** gunakan akun dan email resmi sekolah, bukan akun pribadi, agar domain mudah dikelola saat kepala sekolah atau operator berganti.

---

## 2. Pilih tempat hosting

| Opsi | Cocok untuk | Biaya |
| --- | --- | --- |
| **Netlify** | Paling mudah, cukup unggah folder, SSL otomatis | Gratis untuk kebutuhan sekolah |
| **GitHub Pages** | Sudah terbiasa GitHub, SSL otomatis | Gratis |
| **cPanel sekolah** | Hosting sekolah/dinas yang sudah ada | Sesuai hosting |

Website ini murni statis (HTML/CSS/JS), jadi tidak memerlukan PHP, database, atau Node.js. File `tools/` tidak perlu diunggah.

### Netlify (paling mudah)

1. Buat akun di [netlify.com](https://www.netlify.com).
2. Pilih **Add new site → Deploy manually**.
3. Tarik folder `website-sekolah` ke area unggah.
4. Buka **Domain management → Add a domain**, masukkan domain sekolah.
5. Ikuti instruksi DNS dari Netlify (biasanya mengganti nameserver ke Netlify).
6. Aktifkan **HTTPS** (biasanya otomatis).

### GitHub Pages

1. Buat repository baru, unggah seluruh isi `website-sekolah`.
2. Buka **Settings → Pages**, pilih branch `main` dan folder `/root`.
3. Pada **Custom domain**, isi domain sekolah.
4. Di pengaturan DNS registrar:
   - **A record** `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - **AAAA record** `@` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - **CNAME** `www` → `username.github.io`
5. Centang **Enforce HTTPS** setelah DNS aktif.

> IP GitHub Pages dapat berubah. Jika ragu, cocokkan dengan dokumentasi resmi GitHub Pages.

### cPanel

1. Masuk cPanel, buka **File Manager → public_html**.
2. Unggah isi folder `website-sekolah` (bukan foldernya).
3. Tambahkan domain/subdomain di menu **Domains**.
4. Aktifkan **SSL/TLS Status → AutoSSL**.
5. Pastikan file `.htaccess` ikut terunggah.

---

## 3. Sekali klik ganti domain

Setelah domain aktif, jalankan dari folder `website-sekolah`:

```bash
php tools/set-domain.php domainsekolah.sch.id
```

Script akan memperbarui:

- `canonical`, Open Graph, dan Twitter Card di semua halaman
- `sitemap.xml`
- `robots.txt`
- `CNAME` (kecuali memakai `--no-cname`)
- catatan domain aktif di `DOMAIN.md`

Contoh untuk alamat gratis Netlify (tanpa file `CNAME`):

```bash
php tools/set-domain.php sdnanjirpasarkotaii2.netlify.app --no-cname
```

Contoh untuk domain resmi/GitHub Pages:

```bash
php tools/set-domain.php domainsekolah.sch.id
```

Setelah itu unggah ulang website ke hosting.

Jika tidak memakai PHP, ganti manual domain pada `canonical`/Open Graph di setiap file HTML, `sitemap.xml`, `robots.txt`, dan `CNAME` (jika ada).

---

## 4. Setelah domain aktif

Periksa hal berikut:

- [ ] `https://domainsekolah.sch.id` terbuka tanpa error
- [ ] `https://domainsekolah.sch.id/profil.html`, `kegiatan.html`, `berita.html`, `galeri.html`, `ppdb.html`, `kontak.html` terbuka
- [ ] Alamat `www` dialihkan ke domain utama (atau sebaliknya, sesuai pilihan)
- [ ] Gembok HTTPS aktif
- [ ] `https://domainsekolah.sch.id/sitemap.xml` dan `/robots.txt` dapat dibuka
- [ ] Halaman `404.html` muncul saat membuka alamat yang salah
- [ ] Canonical di sumber halaman sudah memakai domain baru
- [ ] Tautan yang dibagikan ke WhatsApp/Facebook menampilkan gambar pratinjau (`assets/img/og-image.png`)
- [ ] Formulir PPDB/Kontak sudah dihubungkan ke backend/email/WhatsApp jika ingin dipakai sungguhan
- [ ] Panel admin CMS sudah dihubungkan ke GitHub (panduan lengkap di **[CMS.md](CMS.md)**)

Daftarkan website ke **Google Search Console**, lalu kirim `sitemap.xml` agar cepat terindeks.

---

## 5. Catatan DNS

- **Apex/root** (`namasekolah.sch.id`) memakai **A/AAAA record**.
- **www** (`www.namasekolah.sch.id`) memakai **CNAME**.
- Perubahan DNS butuh waktu propagasi, biasanya beberapa menit sampai 24 jam.
- Jika memakai Cloudflare, aktifkan mode **Proxied** dan SSL **Full (strict)** setelah sertifikat hosting aktif.
- File `.htaccess` memaksa HTTPS dan domain tanpa `www`. Jika sekolah ingin memakai `www`, ubah aturan di `.htaccess` dan `CNAME`.

---

## 6. Biaya

Harga domain dan hosting berbeda-beda. Domain `.sch.id` umumnya berbayar tahunan, sedangkan hosting statis Netlify/GitHub Pages bisa gratis. Pastikan pembayaran dan perpanjangan dilakukan atas nama sekolah agar domain tidak hilang saat pergantian pengelola.

---

## 7. Jika ingin dibantu lebih lanjut

Setelah domain dibeli, kirimkan:

1. Nama domain final
2. Jenis hosting yang dipakai (Netlify/GitHub Pages/cPanel)
3. Tangkapan layar pengaturan DNS

Maka konfigurasi di website ini bisa disesuaikan lagi.
