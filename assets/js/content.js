/* =========================================================
   Konten dinamis (CMS)
   ---------------------------------------------------------
   Membaca content/*.json lalu menggambar kartu berita,
   kegiatan, galeri, serta data kepala sekolah dan guru.
   Jika fetch gagal (misalnya file:// atau JSON belum ada),
   konten statis di HTML tetap dipakai.
   ========================================================= */
(function () {
  "use strict";

  const page = document.body.dataset.contentPage || "";

  // Saat dibuka langsung lewat file://, fetch diblokir browser.
  // Konten statis di HTML sudah cukup, jadi lewati pengambilan data.
  if (location.protocol === "file:") {
    window.__contentReady = Promise.resolve(false);
    return;
  }

  const CATEGORY_LABELS = {
    berita: "Berita",
    prestasi: "Prestasi",
    program: "Program",
    pengumuman: "Pengumuman",
    akademik: "Akademik",
    ekstrakurikuler: "Ekstrakurikuler",
    keagamaan: "Keagamaan",
    fasilitas: "Fasilitas",
    sosial: "Sosial",
  };
  const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const MONTHS_LONG = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  const SAFE_ICONS = new Set([
    "calendar", "clock", "users", "book", "music", "award",
    "check", "pin", "phone", "mail", "arrow", "sparkles", "heart",
    "shield", "globe", "sun", "camera", "star", "target", "leaf", "graduation",
  ]);

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  // Di situs yang sudah dipublikasikan, konten dibaca langsung dari GitHub
  // agar perubahan CMS langsung tampil tanpa menunggu deploy ulang Netlify.
  // Saat pengembangan lokal, konten tetap dibaca dari folder content/.
  const GITHUB_REPO = "APK-II-2/sdnanjirpasarkotaii2";
  const GITHUB_RAW_BASE = "https://raw.githubusercontent.com/" + GITHUB_REPO + "/main/";
  const GITHUB_API_BASE = "https://api.github.com/repos/" + GITHUB_REPO + "/contents/";
  const isLocalHost =
    location.protocol === "file:" ||
    /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(location.hostname);
  const loadRemote = !isLocalHost;
  const assetUrl = (src) => {
    if (!loadRemote || !src) return src;
    const clean = src.replace(/^\.?\//, "");
    return /^assets\/img\/uploads\//.test(clean) ? GITHUB_RAW_BASE + clean : src;
  };

  const svgIcon = (name) => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS(ns, "use");
    use.setAttribute("href", "#i-" + (SAFE_ICONS.has(name) ? name : "calendar"));
    svg.appendChild(use);
    return svg;
  };

  const imageEl = (src, alt) => {
    if (!src) return null;
    const img = document.createElement("img");
    img.src = assetUrl(src);
    img.alt = alt || "";
    if (/\.svg(\?|$)/i.test(src)) {
      img.className = "thumb__art";
      img.width = 120;
      img.height = 120;
    } else {
      img.className = "thumb__photo";
      img.loading = "lazy";
      img.decoding = "async";
    }
    return img;
  };

  const themeOf = (value) => (/^thumb--[1-6]$/.test(value || "") ? value : "thumb--1");
  const labelOf = (value) => CATEGORY_LABELS[value] || "Kegiatan";

  /* ---------- Pembantu umum untuk halaman Beranda/Profil/PPDB ---------- */
  function setText(selector, value) {
    if (value === undefined || value === null || value === "") return;
    document.querySelectorAll(selector).forEach((node) => {
      node.textContent = value;
    });
  }

  // Mengubah *teks* menjadi <span class="accent">teks</span>.
  function richText(node, value) {
    if (!node || !value) return;
    node.replaceChildren();
    String(value).split(/\*(.+?)\*/g).forEach((part, index) => {
      if (!part) return;
      if (index % 2 === 1) node.appendChild(el("span", "accent", part));
      else node.appendChild(document.createTextNode(part));
    });
  }

  function renderParagraphs(selector, list, leadFirst) {
    const wrap = document.querySelector(selector);
    if (!wrap || !Array.isArray(list)) return;
    const frag = document.createDocumentFragment();
    list
      .map((item) => (typeof item === "string" ? item : (item && (item.teks || item.paragraf)) || ""))
      .map((text) => String(text || "").trim())
      .filter(Boolean)
      .forEach((text, index) => {
        const p = el("p", leadFirst && index === 0 ? "lead" : null, text);
        p.style.marginTop = index === 0 ? "14px" : "12px";
        frag.appendChild(p);
      });
    wrap.replaceChildren(frag);
  }

  function renderActions(selector, buttons, classes, withArrow) {
    const wrap = document.querySelector(selector);
    if (!wrap || !Array.isArray(buttons)) return;
    const frag = document.createDocumentFragment();
    buttons.forEach((item, index) => {
      if (!item || !item.teks) return;
      const link = el("a", classes[index] || classes[0], item.teks);
      link.href = item.tautan || "#";
      if (withArrow && index === 0) {
        const svg = svgIcon("arrow");
        svg.classList.add("icon--sm");
        link.appendChild(document.createTextNode(" "));
        link.appendChild(svg);
      }
      frag.appendChild(link);
    });
    wrap.replaceChildren(frag);
  }

  function iconSpan(className, name) {
    const span = el("span", className);
    span.appendChild(svgIcon(name));
    return span;
  }

  function featureCard(item, index) {
    if (!item) return null;
    const card = el("article", "feature reveal is-visible");
    if (index) card.dataset.delay = String(index);
    card.appendChild(iconSpan("feature__icon", item.ikon));
    card.appendChild(el("h3", null, item.judul || ""));
    card.appendChild(el("p", null, item.deskripsi || ""));
    return card;
  }

  function renderFeatureList(selector, items) {
    const grid = document.querySelector(selector);
    if (!grid || !Array.isArray(items)) return;
    const frag = document.createDocumentFragment();
    items.forEach((item, index) => {
      const card = featureCard(item, index);
      if (card) frag.appendChild(card);
    });
    grid.replaceChildren(frag);
  }

  const dateParts = (iso) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    if (!match) return null;
    const month = Number(match[2]) - 1;
    if (month < 0 || month > 11) return null;
    return { year: Number(match[1]), month, day: Number(match[3]) };
  };
  const fullDate = (iso) => {
    const d = dateParts(iso);
    return d ? d.day + " " + MONTHS_LONG[d.month] + " " + d.year : "";
  };
  const dayNumber = (iso) => {
    const d = dateParts(iso);
    return d ? String(d.day).padStart(2, "0") : "";
  };
  const monthShort = (iso) => {
    const d = dateParts(iso);
    return d ? MONTHS_SHORT[d.month] : "";
  };

  const paragraphs = (body) =>
    (body || "")
      .split(/\n\s*\n/)
      .map((part) => part.trim())
      .filter(Boolean);
  const bodyAttr = (body) => paragraphs(body).join("|");
  const readMinutes = (item) => {
    if (Number.isFinite(item.read_time) && item.read_time > 0) return item.read_time;
    const words = (item.body || "").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 180));
  };
  const metaText = (item) =>
    labelOf(item.category) + " · " + fullDate(item.date) + " · " + readMinutes(item) + " menit baca";

  const dateLine = (iso) => {
    const span = el("span", "news-card__date");
    span.appendChild(svgIcon("calendar"));
    span.appendChild(document.createTextNode(" " + fullDate(iso)));
    return span;
  };

  const articleButton = (item) => {
    if (!paragraphs(item.body).length) return null;
    const btn = el("button", "text-link", "Baca");
    btn.type = "button";
    btn.setAttribute("data-article", "");
    btn.dataset.title = item.title || "";
    btn.dataset.meta = metaText(item);
    btn.dataset.body = bodyAttr(item.body);
    return btn;
  };

  /* ---------- Berita: artikel utama ---------- */
  function renderFeatured(item) {
    const wrap = document.querySelector(".featured-article");
    if (!wrap || !item) return;

    const media = wrap.querySelector(".featured-article__media");
    if (media) {
      media.className = "featured-article__media " + themeOf(item.theme);
      const old = media.querySelector("img");
      if (old) old.remove();
      const img = imageEl(item.image, item.title);
      if (img) media.appendChild(img);
    }

    const title = wrap.querySelector("h2");
    if (title) title.textContent = item.title || "";

    const excerpt = wrap.querySelector(".featured-article__body > p");
    if (excerpt) excerpt.textContent = item.excerpt || "";

    const date = wrap.querySelector(".news-card__date");
    if (date) {
      date.replaceChildren(svgIcon("calendar"), document.createTextNode(" " + fullDate(item.date)));
    }

    const btn = wrap.querySelector("button[data-article]");
    if (btn) {
      const withBody = paragraphs(item.body).length > 0;
      btn.hidden = !withBody;
      btn.dataset.title = item.title || "";
      btn.dataset.meta = metaText(item);
      btn.dataset.body = bodyAttr(item.body);
    }
  }

  /* ---------- Berita: kartu arsip ---------- */
  function newsCard(item) {
    const card = el("article", "news-card");
    card.dataset.category = item.category || "berita";

    const thumb = el("div", "thumb " + themeOf(item.theme));
    const img = imageEl(item.image, item.title);
    if (img) thumb.appendChild(img);
    if (dateParts(item.date)) {
      const box = el("div", "thumb__date");
      box.appendChild(el("strong", null, dayNumber(item.date)));
      box.appendChild(el("span", null, monthShort(item.date)));
      thumb.appendChild(box);
    }
    card.appendChild(thumb);

    const body = el("div", "news-card__body");
    body.appendChild(
      el("span", "badge" + (item.category === "prestasi" ? " badge--amber" : ""), labelOf(item.category))
    );
    body.appendChild(el("h3", null, item.title || ""));
    body.appendChild(el("p", null, item.excerpt || ""));

    const foot = el("div", "news-card__foot");
    foot.appendChild(dateLine(item.date));
    const btn = articleButton(item);
    if (btn) foot.appendChild(btn);
    body.appendChild(foot);

    card.appendChild(body);
    return card;
  }

  function renderBerita(items) {
    if (!items.length) return;
    const featured = items.find((item) => item.featured) || items[0];
    renderFeatured(featured);

    const grid = document.querySelector("[data-news-list]");
    if (!grid) return;
    const frag = document.createDocumentFragment();
    items.filter((item) => item !== featured).forEach((item) => frag.appendChild(newsCard(item)));
    grid.replaceChildren(frag);
  }

  /* ---------- Beranda: berita terbaru ---------- */
  function renderHomeNews(items) {
    const grid = document.querySelector("[data-home-news]");
    if (!grid || !items.length) return;

    const latest = items
      .slice()
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
      .slice(0, 3);

    const frag = document.createDocumentFragment();
    latest.forEach((item, index) => {
      const card = el("article", "news-card reveal is-visible");
      if (index) card.dataset.delay = String(index);

      const thumb = el("div", "thumb " + themeOf(item.theme));
      const img = imageEl(item.image, item.title);
      if (img) thumb.appendChild(img);
      if (dateParts(item.date)) {
        const box = el("div", "thumb__date");
        box.appendChild(el("strong", null, dayNumber(item.date)));
        box.appendChild(el("span", null, monthShort(item.date)));
        thumb.appendChild(box);
      }
      card.appendChild(thumb);

      const body = el("div", "news-card__body");
      body.appendChild(
        el("span", "badge" + (item.category === "prestasi" ? " badge--amber" : ""), labelOf(item.category))
      );
      const title = el("h3");
      const link = el("a", null, item.title || "");
      link.href = "berita.html";
      title.appendChild(link);
      body.appendChild(title);
      body.appendChild(el("p", null, item.excerpt || ""));

      const foot = el("div", "news-card__foot");
      foot.appendChild(dateLine(item.date));
      const read = el("a", "text-link", "Baca");
      read.href = "berita.html";
      read.setAttribute("aria-label", "Baca berita " + (item.title || ""));
      foot.appendChild(read);
      body.appendChild(foot);

      card.appendChild(body);
      frag.appendChild(card);
    });

    grid.replaceChildren(frag);
  }

  /* ---------- Kegiatan ---------- */
  function activityCard(item) {
    const card = el("article", "activity");
    card.dataset.category = item.category || "akademik";

    const media = el("div", "activity__media " + themeOf(item.theme));
    const img = imageEl(item.image, item.title);
    if (img) media.appendChild(img);
    media.appendChild(el("span", "badge", labelOf(item.category)));
    card.appendChild(media);

    const body = el("div", "activity__body");
    body.appendChild(el("h3", null, item.title || ""));
    body.appendChild(el("p", null, item.description || ""));

    if (Array.isArray(item.meta) && item.meta.length) {
      const meta = el("div", "activity__meta");
      item.meta.forEach((entry) => {
        if (!entry || !entry.text) return;
        const span = el("span");
        span.appendChild(svgIcon(entry.icon));
        span.appendChild(document.createTextNode(entry.text));
        meta.appendChild(span);
      });
      body.appendChild(meta);
    }

    card.appendChild(body);
    return card;
  }

  function renderKegiatan(items) {
    const grid = document.querySelector("[data-activity-list]");
    if (!grid) return;
    const frag = document.createDocumentFragment();
    items.forEach((item) => frag.appendChild(activityCard(item)));
    grid.replaceChildren(frag);
  }

  /* ---------- Galeri ---------- */
  function renderGaleri(items) {
    const grid = document.querySelector("[data-gallery-list]");
    if (!grid) return;

    const frag = document.createDocumentFragment();
    items.forEach((item) => {
      const theme = themeOf(item.theme);
      const btn = el("button", "gallery-item" + (item.wide ? " gallery-item--wide" : "") + " " + theme);
      btn.type = "button";
      btn.dataset.category = item.category || "akademik";
      btn.dataset.theme = theme;
      btn.dataset.title = item.title || item.caption || "";
      btn.dataset.desc = item.description || "";

      const img = imageEl(item.image, item.caption || item.title);
      if (img) btn.appendChild(img);

      const cap = el("span", "gallery-item__cap");
      cap.appendChild(el("strong", null, item.caption || item.title || ""));
      cap.appendChild(el("span", null, [item.subtitle, labelOf(item.category)].filter(Boolean).join(" · ")));
      btn.appendChild(cap);

      const zoom = el("span", "gallery-item__zoom");
      zoom.appendChild(svgIcon("arrow"));
      btn.appendChild(zoom);

      frag.appendChild(btn);
    });

    grid.replaceChildren(frag);
  }

  /* ---------- Profil: kepala sekolah & guru ---------- */
  const initialsOf = (person) => {
    const explicit = (person.inisial || "").trim();
    if (explicit) return explicit.slice(0, 3).toUpperCase();
    const words = String(person.nama || "")
      .replace(/,.*$/, "")
      .split(/\s+/)
      .filter((word) => /^[A-Za-z]+$/.test(word));
    return (words.slice(0, 2).map((word) => word[0]).join("") || "?").toUpperCase();
  };

  function renderKepalaSekolah(head) {
    if (!head || !head.nama) return;

    document.querySelectorAll("[data-kepala-nama]").forEach((node) => {
      node.textContent = head.nama;
    });
    document.querySelectorAll("[data-kepala-jabatan]").forEach((node) => {
      node.textContent = head.jabatan || "Kepala Sekolah";
    });
    document.querySelectorAll("[data-kepala-jabatan-panjang]").forEach((node) => {
      node.textContent = head.jabatanPanjang || head.jabatan || "Kepala Sekolah";
    });
    document.querySelectorAll("[data-kepala-inisial]").forEach((node) => {
      node.textContent = initialsOf(head);
    });
  }

  function teacherCard(person, isHead) {
    const card = el("article", "teacher");
    const avatar = el("span", "avatar", initialsOf(person));
    avatar.setAttribute("aria-hidden", "true");
    card.appendChild(avatar);
    card.appendChild(el("h3", null, person.nama || ""));
    card.appendChild(el("p", null, person.jabatan || ""));
    card.appendChild(el("span", "teacher__tag", person.tag || (isHead ? "Pimpinan" : "Guru")));
    return card;
  }

  function renderGuru(head, list) {
    renderKepalaSekolah(head);
    const grid = document.querySelector("[data-guru-list]");
    if (!grid) return;

    const people = [head]
      .concat(Array.isArray(list) ? list : [])
      .filter((person) => person && person.nama);
    if (!people.length) return;

    const frag = document.createDocumentFragment();
    people.forEach((person, index) => frag.appendChild(teacherCard(person, index === 0)));
    grid.replaceChildren(frag);
  }

  /* ---------- Identitas, logo & angka sekolah ---------- */
  let identitas = null;

  function identitasAngka() {
    const siswa = Number(identitas && identitas.siswaAktif);
    const rombel = Number(identitas && identitas.rombonganBelajar);
    return {
      siswa: Number.isFinite(siswa) && siswa > 0 ? siswa : null,
      rombel: Number.isFinite(rombel) && rombel > 0 ? rombel : null,
    };
  }

  // Satu sumber angka untuk kartu mengambang hero dan kotak statistik.
  function syncAngkaSekolah() {
    const { siswa, rombel } = identitasAngka();
    if (!siswa && !rombel) return;
    if (siswa) setText("[data-home-float-kanan-judul]", siswa.toLocaleString("id-ID") + " siswa aktif");
    if (rombel) setText("[data-home-float-kanan-sub]", rombel.toLocaleString("id-ID") + " rombongan belajar");
    document.querySelectorAll("[data-home-stats] .stat").forEach((stat) => {
      const label = (stat.querySelector(".stat__label")?.textContent || "").toLowerCase();
      const span = stat.querySelector(".stat__num [data-count]");
      if (!span) return;
      if (/siswa aktif/.test(label) && siswa) {
        span.dataset.count = String(siswa);
        span.textContent = siswa.toLocaleString("id-ID");
      } else if (/rombongan belajar/.test(label) && rombel) {
        span.dataset.count = String(rombel);
        span.textContent = rombel.toLocaleString("id-ID");
      }
    });
  }

  function renderIdentitas(data) {
    if (!data) return;
    identitas = data;
    if (data.namaSekolah) {
      document.querySelectorAll("[data-site-name]").forEach((node) => {
        node.textContent = data.namaSekolah;
      });
    }
    if (data.logo) {
      const src = assetUrl(data.logo);
      document.querySelectorAll("img[data-site-logo]").forEach((img) => {
        img.src = src;
        if (data.namaSekolah) img.alt = "Logo " + data.namaSekolah;
      });
      const favicon = document.querySelector('link[rel="icon"][data-site-favicon]');
      if (favicon) {
        favicon.href = src;
        if (/\.svg(\?|$)/i.test(data.logo)) favicon.type = "image/svg+xml";
        else if (/\.png(\?|$)/i.test(data.logo)) favicon.type = "image/png";
        else if (/\.ico(\?|$)/i.test(data.logo)) favicon.type = "image/x-icon";
        else favicon.removeAttribute("type");
      }
    }
    syncAngkaSekolah();
  }

  /* ---------- Kontak ---------- */
  const phoneHref = (value) => {
    let digits = String(value || "").replace(/[^\d+]/g, "");
    if (digits.startsWith("0")) digits = "+62" + digits.slice(1);
    else if (!digits.startsWith("+")) digits = "+62" + digits;
    return "tel:" + digits;
  };

  const whatsappHref = (value) => {
    let digits = String(value || "").replace(/\D/g, "");
    if (digits.startsWith("0")) digits = "62" + digits.slice(1);
    return "https://wa.me/" + digits;
  };

  function renderKontak(data) {
    if (!data) return;

    document.querySelectorAll("[data-kontak-alamat]").forEach((node) => {
      if (data.alamat) node.textContent = data.alamat;
    });
    document.querySelectorAll("[data-kontak-alamat-singkat]").forEach((node) => {
      if (data.alamatSingkat || data.alamat) node.textContent = data.alamatSingkat || data.alamat;
    });
    // Bila sekolah tidak punya nomor telepon tetap (diisi "-"), tampilkan
    // nomor WhatsApp agar tautan telepon di header/footer tidak kosong.
    const teleponTampil =
      data.telepon && String(data.telepon).trim() !== "-" ? data.telepon : data.whatsapp;
    document.querySelectorAll("[data-kontak-telepon]").forEach((node) => {
      if (!teleponTampil) return;
      node.textContent = teleponTampil;
      if (node.tagName === "A") node.setAttribute("href", phoneHref(teleponTampil));
    });
    document.querySelectorAll("[data-kontak-whatsapp]").forEach((node) => {
      if (!data.whatsapp) return;
      node.textContent = data.whatsapp;
      if (node.tagName === "A") node.setAttribute("href", whatsappHref(data.whatsapp));
    });
    document.querySelectorAll("[data-kontak-email]").forEach((node) => {
      if (!data.email) return;
      node.textContent = data.email;
      if (node.tagName === "A") node.setAttribute("href", "mailto:" + data.email);
    });

    const setLines = (selector, value) => {
      if (!value) return;
      document.querySelectorAll(selector).forEach((node) => {
        node.replaceChildren();
        String(value).split(/\r?\n/).forEach((line, index) => {
          if (index) node.appendChild(document.createElement("br"));
          node.appendChild(document.createTextNode(line));
        });
      });
    };
    setLines("[data-kontak-jam]", data.jamLayanan);
    document.querySelectorAll("[data-kontak-jam-singkat]").forEach((node) => {
      if (data.jamSingkat || data.jamLayanan) {
        node.textContent = data.jamSingkat || String(data.jamLayanan).split(/\r?\n/)[0];
      }
    });

    const map = document.querySelector("[data-kontak-peta]");
    if (map && data.peta) {
      map.src = /^https?:\/\//i.test(data.peta)
        ? data.peta
        : "https://www.google.com/maps?q=" + encodeURIComponent(data.peta) + "&output=embed";
    }

    // URL Web App Google Apps Script untuk pengiriman formulir PPDB & Kontak.
    if (data.urlFormulir) {
      const endpoint = String(data.urlFormulir).trim();
      document.querySelectorAll("form[data-validate]").forEach((form) => {
        form.dataset.endpoint = endpoint;
      });
    }
  }

  /* ---------- Beranda ---------- */
  function renderBeranda(data) {
    if (!data) return;

    const ticker = document.querySelector("[data-home-ticker]");
    if (ticker && Array.isArray(data.ticker) && data.ticker.length) {
      const lines = data.ticker.map((item) => item && item.teks).filter(Boolean);
      const frag = document.createDocumentFragment();
      lines.concat(lines).forEach((text) => frag.appendChild(el("span", null, text)));
      ticker.replaceChildren(frag);
    }

    const hero = data.hero || {};
    const angka = identitasAngka();
    const floatKanan =
      angka.siswa || angka.rombel
        ? Object.assign({}, hero.floatKanan, {
            judul: angka.siswa ? angka.siswa.toLocaleString("id-ID") + " siswa aktif" : hero.floatKanan && hero.floatKanan.judul,
            sub: angka.rombel ? angka.rombel.toLocaleString("id-ID") + " rombongan belajar" : hero.floatKanan && hero.floatKanan.sub,
          })
        : hero.floatKanan;
    setText("[data-home-hero-eyebrow]", hero.eyebrow);
    richText(document.querySelector("[data-home-hero-title]"), hero.judul);
    setText("[data-home-hero-desc]", hero.deskripsi);
    renderActions(
      "[data-home-hero-actions]",
      [hero.tombolUtama, hero.tombolKedua],
      ["btn btn--primary", "btn btn--ghost"],
      true
    );

    const meta = document.querySelector("[data-home-hero-meta]");
    if (meta && Array.isArray(hero.meta)) {
      const frag = document.createDocumentFragment();
      hero.meta.forEach((item) => {
        if (!item) return;
        const wrap = el("div", "hero__meta-item");
        const icon = iconSpan("hero__meta-icon", item.ikon);
        const svg = icon.querySelector("svg");
        if (svg) svg.classList.add("icon--sm");
        const text = el("span");
        text.appendChild(el("strong", null, item.judul || ""));
        text.appendChild(el("small", null, item.sub || ""));
        wrap.append(icon, text);
        frag.appendChild(wrap);
      });
      meta.replaceChildren(frag);
    }

    [
      ["data-home-float-kiri", hero.floatKiri],
      ["data-home-float-kanan", floatKanan],
    ].forEach(([prefix, item]) => {
      if (!item) return;
      setText(prefix + "-judul", item.judul);
      setText(prefix + "-sub", item.sub);
      const use = document.querySelector("[" + prefix + "-ikon] svg use");
      if (use) use.setAttribute("href", "#i-" + (SAFE_ICONS.has(item.ikon) ? item.ikon : "calendar"));
    });

    const strip = document.querySelector("[data-home-strip]");
    if (strip && Array.isArray(hero.strip)) {
      const frag = document.createDocumentFragment();
      hero.strip.forEach((item) => {
        if (!item || !item.teks) return;
        const row = el("div", "strip__item");
        const svg = svgIcon("check");
        svg.classList.add("icon--sm");
        row.append(svg, document.createTextNode(" " + item.teks));
        frag.appendChild(row);
      });
      strip.replaceChildren(frag);
    }

    const unggul = data.keunggulan || {};
    setText("[data-home-keunggulan-eyebrow]", unggul.eyebrow);
    setText("[data-home-keunggulan-judul]", unggul.judul);
    setText("[data-home-keunggulan-desc]", unggul.deskripsi);
    renderFeatureList("[data-home-keunggulan-list]", unggul.items);

    const sambutan = data.sambutan || {};
    setText("[data-home-sambutan-eyebrow]", sambutan.eyebrow);
    setText("[data-home-sambutan-judul]", sambutan.judul);
    renderParagraphs("[data-home-sambutan-paragraf]", sambutan.paragraf, true);
    setText("[data-home-sambutan-kutipan]", sambutan.kutipan);
    if (sambutan.badge) {
      setText("[data-home-badge-nilai]", sambutan.badge.nilai);
      setText("[data-home-badge-label]", sambutan.badge.label);
    }

    const stats = document.querySelector("[data-home-stats]");
    if (stats && Array.isArray(data.statistik)) {
      const frag = document.createDocumentFragment();
      data.statistik.map((item) => {
        if (!item) return item;
        const label = String(item.label || "").toLowerCase();
        if (/siswa aktif/.test(label) && angka.siswa) return Object.assign({}, item, { nilai: angka.siswa });
        if (/rombongan belajar/.test(label) && angka.rombel) return Object.assign({}, item, { nilai: angka.rombel });
        return item;
      }).forEach((item) => {
        if (!item) return;
        const value = Number(item.nilai) || 0;
        const stat = el("div", "stat");
        const num = el("div", "stat__num");
        const span = el("span", null, value.toLocaleString("id-ID"));
        span.dataset.count = String(value);
        num.appendChild(span);
        if (item.sufiks) num.appendChild(el("sup", null, item.sufiks));
        stat.appendChild(num);
        stat.appendChild(el("div", "stat__label", item.label || ""));
        frag.appendChild(stat);
      });
      stats.replaceChildren(frag);
    }

    const program = data.program || {};
    setText("[data-home-program-eyebrow]", program.eyebrow);
    setText("[data-home-program-judul]", program.judul);
    setText("[data-home-program-desc]", program.deskripsi);
    const programGrid = document.querySelector("[data-home-program-list]");
    if (programGrid && Array.isArray(program.items)) {
      const frag = document.createDocumentFragment();
      program.items.forEach((item, index) => {
        if (!item) return;
        const link = el("a", "program reveal is-visible");
        link.href = item.tautan || "kegiatan.html";
        if (index) link.dataset.delay = String(index);
        link.appendChild(iconSpan("program__icon", item.ikon));
        link.appendChild(el("h3", null, item.judul || ""));
        link.appendChild(el("p", null, item.deskripsi || ""));
        frag.appendChild(link);
      });
      programGrid.replaceChildren(frag);
    }

    const cta = data.cta || {};
    setText("[data-home-cta-eyebrow]", cta.eyebrow);
    setText("[data-home-cta-judul]", cta.judul);
    setText("[data-home-cta-desc]", cta.deskripsi);
    renderActions(
      "[data-home-cta-actions]",
      [cta.tombolUtama, cta.tombolKedua],
      ["btn btn--amber", "btn btn--light"],
      true
    );
  }

  /* ---------- Profil sekolah ---------- */
  function renderFacilityList(selector, items) {
    const grid = document.querySelector(selector);
    if (!grid || !Array.isArray(items)) return;
    const frag = document.createDocumentFragment();
    items.forEach((item, index) => {
      if (!item) return;
      const card = el("div", "facility reveal is-visible");
      if (index % 2) card.dataset.delay = "1";
      card.appendChild(iconSpan("facility__icon", item.ikon));
      const body = el("div");
      body.appendChild(el("h3", null, item.judul || ""));
      body.appendChild(el("p", null, item.deskripsi || ""));
      card.appendChild(body);
      frag.appendChild(card);
    });
    grid.replaceChildren(frag);
  }

  function renderProfilPage(data) {
    if (!data) return;

    const hero = data.hero || {};
    setText("[data-profil-hero-eyebrow]", hero.eyebrow);
    setText("[data-profil-hero-judul]", hero.judul);
    setText("[data-profil-hero-desc]", hero.deskripsi);

    const sekilas = data.sekilas || {};
    setText("[data-profil-sekilas-eyebrow]", sekilas.eyebrow);
    setText("[data-profil-sekilas-judul]", sekilas.judul);
    renderParagraphs("[data-profil-sekilas-paragraf]", sekilas.paragraf, false);
    const facts = document.querySelector("[data-profil-fakta]");
    if (facts && Array.isArray(sekilas.fakta)) {
      const frag = document.createDocumentFragment();
      sekilas.fakta.forEach((item) => {
        if (!item) return;
        const fact = el("div", "fact");
        fact.appendChild(el("span", null, item.label || ""));
        fact.appendChild(el("strong", null, item.nilai || ""));
        frag.appendChild(fact);
      });
      facts.replaceChildren(frag);
    }

    const sejarah = data.sejarah || {};
    setText("[data-profil-sejarah-eyebrow]", sejarah.eyebrow);
    setText("[data-profil-sejarah-judul]", sejarah.judul);
    setText("[data-profil-sejarah-desc]", sejarah.deskripsi);
    setText("[data-profil-sejarah-kutipan]", sejarah.kutipan);
    const timeline = document.querySelector("[data-profil-timeline]");
    if (timeline && Array.isArray(sejarah.timeline)) {
      const frag = document.createDocumentFragment();
      sejarah.timeline.forEach((item) => {
        if (!item) return;
        const row = el("div", "timeline__item");
        row.appendChild(el("span", "timeline__year", item.tahun || ""));
        row.appendChild(el("h3", null, item.judul || ""));
        row.appendChild(el("p", null, item.deskripsi || ""));
        frag.appendChild(row);
      });
      timeline.replaceChildren(frag);
    }

    const visiMisi = data.visiMisi || {};
    setText("[data-profil-visi-eyebrow]", visiMisi.eyebrow);
    setText("[data-profil-visi-judul]", visiMisi.judul);
    setText("[data-profil-visi-desc]", visiMisi.deskripsi);
    setText("[data-profil-visi]", visiMisi.visi);
    setText("[data-profil-visi-tambahan]", visiMisi.visiTambahan);
    const misi = document.querySelector("[data-profil-misi]");
    if (misi && Array.isArray(visiMisi.misi)) {
      const frag = document.createDocumentFragment();
      visiMisi.misi.forEach((item, index) => {
        if (!item || !item.teks) return;
        const li = el("li");
        li.appendChild(el("span", "num", String(index + 1)));
        li.appendChild(document.createTextNode(" " + item.teks));
        frag.appendChild(li);
      });
      misi.replaceChildren(frag);
    }

    const struktur = data.struktur || {};
    setText("[data-profil-struktur-catatan]", struktur.catatan);
    const boxes = document.querySelector("[data-profil-struktur-boxes]");
    if (boxes && Array.isArray(struktur.boxes)) {
      const frag = document.createDocumentFragment();
      struktur.boxes.forEach((item) => {
        if (!item) return;
        const box = el("div", "org__box" + (item.alt ? " org__box--alt" : ""));
        box.appendChild(document.createTextNode(item.judul || ""));
        box.appendChild(el("small", null, item.sub || ""));
        frag.appendChild(box);
      });
      boxes.replaceChildren(frag);
    }

    const fasilitas = data.fasilitas || {};
    setText("[data-profil-fasilitas-eyebrow]", fasilitas.eyebrow);
    setText("[data-profil-fasilitas-judul]", fasilitas.judul);
    setText("[data-profil-fasilitas-desc]", fasilitas.deskripsi);
    renderFacilityList("[data-profil-fasilitas-list]", fasilitas.items);

    const prestasi = data.prestasi || {};
    setText("[data-profil-prestasi-eyebrow]", prestasi.eyebrow);
    setText("[data-profil-prestasi-judul]", prestasi.judul);
    setText("[data-profil-prestasi-desc]", prestasi.deskripsi);
    renderFeatureList("[data-profil-prestasi-list]", prestasi.items);

    const cta = data.cta || {};
    setText("[data-profil-cta-eyebrow]", cta.eyebrow);
    setText("[data-profil-cta-judul]", cta.judul);
    setText("[data-profil-cta-desc]", cta.deskripsi);
    renderActions(
      "[data-profil-cta-actions]",
      [cta.tombolUtama, cta.tombolKedua],
      ["btn btn--amber", "btn btn--light"],
      true
    );
  }

  /* ---------- PPDB ---------- */
  function renderPpdb(data) {
    if (!data) return;

    const hero = data.hero || {};
    setText("[data-ppdb-hero-eyebrow]", hero.eyebrow);
    setText("[data-ppdb-hero-judul]", hero.judul);
    setText("[data-ppdb-hero-desc]", hero.deskripsi);

    const info = document.querySelector("[data-ppdb-info]");
    if (info && Array.isArray(data.info)) {
      const frag = document.createDocumentFragment();
      data.info.forEach((item, index) => {
        const card = featureCard(item, index);
        if (card) frag.appendChild(card);
      });
      info.replaceChildren(frag);
    }

    const alur = data.alur || {};
    setText("[data-ppdb-alur-eyebrow]", alur.eyebrow);
    setText("[data-ppdb-alur-judul]", alur.judul);
    setText("[data-ppdb-alur-desc]", alur.deskripsi);
    const steps = document.querySelector("[data-ppdb-alur]");
    if (steps && Array.isArray(alur.langkah)) {
      const frag = document.createDocumentFragment();
      alur.langkah.forEach((item, index) => {
        if (!item) return;
        const step = el("div", "step reveal is-visible");
        if (index) step.dataset.delay = String(index);
        step.appendChild(el("h3", null, item.judul || ""));
        step.appendChild(el("p", null, item.deskripsi || ""));
        frag.appendChild(step);
      });
      steps.replaceChildren(frag);
    }

    const syarat = data.syarat || {};
    setText("[data-ppdb-syarat-judul]", syarat.judul);
    setText("[data-ppdb-syarat-desc]", syarat.deskripsi);
    setText("[data-ppdb-syarat-catatan]", syarat.catatan);
    const syaratList = document.querySelector("[data-ppdb-syarat-list]");
    if (syaratList && Array.isArray(syarat.items)) {
      const frag = document.createDocumentFragment();
      syarat.items.forEach((item) => {
        if (!item || !item.teks) return;
        const li = el("li");
        li.appendChild(svgIcon("check"));
        li.appendChild(el("span", null, item.teks));
        frag.appendChild(li);
      });
      syaratList.replaceChildren(frag);
    }

    const jadwal = data.jadwal || {};
    setText("[data-ppdb-jadwal-judul]", jadwal.judul);
    setText("[data-ppdb-jadwal-catatan]", jadwal.catatan);
    const rows = document.querySelector("[data-ppdb-jadwal-list]");
    if (rows && Array.isArray(jadwal.items)) {
      const frag = document.createDocumentFragment();
      jadwal.items.forEach((item) => {
        if (!item) return;
        const tr = el("tr");
        tr.appendChild(el("td", null, item.tahapan || ""));
        tr.appendChild(el("td", null, item.tanggal || ""));
        frag.appendChild(tr);
      });
      rows.replaceChildren(frag);
    }

    const formulir = data.formulir || {};
    setText("[data-ppdb-form-eyebrow]", formulir.eyebrow);
    setText("[data-ppdb-form-judul]", formulir.judul);
    setText("[data-ppdb-form-desc]", formulir.deskripsi);

    const faq = document.querySelector("[data-ppdb-faq]");
    if (faq && Array.isArray(data.faq)) {
      const frag = document.createDocumentFragment();
      data.faq.forEach((item) => {
        if (!item) return;
        const details = el("details");
        details.appendChild(el("summary", null, item.tanya || ""));
        details.appendChild(el("p", null, item.jawab || ""));
        frag.appendChild(details);
      });
      faq.replaceChildren(frag);
    }

    const cta = data.cta || {};
    setText("[data-ppdb-cta-eyebrow]", cta.eyebrow);
    setText("[data-ppdb-cta-judul]", cta.judul);
    setText("[data-ppdb-cta-desc]", cta.deskripsi);
    renderActions(
      "[data-ppdb-cta-actions]",
      [cta.tombolUtama, cta.tombolKedua],
      ["btn btn--amber", "btn btn--light"],
      true
    );
  }

  /* ---------- Pemuat ---------- */
  const fetchJson = (url, options) =>
    fetch(url, options).then((response) => {
      if (!response.ok) throw new Error(url + ": HTTP " + response.status);
      return response.json();
    });

  const load = (name) => {
    const localUrl = "content/" + name + ".json";
    if (!loadRemote) return fetchJson(localUrl, { cache: "no-cache" });
    // GitHub API selalu memberi isi terbaru (cache 60 detik), sedangkan
    // raw.githubusercontent.com bisa tertinggal sampai 5 menit.
    return fetchJson(GITHUB_API_BASE + localUrl + "?ref=main&t=" + Date.now(), {
      headers: { Accept: "application/vnd.github.raw" },
      cache: "no-store",
    })
      .catch(() => fetchJson(GITHUB_RAW_BASE + localUrl + "?t=" + Date.now(), { cache: "no-store" }))
      .catch(() => fetchJson(localUrl, { cache: "no-cache" }));
  };

  const job = (async () => {
    const identitasJob = load("identitas").then(renderIdentitas).catch(() => null);
    const tasks = [
      load("kontak").then(renderKontak).catch(() => null),
      identitasJob,
    ];

    if (page === "berita") {
      tasks.push(load("berita").then((data) => {
        if (Array.isArray(data.items)) renderBerita(data.items);
      }));
    } else if (page === "home") {
      tasks.push(Promise.all([
        identitasJob,
        load("berita"),
        load("guru").catch(() => null),
        load("beranda").catch(() => null),
      ]).then(([, berita, guru, beranda]) => {
        if (Array.isArray(berita.items)) renderHomeNews(berita.items);
        if (guru) renderKepalaSekolah(guru.kepalaSekolah);
        if (beranda) renderBeranda(beranda);
      }));
    } else if (page === "profil") {
      tasks.push(Promise.all([
        load("guru"),
        load("profil").catch(() => null),
      ]).then(([guru, profil]) => {
        renderGuru(guru.kepalaSekolah, guru.guru);
        if (profil) renderProfilPage(profil);
      }));
    } else if (page === "ppdb") {
      tasks.push(load("ppdb").then((data) => {
        if (data) renderPpdb(data);
      }));
    } else if (page === "kegiatan") {
      tasks.push(load("kegiatan").then((data) => {
        if (Array.isArray(data.items)) renderKegiatan(data.items);
      }));
    } else if (page === "galeri") {
      tasks.push(load("galeri").then((data) => {
        if (Array.isArray(data.items)) renderGaleri(data.items);
      }));
    }

    await Promise.all(tasks);
    return true;
  })().catch((error) => {
    console.warn("[konten] Konten dinamis tidak dimuat, memakai konten statis.", error.message);
    return false;
  });

  window.__contentReady = job;
})();
