/* =========================================================
   Kayu Rasa — interaksi halaman
   ---------------------------------------------------------
   GANTI NOMOR WHATSAPP DI SINI:
   - Gunakan format internasional tanpa tanda + dan tanpa spasi.
   - Contoh: 6281234567890
   ========================================================= */
(function () {
  "use strict";

  const CONFIG = {
    businessName: "Kayu Rasa",
    waNumber: "6281234567890", // <-- ganti dengan nomor WhatsApp bisnis Anda
    reviewsKey: "kayuRasaReviewsV1",
    baseReviewCount: 42,
    baseReviewSum: 206, // 38 x 5 bintang + 4 x 4 bintang = 4.9/5
  };

  const BASE_DISTRIBUTION = { 5: 38, 4: 4, 3: 0, 2: 0, 1: 0 };

  const DEFAULT_REVIEWS = [
    {
      id: "default-1",
      name: "Rina P.",
      product: "Meja Makan Minimalis",
      rating: 5,
      text: "Meja makannya rapi banget, ukuran pas dengan ruang makan kami. Prosesnya juga jelas: dari konsultasi, DP, sampai pengiriman diinfokan lewat WhatsApp.",
      date: "2026-11-18T10:00:00+07:00",
      location: "Sleman",
    },
    {
      id: "default-2",
      name: "Bima S.",
      product: "Meja Kerja Kayu Solid",
      rating: 5,
      text: "Saya minta meja kerja 140 cm dengan laci. Hasilnya kokoh, permukaan halus, dan finishingnya tidak bau. Update progresnya rutin, jadi tenang.",
      date: "2026-10-02T10:00:00+07:00",
      location: "Bantul",
    },
    {
      id: "default-3",
      name: "Dewi A.",
      product: "Kursi Cafe Kayu",
      rating: 5,
      text: "Pesan 12 kursi untuk kafe kecil. Semua datang rapi dan kuat. Banyak pelanggan yang tanya kursinya beli di mana. Recommended.",
      date: "2026-09-21T10:00:00+07:00",
      location: "Kota Yogyakarta",
    },
    {
      id: "default-4",
      name: "Yoga P.",
      product: "Set Meja Kursi Custom",
      rating: 4,
      text: "Hasil akhirnya bagus dan proporsinya pas. Sempat mundur satu hari dari estimasi karena antrean, tapi admin komunikatif dan kirim foto progres.",
      date: "2026-08-14T10:00:00+07:00",
      location: "Sleman",
    },
  ];

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  let localReviews = [];
  let selectedRating = 5;
  let toastTimer = null;

  /* ---------- Util ---------- */
  function normalizePhone(value) {
    let digits = String(value || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.indexOf("0") === 0) digits = "62" + digits.slice(1);
    else if (digits.indexOf("8") === 0) digits = "62" + digits;
    else if (digits.indexOf("62") !== 0) digits = "62" + digits;
    return digits;
  }

  function isValidPhone(value) {
    const digits = normalizePhone(value);
    return digits.length >= 10 && digits.length <= 15;
  }

  function formatWaDisplay(value) {
    if (!value) return "";
    return isValidPhone(value) ? "+" + normalizePhone(value) : value;
  }

  function formatDate(value) {
    try {
      return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(value));
    } catch (error) {
      return "";
    }
  }

  function getInitials(name) {
    const words = String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2);
    if (!words.length) return "KR";
    return words.map((word) => word.charAt(0)).join("").toUpperCase();
  }

  function showToast(message) {
    const toast = $("#toast");
    const toastMessage = $("#toast-message");
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("show");
    }, 4200);
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (typeof text === "string") element.textContent = text;
    return element;
  }

  /* ---------- WhatsApp links ---------- */
  function updateWhatsAppLinks() {
    $$("[data-wa-link]").forEach((link) => {
      const message =
        link.getAttribute("data-wa-message") ||
        "Halo " + CONFIG.businessName + ", saya ingin konsultasi.";
      link.href =
        "https://wa.me/" +
        CONFIG.waNumber +
        "?text=" +
        encodeURIComponent(message);
    });
  }

  /* ---------- Header, menu, nav ---------- */
  function initHeader() {
    const header = $("#site-header");
    const menuToggle = $("#menu-toggle");
    const mobileMenu = $("#mobile-menu");
    const iconMenu = $("#icon-menu");
    const iconClose = $("#icon-close");

    if (!header) return;

    const setMenu = (open) => {
      if (!menuToggle || !mobileMenu) return;
      mobileMenu.classList.toggle("hidden", !open);
      header.classList.toggle("menu-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
      if (iconMenu) iconMenu.classList.toggle("hidden", open);
      if (iconClose) iconClose.classList.toggle("hidden", !open);
    };

    if (menuToggle && mobileMenu) {
      menuToggle.addEventListener("click", () => {
        setMenu(mobileMenu.classList.contains("hidden"));
      });

      $$("#mobile-menu a").forEach((link) => {
        link.addEventListener("click", () => setMenu(false));
      });

      document.addEventListener("click", (event) => {
        const isOpen = !mobileMenu.classList.contains("hidden");
        if (!isOpen) return;
        if (
          !mobileMenu.contains(event.target) &&
          !menuToggle.contains(event.target)
        ) {
          setMenu(false);
        }
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") setMenu(false);
      });
    }

    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 14);
    };
    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();

    const navLinks = $$(".nav-link");
    const sectionIds = ["beranda", "katalog", "ulasan", "cara-pesan"];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((link) => {
              link.classList.toggle(
                "active",
                link.getAttribute("href") === "#" + entry.target.id
              );
            });
          });
        },
        { rootMargin: "-38% 0px -55% 0px", threshold: 0 }
      );
      sections.forEach((section) => navObserver.observe(section));
    }
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    const items = $$(".reveal");
    if (!items.length) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach((item) => observer.observe(item));
  }

  /* ---------- Ulasan ---------- */
  function loadLocalReviews() {
    try {
      const raw = window.localStorage.getItem(CONFIG.reviewsKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (review) =>
            review &&
            typeof review.id === "string" &&
            typeof review.name === "string" &&
            typeof review.text === "string" &&
            Number(review.rating) >= 1 &&
            Number(review.rating) <= 5
        )
        .slice(0, 20);
    } catch (error) {
      return [];
    }
  }

  function saveLocalReviews() {
    try {
      window.localStorage.setItem(
        CONFIG.reviewsKey,
        JSON.stringify(localReviews.slice(0, 20))
      );
    } catch (error) {
      // localStorage bisa diblokir di mode privat. Ulasan tetap tampil di sesi ini.
    }
  }

  function createReviewCard(review) {
    const card = createElement("article", "review-card");
    card.dataset.reviewId = review.id;

    const top = createElement("div", "review-top");
    const stars = createElement(
      "div",
      "stars text-[15px] leading-none",
      "★".repeat(Number(review.rating)) +
        "☆".repeat(5 - Number(review.rating))
    );
    stars.setAttribute(
      "aria-label",
      Number(review.rating) + " dari 5 bintang"
    );
    top.appendChild(stars);

    if (review.product) {
      top.appendChild(
        createElement("span", "review-product", review.product)
      );
    }

    card.appendChild(top);
    card.appendChild(createElement("p", "review-text", review.text));

    const footer = createElement("div", "review-footer");
    footer.appendChild(
      createElement("span", "avatar", getInitials(review.name))
    );

    const person = createElement("div", "min-w-0");
    person.appendChild(createElement("p", "review-name", review.name));

    const metaParts = [];
    if (review.location) metaParts.push(review.location);
    const formattedDate = formatDate(review.date);
    if (formattedDate) metaParts.push(formattedDate);
    person.appendChild(
      createElement(
        "p",
        "review-meta",
        metaParts.length ? metaParts.join(" · ") : "Pelanggan Kayu Rasa"
      )
    );
    footer.appendChild(person);

    if (review.local) {
      const deleteButton = createElement("button", "review-delete", "Hapus");
      deleteButton.type = "button";
      deleteButton.setAttribute("aria-label", "Hapus ulasan " + review.name);
      footer.appendChild(deleteButton);
    }

    card.appendChild(footer);
    return card;
  }

  function renderReviews(highlightId) {
    const grid = $("#review-grid");
    if (!grid) return;

    const allReviews = localReviews
      .concat(DEFAULT_REVIEWS)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    grid.innerHTML = "";

    if (!allReviews.length) {
      grid.appendChild(
        createElement(
          "p",
          "review-empty",
          "Belum ada ulasan. Jadilah yang pertama menulis ulasan."
        )
      );
      return;
    }

    allReviews.forEach((review) => {
      const card = createReviewCard(review);
      if (highlightId && review.id === highlightId) {
        card.classList.add("is-new");
      }
      grid.appendChild(card);
    });
  }

  function renderRatingSummary() {
    const averageElement = $("#rating-average");
    const countElement = $("#rating-count");
    const starsElement = $("#rating-stars");
    if (!averageElement || !countElement) return;

    const totalCount = CONFIG.baseReviewCount + localReviews.length;
    const localSum = localReviews.reduce(
      (sum, review) => sum + Number(review.rating),
      0
    );
    const average = (CONFIG.baseReviewSum + localSum) / totalCount;

    averageElement.textContent = average.toFixed(1);
    countElement.textContent = String(totalCount);

    if (starsElement) {
      starsElement.setAttribute(
        "aria-label",
        "Rating " + average.toFixed(1) + " dari 5"
      );
    }

    const distribution = Object.assign({}, BASE_DISTRIBUTION);
    localReviews.forEach((review) => {
      const rating = Number(review.rating);
      distribution[rating] = (distribution[rating] || 0) + 1;
    });

    [1, 2, 3, 4, 5].forEach((rating) => {
      const bar = document.getElementById("bar-" + rating);
      if (!bar) return;
      const percentage = totalCount
        ? Math.round(((distribution[rating] || 0) / totalCount) * 100)
        : 0;
      bar.style.width = percentage + "%";
    });
  }

  function paintStars(value) {
    const buttons = $$("#review-stars .star-btn");
    const ratingInput = $("#review-rating");
    const ratingLabel = $("#review-rating-label");

    buttons.forEach((button) => {
      const rating = Number(button.dataset.rating);
      button.classList.toggle("active", rating <= value);
      button.setAttribute("aria-pressed", String(rating === value));
    });

    if (ratingInput) ratingInput.value = String(value);
    if (ratingLabel) ratingLabel.textContent = value + " dari 5";
  }

  function setRating(value) {
    selectedRating = value;
    paintStars(value);
  }

  function initReviewDialog() {
    const dialog = $("#review-dialog");
    const openButton = $("#open-review");
    const closeButton = $("#close-review");
    const form = $("#review-form");
    const nameInput = $("#review-name");
    const productInput = $("#review-product");
    const textInput = $("#review-text");
    const nameError = $("#review-error-name");
    const textError = $("#review-error-text");
    const countElement = $("#review-count");
    const starButtons = $$("#review-stars .star-btn");

    if (!dialog || !openButton || !form) return;

    const openDialog = () => {
      nameError.textContent = "";
      textError.textContent = "";
      nameInput.classList.remove("has-error");
      textInput.classList.remove("has-error");

      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
        dialog.style.display = "block";
      }

      document.body.classList.add("no-scroll");
      window.setTimeout(() => nameInput.focus(), 80);
    };

    const closeDialog = () => {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
        dialog.style.display = "none";
        document.body.classList.remove("no-scroll");
      }
    };

    openButton.addEventListener("click", openDialog);
    if (closeButton) closeButton.addEventListener("click", closeDialog);

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });

    dialog.addEventListener("close", () => {
      document.body.classList.remove("no-scroll");
    });

    starButtons.forEach((button) => {
      button.addEventListener("click", () => {
        setRating(Number(button.dataset.rating));
      });
      button.addEventListener("mouseenter", () => {
        paintStars(Number(button.dataset.rating));
      });
      button.addEventListener("focus", () => {
        paintStars(Number(button.dataset.rating));
      });
    });

    const starsGroup = $("#review-stars");
    if (starsGroup) {
      starsGroup.addEventListener("mouseleave", () => paintStars(selectedRating));
      starsGroup.addEventListener("blur", () => paintStars(selectedRating), true);
    }

    if (textInput && countElement) {
      textInput.addEventListener("input", () => {
        countElement.textContent = textInput.value.length + "/500";
      });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = nameInput.value.trim();
      const text = textInput.value.trim();
      let firstInvalid = null;

      nameError.textContent = "";
      textError.textContent = "";
      nameInput.classList.remove("has-error");
      textInput.classList.remove("has-error");

      if (name.length < 2) {
        nameError.textContent = "Nama minimal 2 karakter.";
        nameInput.classList.add("has-error");
        firstInvalid = nameInput;
      }

      if (text.length < 10) {
        textError.textContent = "Tulis ulasan minimal 10 karakter.";
        textInput.classList.add("has-error");
        if (!firstInvalid) firstInvalid = textInput;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const review = {
        id: "local-" + Date.now(),
        name: name,
        product: productInput.value || "",
        rating: selectedRating,
        text: text,
        date: new Date().toISOString(),
        location: "Pelanggan Kayu Rasa",
        local: true,
      };

      localReviews.unshift(review);
      localReviews = localReviews.slice(0, 20);
      saveLocalReviews();
      renderReviews(review.id);
      renderRatingSummary();

      form.reset();
      setRating(5);
      if (countElement) countElement.textContent = "0/500";
      closeDialog();
      showToast("Terima kasih! Ulasan Anda sudah ditambahkan.");
    });

    const reviewGrid = $("#review-grid");
    if (reviewGrid) {
      reviewGrid.addEventListener("click", (event) => {
        const deleteButton = event.target.closest(".review-delete");
        if (!deleteButton) return;

        const card = deleteButton.closest(".review-card");
        if (!card) return;

        const reviewId = card.dataset.reviewId;
        const review = localReviews.find((item) => item.id === reviewId);
        if (!review) return;

        const confirmed = window.confirm(
          'Hapus ulasan dari "' + review.name + '" ini?'
        );
        if (!confirmed) return;

        localReviews = localReviews.filter((item) => item.id !== reviewId);
        saveLocalReviews();
        renderReviews();
        renderRatingSummary();
        showToast("Ulasan berhasil dihapus.");
      });
    }
  }

  /* ---------- Form pemesanan ---------- */
  function getOrderData() {
    return {
      name: ($("#customer-name") || {}).value || "",
      wa: ($("#customer-wa") || {}).value || "",
      product: ($("#product-select") || {}).value || "",
      length: ($("#dim-length") || {}).value || "",
      width: ($("#dim-width") || {}).value || "",
      height: ($("#dim-height") || {}).value || "",
      quantity: ($("#quantity") || {}).value || "",
      finishing: ($("#finishing") || {}).value || "",
      notes: ($("#notes") || {}).value || "",
      terms: Boolean($("#terms") && $("#terms").checked),
    };
  }

  function buildOrderMessage(data, preview) {
    const empty = (value, fallback) => value || fallback;
    const previewFallback = "Belum diisi";

    const name = empty(
      data.name.trim(),
      preview ? previewFallback : "-"
    );
    const wa = empty(
      formatWaDisplay(data.wa.trim()),
      preview ? previewFallback : "-"
    );
    const product = empty(
      data.product,
      preview ? "Belum dipilih" : "-"
    );

    const hasAnyDimension = data.length || data.width || data.height;
    const dimensions = hasAnyDimension
      ? [data.length || "—", data.width || "—", data.height || "—"].join(
          " × "
        ) + " cm"
      : preview
      ? "Belum diisi"
      : "-";

    const quantity = empty(data.quantity, "1");
    const finishing = empty(
      data.finishing,
      preview ? "Belum dipilih" : "-"
    );
    const notes = empty(data.notes.trim(), "-");

    return [
      "Halo " + CONFIG.businessName + ", saya ingin memesan furniture custom.",
      "",
      "*DETAIL PESANAN*",
      "• Nama: " + name,
      "• WhatsApp: " + wa,
      "• Produk: " + product,
      "• Ukuran: " + dimensions,
      "• Jumlah: " + quantity + " unit",
      "• Finishing: " + finishing,
      "• Catatan: " + notes,
      "",
      "*KONFIRMASI*",
      "Saya memahami estimasi pengerjaan 3–4 hari kerja (tergantung antrean) dan ketentuan DP 50% sebelum produksi.",
      "",
      "Mohon konfirmasi ketersediaan, harga final, dan jadwal pengerjaan. Terima kasih.",
    ].join("\n");
  }

  function clearFieldError(field, errorElement) {
    if (field) {
      field.classList.remove("has-error");
      field.removeAttribute("aria-invalid");
    }
    if (errorElement) errorElement.textContent = "";
  }

  function setFieldError(field, errorElement, message) {
    if (field) {
      field.classList.add("has-error");
      field.setAttribute("aria-invalid", "true");
    }
    if (errorElement) errorElement.textContent = message;
  }

  function initOrderForm() {
    const form = $("#order-form");
    if (!form) return;

    const nameInput = $("#customer-name");
    const waInput = $("#customer-wa");
    const productInput = $("#product-select");
    const lengthInput = $("#dim-length");
    const widthInput = $("#dim-width");
    const heightInput = $("#dim-height");
    const quantityInput = $("#quantity");
    const finishingInput = $("#finishing");
    const notesInput = $("#notes");
    const termsInput = $("#terms");
    const notesCount = $("#notes-count");
    const preview = $("#wa-preview");
    const copyButton = $("#copy-preview");

    const errorMap = [
      [nameInput, $("#error-name")],
      [waInput, $("#error-wa")],
      [productInput, $("#error-product")],
      [lengthInput, $("#error-length")],
      [widthInput, $("#error-width")],
      [heightInput, $("#error-height")],
      [quantityInput, $("#error-quantity")],
      [finishingInput, $("#error-finishing")],
    ];

    const updatePreview = () => {
      if (preview) {
        preview.textContent = buildOrderMessage(getOrderData(), true);
      }
    };

    const updateNotesCount = () => {
      if (notesInput && notesCount) {
        notesCount.textContent = notesInput.value.length + "/500";
      }
    };

    form.addEventListener("input", updatePreview);
    form.addEventListener("change", updatePreview);

    if (notesInput) {
      notesInput.addEventListener("input", updateNotesCount);
    }

    errorMap.forEach(([field, errorElement]) => {
      if (!field) return;
      const clear = () => clearFieldError(field, errorElement);
      field.addEventListener("input", clear);
      field.addEventListener("change", clear);
    });

    if (termsInput) {
      termsInput.addEventListener("change", () => {
        const termsError = $("#error-terms");
        if (termsError) termsError.textContent = "";
      });
    }

    if (copyButton) {
      copyButton.addEventListener("click", () => {
        const text = preview ? preview.textContent : "";
        if (!text) return;

        const done = () => showToast("Pratinjau pesan berhasil disalin.");
        const fallbackCopy = () => {
          const helper = document.createElement("textarea");
          helper.value = text;
          helper.setAttribute("readonly", "");
          helper.style.position = "fixed";
          helper.style.opacity = "0";
          document.body.appendChild(helper);
          helper.select();
          try {
            document.execCommand("copy");
            done();
          } catch (error) {
            showToast("Salin manual: pilih teks pratinjau di atas.");
          }
          document.body.removeChild(helper);
        };

        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(done).catch(fallbackCopy);
        } else {
          fallbackCopy();
        }
      });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      errorMap.forEach(([field, errorElement]) =>
        clearFieldError(field, errorElement)
      );
      const termsError = $("#error-terms");
      if (termsError) termsError.textContent = "";

      const data = getOrderData();
      let firstInvalid = null;

      const markInvalid = (field, errorElement, message) => {
        setFieldError(field, errorElement, message);
        if (!firstInvalid) firstInvalid = field;
      };

      if (data.name.trim().length < 2) {
        markInvalid(
          nameInput,
          $("#error-name"),
          "Nama minimal 2 karakter."
        );
      }

      if (!isValidPhone(data.wa)) {
        markInvalid(
          waInput,
          $("#error-wa"),
          "Masukkan nomor WhatsApp yang valid (contoh: 0812 3456 7890)."
        );
      }

      if (!data.product) {
        markInvalid(
          productInput,
          $("#error-product"),
          "Pilih produk yang ingin dibuat."
        );
      }

      const dimensionFields = [
        [data.length, lengthInput, $("#error-length"), "panjang"],
        [data.width, widthInput, $("#error-width"), "lebar"],
        [data.height, heightInput, $("#error-height"), "tinggi"],
      ];

      dimensionFields.forEach(([value, field, errorElement, label]) => {
        const number = Number(value);
        if (!value || !Number.isFinite(number) || number < 1 || number > 500) {
          markInvalid(
            field,
            errorElement,
            "Isi ukuran " + label + " antara 1–500 cm."
          );
        }
      });

      const quantity = Number(data.quantity);
      if (
        !data.quantity ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 50
      ) {
        markInvalid(
          quantityInput,
          $("#error-quantity"),
          "Jumlah unit harus 1–50."
        );
      }

      if (!data.finishing) {
        markInvalid(
          finishingInput,
          $("#error-finishing"),
          "Pilih jenis finishing."
        );
      }

      if (!data.terms) {
        if (termsError) {
          termsError.textContent =
            "Centang persetujuan estimasi dan ketentuan DP sebelum mengirim.";
        }
        if (!firstInvalid) firstInvalid = termsInput;
      }

      if (firstInvalid) {
        firstInvalid.focus({ preventScroll: true });
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        showToast("Periksa kembali data yang ditandai.");
        return;
      }

      const message = buildOrderMessage(data, false);
      const url =
        "https://wa.me/" +
        CONFIG.waNumber +
        "?text=" +
        encodeURIComponent(message);

      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showToast("Membuka WhatsApp... Periksa pesan sebelum dikirim.");
    });

    $$("[data-product]").forEach((button) => {
      button.addEventListener("click", () => {
        const product = button.dataset.product;
        if (!product || !productInput) return;

        const optionExists = Array.from(productInput.options).some(
          (option) => option.value === product
        );
        productInput.value = optionExists ? product : "Custom Lainnya";
        productInput.dispatchEvent(new Event("change", { bubbles: true }));

        const orderSection = $("#pesan");
        if (orderSection) {
          orderSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        const orderCard = $(".order-card");
        if (orderCard) {
          orderCard.classList.add("is-highlighted");
          window.setTimeout(
            () => orderCard.classList.remove("is-highlighted"),
            1600
          );
        }

        window.setTimeout(() => {
          if (nameInput) nameInput.focus({ preventScroll: true });
        }, 550);

        showToast(
          'Model "' + product + '" dipilih. Lengkapi ukuran Anda.'
        );
      });
    });

    updatePreview();
    updateNotesCount();
    setRating(5);
  }

  /* ---------- Init ---------- */
  function init() {
    localReviews = loadLocalReviews();
    updateWhatsAppLinks();
    initHeader();
    initReveal();
    initReviewDialog();
    initOrderForm();
    renderReviews();
    renderRatingSummary();
    setRating(5);

    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  init();
})();
