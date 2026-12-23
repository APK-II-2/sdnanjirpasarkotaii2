/* =========================================================
   Pengumpulan Formulir PPDB & Kontak
   SD Negeri Anjir Pasar Kota II.2
   ---------------------------------------------------------
   CARA PASANG (sekali saja):
   1. Buka https://script.google.com → Project baru.
   2. Tempel seluruh kode ini, lalu isi SPREADSHEET_ID dan
      NOTIFY_EMAIL di bawah.
   3. Jika belum punya Spreadsheet: biarkan SPREADSHEET_ID
      kosong, jalankan fungsi setup() dari editor Apps Script.
      Spreadsheet + 2 tab (PPDB, Kontak) akan dibuat otomatis;
      salin ID-nya dari URL spreadsheet ke variabel ini.
   4. Deploy → New deployment → Web app:
      - Execute as: Me
      - Who has access: Anyone
   5. Salin "Web app URL", lalu tempel ke CMS:
      menu Kontak → "URL penerima formulir" (urlFormulir).
      Atau berikan URL itu kepada pengelola website.
   6. Uji dengan membuka Web app URL di browser: harus muncul
      {"ok":true,"layanan":"..."}. Lalu isi formulir di situs
      dan cek baris baru di tab PPDB / Kontak.

   Spreadsheet cukup dibagikan (Share) ke panitia sekolah saja.
   ========================================================= */

// ID Spreadsheet dari URL: .../spreadsheets/d/ID_INI/edit
const SPREADSHEET_ID = "1IsOYXW3JtOqCzHwQcw-Woy3gtY9dm5SJt6G66Mo8KUE";
// Email panitia yang menerima notifikasi setiap kali ada kiriman.
const NOTIFY_EMAIL = "sdn.anjirpasarkotaii.2@gmail.com";

const NAMA_SHEET = {
  ppdb: "PPDB",
  kontak: "Kontak",
};

const HEADER = {
  ppdb: [
    "Waktu (WITA)", "Jenis", "Nama calon siswa", "Tempat lahir",
    "Tanggal lahir", "Jenis kelamin", "Asal TK/PAUD",
    "Nama orang tua/wali", "Nomor telepon/WhatsApp", "Alamat lengkap",
    "Status", "Halaman",
  ],
  kontak: [
    "Waktu (WITA)", "Jenis", "Nama", "Email", "Topik",
    "Nomor telepon", "Pesan", "Status", "Halaman",
  ],
};

const FIELD = {
  ppdb: [
    "nama-anak", "tempat-lahir", "tanggal-lahir", "jenis-kelamin",
    "asal-tk", "nama-orangtua", "telepon", "alamat",
  ],
  kontak: ["nama", "email", "topik", "telepon-kontak", "pesan"],
};

const BATAS_PANJANG = 1000;

/** Buat Spreadsheet + tab + header bila SPREADSHEET_ID masih kosong. */
function setup() {
  let id = String(SPREADSHEET_ID || "").trim();
  let ss;
  if (!id) {
    ss = SpreadsheetApp.create("Formulir PPDB & Kontak — SDN Anjir Pasar Kota II.2");
    id = ss.getId();
    Logger.log("SPREADSHEET_ID = " + id);
  } else {
    ss = SpreadsheetApp.openById(id);
  }
  Object.keys(NAMA_SHEET).forEach(function (jenis) {
    const sheet = getOrCreateSheet_(ss, NAMA_SHEET[jenis]);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADER[jenis]);
      sheet.getRange(1, 1, 1, HEADER[jenis].length)
        .setFontWeight("bold")
        .setBackground("#d9ead3");
      sheet.setFrozenRows(1);
    }
  });
  return { spreadsheetId: id, url: ss.getUrl() };
}

/** Pemeriksaan singkat saat Web app URL dibuka di browser. */
function doGet() {
  return jsonOutput_({
    ok: true,
    layanan: "Pengumpulan formulir PPDB & Kontak aktif",
    spreadsheet: SPREADSHEET_ID ? "terhubung" : "belum diatur (jalankan setup())",
  });
}

