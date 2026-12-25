/* =========================================================
   SD Negeri Anjir Pasar Kota II.2 — main.js
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Tahun berjalan ---------- */
  $$("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Header saat scroll ---------- */
  const header = $("#siteHeader");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Tombol kembali ke atas ---------- */
  const toTop = document.createElement("button");
  toTop.type = "button";
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", "Kembali ke bagian atas halaman");
  toTop.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-chevron"/></svg>';
  document.body.appendChild(toTop);
  const updateToTop = () => toTop.classList.toggle("is-visible", window.scrollY > 500);
  updateToTop();
  window.addEventListener("scroll", updateToTop, { passive: true });
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  });

  /* ---------- Menu mobile ---------- */
  const navToggle = $("#navToggle");
  const nav = $("#primaryNav");
  if (navToggle && nav) {
    const closeNav = () => {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    };
    navToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    $$("a", nav).forEach((link) => link.addEventListener("click", closeNav));
    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 960) closeNav();
    });
  }

  /* ---------- Animasi saat elemen masuk layar ---------- */
  const reveals = $$(".reveal");
  if (reveals.length) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-visible"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      reveals.forEach((el) => io.observe(el));
    }
  }

  /* ---------- Counter statistik ---------- */
  const counters = $$("[data-count]");
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    if (prefersReduced) {
      el.textContent = target.toLocaleString("id-ID");
      return;
    }
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased).toLocaleString("id-ID");
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (counters.length) {
    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCount);
    } else {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCount(entry.target);
            counterObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach((el) => counterObserver.observe(el));
    }
  }

  /* ---------- Filter + pencarian (kegiatan, berita, galeri) ---------- */
  function initFilters() {
    $$("[data-filter-group]").forEach((group, groupIndex) => {
      const buttons = $$(".chip[data-filter]", group);
      const scope = group.closest(".container") || document;
      const items = $$("[data-category]", scope);
      if (!buttons.length || !items.length) return;

      let activeFilter = "all";
      let query = "";
      const normalize = (value) => (value || "").toLowerCase().replace(/\s+/g, " ").trim();

      const heading = normalize($("h1") ? $("h1").textContent : "");
      const label = heading.includes("galeri")
        ? "momen"
        : heading.includes("berita")
          ? "berita"
          : "kegiatan";

      const search = document.createElement("div");
      search.className = "filter-search";
      search.innerHTML =
        '<label class="sr-only" for="filter-search-' + groupIndex + '">Cari ' + label + "</label>" +
        '<svg class="icon" aria-hidden="true"><use href="#i-zoom"/></svg>' +
        '<input type="search" id="filter-search-' + groupIndex + '" placeholder="Cari ' + label + '..." autocomplete="off">';
      group.before(search);
      const searchInput = $("input", search);

      const empty = document.createElement("p");
      empty.className = "filter-empty";
      empty.setAttribute("role", "status");
      empty.hidden = true;
      empty.textContent = "Tidak ada " + label + " yang cocok dengan pencarian.";
      group.after(empty);

      const matches = (item) => !query || normalize(item.textContent).includes(query);

      const updateCounts = () => {
        buttons.forEach((btn) => {
          const filter = btn.dataset.filter;
          const countEl = $(".count", btn);
          if (!countEl) return;
          const total = items.filter(
            (item) =>
              (filter === "all" || item.dataset.category === filter) && matches(item)
          ).length;
          countEl.textContent = "(" + total + ")";
        });
      };

      const apply = () => {
        buttons.forEach((btn) =>
          btn.classList.toggle("is-active", btn.dataset.filter === activeFilter)
        );
        items.forEach((item) => {
          const show =
            (activeFilter === "all" || item.dataset.category === activeFilter) && matches(item);
          item.hidden = !show;
          if (show) {
            item.classList.remove("is-visible");
            // paksa animasi ulang
            void item.offsetWidth;
            item.classList.add("is-visible");
          }
        });
        updateCounts();
        empty.hidden = items.some((item) => !item.hidden);
      };

      buttons.forEach((btn) =>
        btn.addEventListener("click", () => {
          activeFilter = btn.dataset.filter;
          apply();
        })
      );

      if (searchInput) {
        searchInput.addEventListener("input", () => {
          query = normalize(searchInput.value);
          apply();
        });
      }

      apply();
    });
  }

  /* ---------- Utilitas overlay (lightbox & modal) ---------- */
  const lockScroll = (lock) => {
    document.body.style.overflow = lock ? "hidden" : "";
  };
  const openOverlay = (el) => {
    if (!el) return;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    lockScroll(true);
    const focusable = $("button, a[href], input, select, textarea", el);
    if (focusable) focusable.focus({ preventScroll: true });
  };
  const closeOverlay = (el) => {
    if (!el) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    if (!$(".lightbox.is-open, .modal.is-open")) lockScroll(false);
  };

  /* ---------- Lightbox galeri ---------- */
  function initLightbox() {
    const lightbox = $("#lightbox");
    if (lightbox) {
      const preview = $("#lightboxPreview", lightbox);
      const titleEl = $("#lightboxTitle", lightbox);
      const descEl = $("#lightboxDesc", lightbox);
      let lastTrigger = null;
      let navItems = [];
      let navIndex = 0;

      const controls = document.createElement("div");
      controls.className = "lightbox__nav";
      controls.innerHTML =
        '<button class="lightbox__nav-btn" type="button" data-lightbox-prev aria-label="Momen sebelumnya">' +
        '<svg class="icon" aria-hidden="true"><use href="#i-chevron"/></svg></button>' +
        '<button class="lightbox__nav-btn" type="button" data-lightbox-next aria-label="Momen berikutnya">' +
        '<svg class="icon" aria-hidden="true"><use href="#i-chevron"/></svg></button>';

      const openLightbox = (item) => {
        const art = $(".thumb__art, .thumb__photo", item);
        const theme = item.dataset.theme || "thumb--1";
        if (preview) {
          preview.className = "lightbox__preview " + theme;
          preview.innerHTML = "";
          if (art) preview.appendChild(art.cloneNode(true));
          if (navItems.length > 1) preview.appendChild(controls);
        }
        if (titleEl) titleEl.textContent = item.dataset.title || "Dokumentasi sekolah";
        if (descEl) descEl.textContent = item.dataset.desc || "";
        lastTrigger = item;
        openOverlay(lightbox);
      };

      const step = (direction) => {
        if (navItems.length < 2) return;
        navIndex = (navIndex + direction + navItems.length) % navItems.length;
        openLightbox(navItems[navIndex]);
      };

      $$(".gallery-item").forEach((item) => {
        item.addEventListener("click", () => {
          navItems = $$(".gallery-item").filter((entry) => !entry.hidden);
          navIndex = Math.max(0, navItems.indexOf(item));
          openLightbox(item);
        });
      });

      $$("[data-close-lightbox]", lightbox).forEach((btn) =>
        btn.addEventListener("click", () => {
          closeOverlay(lightbox);
          if (lastTrigger) lastTrigger.focus({ preventScroll: true });
        })
      );

      lightbox.addEventListener("click", (event) => {
        if (event.target.closest("[data-lightbox-prev]")) step(-1);
        if (event.target.closest("[data-lightbox-next]")) step(1);
      });

      document.addEventListener("keydown", (event) => {
        if (!lightbox.classList.contains("is-open")) return;
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          step(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          step(1);
        }
      });
    }
  }

  /* ---------- Modal berita ---------- */
  function initArticleModal() {
    const articleModal = $("#articleModal");
    if (articleModal) {
      const titleEl = $("#articleTitle", articleModal);
      const metaEl = $("#articleMeta", articleModal);
      const bodyEl = $("#articleBody", articleModal);
      let lastTrigger = null;

      $$("[data-article]").forEach((trigger) => {
        trigger.addEventListener("click", (event) => {
          event.preventDefault();
          if (titleEl) titleEl.textContent = trigger.dataset.title || "";
          if (metaEl) metaEl.textContent = trigger.dataset.meta || "";
          if (bodyEl) {
            bodyEl.innerHTML = "";
            (trigger.dataset.body || "").split("|").forEach((paragraph) => {
              const p = document.createElement("p");
              p.textContent = paragraph.trim();
              if (p.textContent) bodyEl.appendChild(p);
            });
          }
          lastTrigger = trigger;
          openOverlay(articleModal);
        });
      });

      $$("[data-close-modal]", articleModal).forEach((btn) =>
        btn.addEventListener("click", () => {
          closeOverlay(articleModal);
          if (lastTrigger) lastTrigger.focus({ preventScroll: true });
        })
      );
    }
  }

  // klik latar gelap, Escape, dan jebakan fokus untuk semua overlay
  $$(".lightbox, .modal").forEach((overlay) => {
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closeOverlay(overlay);
    });
  });
  document.addEventListener("keydown", (event) => {
    const openOverlays = $$(".lightbox.is-open, .modal.is-open");
    if (event.key === "Escape") {
      if (!openOverlays.length) return;
      event.preventDefault();
      openOverlays.forEach(closeOverlay);
      return;
    }
    if (event.key !== "Tab" || !openOverlays.length) return;

    const overlay = openOverlays[openOverlays.length - 1];
    const focusable = $$(
      "button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
      overlay
    ).filter((el) => !el.disabled && el.offsetParent !== null);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* ---------- Konten dinamis (CMS) ---------- */
  const contentReady =
    window.__contentReady && typeof window.__contentReady.then === "function"
      ? window.__contentReady
      : Promise.resolve();

  const startContent = () => {
    initFilters();
    initLightbox();
    initArticleModal();
  };
  contentReady.then(startContent, startContent);

  /* ---------- Formulir PPDB & Kontak → Google Sheets (Apps Script) ---------- */
  // URL Web App diisi lewat CMS: menu Kontak → "URL penerima formulir"
  // (content/kontak.json, field urlFormulir), lalu dipasang oleh content.js
  // ke atribut data-endpoint pada tiap formulir.
  const PESAN_FORM = {
    ppdb: {
      sukses: "Terima kasih! Data pendaftaran telah diterima panitia. Panitia akan menghubungi Anda untuk verifikasi berkas di sekolah.",
      gagal: "Pendaftaran gagal dikirim. Periksa koneksi internet, lalu coba lagi. Data yang Anda isi masih tersimpan di halaman ini.",
    },
    kontak: {
      sukses: "Pesan Anda telah terkirim. Terima kasih telah menghubungi kami!",
      gagal: "Pesan gagal dikirim. Periksa koneksi internet, lalu coba lagi. Tulisan Anda masih tersimpan di halaman ini.",
    },
  };
  const PESAN_BELUM_AKTIF =
    "Formulir daring belum diaktifkan. Silakan hubungi sekolah melalui WhatsApp atau telepon yang tercantum di halaman ini.";

  $$("form[data-validate]").forEach((form) => {
    const status = $(".form-status", form);
    const statusTeks = $("[data-status-teks]", status) || status;
    const tombol = $('button[type="submit"]', form);
    const labelTombol = tombol ? tombol.textContent : "";
    const jenis = form.dataset.jenis === "ppdb" ? "ppdb" : "kontak";
    const pesan = PESAN_FORM[jenis];
    let mengirim = false;

    const tampilkanStatus = (teks, error) => {
      if (!status) return;
      statusTeks.textContent = teks;
      status.classList.toggle("is-error", Boolean(error));
      status.classList.add("is-visible");
      status.setAttribute("role", error ? "alert" : "status");
    };

    const setInvalid = (field, invalid) => {
      field.classList.toggle("is-invalid", invalid);
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (mengirim) return;
      let firstInvalid = null;

      $$("input[required], select[required], textarea[required]", form).forEach((input) => {
        const field = input.closest(".field");
        if (!field) return;
        let invalid = !input.value.trim();

        if (!invalid && input.type === "email") {
          invalid = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        }
        if (!invalid && input.type === "tel") {
          invalid = input.value.replace(/\D/g, "").length < 8;
        }
        if (!invalid && input.type === "checkbox") {
          invalid = !input.checked;
        }

        setInvalid(field, invalid);
        if (invalid && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        firstInvalid.focus({ preventScroll: false });
        if (status) status.classList.remove("is-visible");
        return;
      }

      const endpoint = String(form.dataset.endpoint || "").trim();
      if (!/^https:\/\//i.test(endpoint)) {
        tampilkanStatus(PESAN_BELUM_AKTIF, true);
        return;
      }

      const isi = {};
      new FormData(form).forEach((value, key) => {
        isi[key] = key === "setuju"
          ? (value ? "ya" : "tidak")
          : (typeof value === "string" ? value.trim() : value);
      });
      const payload = Object.assign({ jenis, halaman: location.href }, isi);

      mengirim = true;
      if (tombol) {
        tombol.disabled = true;
        tombol.textContent = "Mengirim…";
      }
      if (status) status.classList.remove("is-visible");

      // Content-Type text/plain (CORS-safelisted) menghindari preflight pada
      // Web App Apps Script; balasannya berupa JSON {ok:true,...} yang bisa dibaca.
      fetch(endpoint, {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(payload),
      })
        .then((res) => {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then((hasil) => {
          if (!hasil || hasil.ok !== true) {
            throw new Error((hasil && hasil.pesan) || "Gagal menyimpan data");
          }
          tampilkanStatus(pesan.sukses, false);
          form.reset();
          $$(".field.is-invalid", form).forEach((f) => f.classList.remove("is-invalid"));
        })
        .catch(() => {
          tampilkanStatus(pesan.gagal, true);
        })
        .finally(() => {
          mengirim = false;
          if (tombol) {
            tombol.disabled = false;
            tombol.textContent = labelTombol;
          }
        });
    });

    // hapus status error saat pengguna mengetik
    $$("input, select, textarea", form).forEach((input) => {
      input.addEventListener("input", () => {
        const field = input.closest(".field");
        if (field) field.classList.remove("is-invalid");
      });
    });
  });
})();
