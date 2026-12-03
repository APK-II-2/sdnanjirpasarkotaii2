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
    "check", "pin", "phone", "mail", "arrow",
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
    document.querySelectorAll("[data-kontak-telepon]").forEach((node) => {
      if (!data.telepon) return;
      node.textContent = data.telepon;
      if (node.tagName === "A") node.setAttribute("href", phoneHref(data.telepon));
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
    const tasks = [load("kontak").then(renderKontak).catch(() => null)];

    if (page === "berita") {
      tasks.push(load("berita").then((data) => {
        if (Array.isArray(data.items)) renderBerita(data.items);
      }));
    } else if (page === "home") {
      tasks.push(Promise.all([
        load("berita"),
        load("guru").catch(() => null),
      ]).then(([berita, guru]) => {
        if (Array.isArray(berita.items)) renderHomeNews(berita.items);
        if (guru) renderKepalaSekolah(guru.kepalaSekolah);
      }));
    } else if (page === "profil") {
      tasks.push(load("guru").then((data) => {
        renderGuru(data.kepalaSekolah, data.guru);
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