/** Terima kiriman JSON dari formulir statis (POST text/plain). */
function doPost(e) {
  try {
    const data = parseBody_(e);
    if (!data) return jsonOutput_({ ok: false, pesan: "Isi formulir tidak terbaca." });

    const jenis = String(data.jenis || "kontak").toLowerCase() === "ppdb" ? "ppdb" : "kontak";
    const id = String(SPREADSHEET_ID || "").trim();
    if (!id) throw new Error("SPREADSHEET_ID belum diisi pada Apps Script.");

    const ss = SpreadsheetApp.openById(id);
    const sheet = getOrCreateSheet_(ss, NAMA_SHEET[jenis]);
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADER[jenis]);

    const waktu = Utilities.formatDate(new Date(), "Asia/Makassar", "yyyy-MM-dd HH:mm:ss");
    const nilai = FIELD[jenis].map(function (key) {
      return aman_(data[key]);
    });
    const baris = jenis === "ppdb"
      ? [waktu, "PPDB"].concat(nilai, ["Baru", aman_(data.halaman)])
      : [waktu, "Kontak"].concat(nilai, ["Baru", aman_(data.halaman)]);

    sheet.appendRow(baris);

    const ringkasan = (jenis === "ppdb" ? "PPDB — " : "Kontak — ") +
      (aman_(jenis === "ppdb" ? data["nama-anak"] : data.nama) || "(tanpa nama)");
    kirimNotifikasi_(jenis, ringkasan, baris);

    return jsonOutput_({
      ok: true,
      jenis: jenis,
      pesan: "Data berhasil disimpan.",
      baris: sheet.getLastRow(),
    });
  } catch (err) {
    console.error("[PengumpulanFormulir] " + err.message);
    // Tetap balas 200 agar pengguna tidak melihat halaman error Google.
    // Kiriman yang gagal disimpan bisa dicek di Logs editor Apps Script.
    return jsonOutput_({ ok: false, pesan: "Gagal menyimpan data: " + err.message });
  }
}

function parseBody_(e) {
  if (!e) return null;
  let teks = e.postData && e.postData.contents ? String(e.postData.contents) : "";
  if (!teks && e.parameter) {
    const obj = {};
    Object.keys(e.parameter).forEach(function (k) { obj[k] = e.parameter[k]; });
    return obj;
  }
  try {
    const obj = JSON.parse(teks);
    return obj && typeof obj === "object" ? obj : null;
  } catch (err) {
    return null;
  }
}

function getOrCreateSheet_(ss, nama) {
  return ss.getSheetByName(nama) || ss.insertSheet(nama);
}

/** Batasi panjang & cegah rumus spreadsheet disuntikkan lewat formulir. */
function aman_(nilai) {
  if (nilai === null || nilai === undefined) return "";
  let teks = String(nilai).replace(/[\r\n\t]+/g, " ").trim().slice(0, BATAS_PANJANG);
  if (/^[=+\-@]/.test(teks)) teks = "'" + teks;
  return teks;
}

function kirimNotifikasi_(jenis, ringkasan, baris) {
  if (!NOTIFY_EMAIL) return;
  const judul = HEADER[jenis];
  const isi = baris.map(function (v, i) {
    return (judul[i] || "Kolom " + (i + 1)) + ": " + v;
  }).join("\n");

  const opsi = {
    to: NOTIFY_EMAIL,
    subject: "[Website] " + ringkasan,
    body: "Ada kiriman baru dari website SD Negeri Anjir Pasar Kota II.2.\n\n" + isi +
      "\n\nLihat seluruh data di Google Sheets: " + SpreadsheetApp.openById(SPREADSHEET_ID).getUrl(),
  };
  const email = jenis === "kontak" ? baris[3] : "";
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) opsi.replyTo = email;
  try {
    MailApp.sendEmail(opsi);
  } catch (err) {
    console.error("[PengumpulanFormulir] Notifikasi email gagal: " + err.message);
  }
}

function jsonOutput_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
