<?php
/**
 * Ganti domain website sekali jalan.
 *
 * Pemakaian (dari folder website-sekolah):
 *   php tools/set-domain.php domainsekolah.sch.id
 *   php tools/set-domain.php nama.netlify.app --no-cname
 *
 * Opsi --no-cname dipakai untuk hosting seperti Netlify/Cloudflare Pages
 * yang tidak memerlukan file CNAME (CNAME hanya untuk GitHub Pages).
 *
 * Script ini memperbarui:
 * - canonical, Open Graph, dan Twitter Card di semua file HTML
 * - sitemap.xml dan robots.txt
 * - alamat situs pada konfigurasi CMS (admin/config.yml, CMS.md)
 * - file CNAME (kecuali memakai --no-cname)
 *
 * Setelah dijalankan, unggah ulang website ke hosting.
 * Script bisa dijalankan berkali-kali dengan domain berbeda.
 */

$args = array_slice($argv, 1);
$skipCname = false;
$input = '';
foreach ($args as $arg) {
    if ($arg === '--no-cname') {
        $skipCname = true;
        continue;
    }
    if ($input === '') {
        $input = $arg;
    }
}

$input = strtolower(trim($input));
$input = preg_replace('#^https?://#', '', $input);
$input = rtrim($input, '/');
$input = preg_replace('/^www\./', '', $input);

if (!preg_match('/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/', $input)) {
    fwrite(STDERR, "Domain tidak valid.\n");
    fwrite(STDERR, "Contoh: php tools/set-domain.php domainsekolah.sch.id\n");
    exit(1);
}

$root = dirname(__DIR__);
$indexPath = $root . '/index.html';
$currentBase = '';

if (is_file($indexPath)) {
    $index = file_get_contents($indexPath);
    if (preg_match('#<link rel="canonical" href="(https://[^/"]+)#', $index, $match)) {
        $currentBase = $match[1];
    }
}

if ($currentBase === '' && is_file($root . '/CNAME')) {
    $currentBase = 'https://' . trim(file_get_contents($root . '/CNAME'));
}

if ($currentBase === '') {
    fwrite(STDERR, "Tidak bisa mendeteksi domain saat ini.\n");
    fwrite(STDERR, "Pastikan index.html memiliki <link rel=\"canonical\"> atau file CNAME tersedia.\n");
    exit(1);
}

$newBase = 'https://' . $input;

$targets = array_merge(
    glob($root . '/*.html'),
    [
        $root . '/sitemap.xml',
        $root . '/robots.txt',
        $root . '/README.md',
        $root . '/DOMAIN.md',
        $root . '/CMS.md',
        $root . '/admin/config.yml',
    ]
);

$changed = 0;
foreach ($targets as $file) {
    if (!is_file($file)) {
        continue;
    }
    $content = file_get_contents($file);
    $updated = str_replace($currentBase, $newBase, $content, $count);
    if ($count > 0) {
        file_put_contents($file, $updated);
        $changed++;
        echo "diperbarui: " . basename($file) . " ($count penggantian)\n";
    }
}

if (!$skipCname) {
    file_put_contents($root . '/CNAME', $input . "\n");
}

echo "\nDomain lama: $currentBase\n";
echo "Domain baru: $newBase\n";
if ($skipCname) {
    echo "File CNAME tidak dibuat (--no-cname).\n";
} else {
    echo "File CNAME dibuat.\n";
}
echo "Jangan lupa unggah ulang website ke hosting.\n";
echo "Lalu buka: $newBase\n";
