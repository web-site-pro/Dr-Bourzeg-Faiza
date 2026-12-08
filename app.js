(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const pad = (value) => String(value).padStart(2, "0");
  const safeStorage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* Private browsing may disable storage. */ } }
  };
  let currentLang = ["ar", "fr", "en"].includes(safeStorage.get("clinic-language")) ? safeStorage.get("clinic-language") : "ar";
  let currentTheme = safeStorage.get("clinic-theme") === "dark" ? "dark" : "light";
  let toastTimer;

  const t = () => TRANSLATIONS[currentLang];
  const scrollMode = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const txt = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const substitute = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");
  const tel = (number) => String(number || "").replace(/[\s()-]/g, "");
  const categoryFor = (serviceId) => CONFIG.services.womenHealth.includes(serviceId) ? "womenHealth" : "aesthetics";
  const serviceText = (id) => t().services.items[id] || [id, ""];

  const ICONS = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.8c0 5.2-8.8 11-8.8 11S3.2 14 3.2 8.8A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 8.8 2.3Z"/><path d="M7.5 12h2.8l1.4-2.3 2.1 4 1.3-1.7h1.4"/></svg>',
    flower: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12c-4.7 0-5.1-5.8-1.8-7.1 2.2-.8 3.5 1.3 3.5 3.5 1.6-3.2 5.1-2.1 5.1.7 0 2.1-2.6 3.4-5.8 3.4Z"/><path d="M12 12c0 4.7-5.8 5.1-7.1 1.8-.8-2.2 1.3-3.5 3.5-3.5-3.2-1.6-2.1-5.1.7-5.1 2.1 0 3.4 2.6 3.4 5.8Zm0 0c4.7 0 5.1 5.8 1.8 7.1-2.2.8-3.5-1.3-3.5-3.5-1.6 3.2-5.1 2.1-5.1-.7 0-2.1 2.6-3.4 5.8-3.4Zm0 0c0-4.7 5.8-5.1 7.1-1.8.8 2.2-1.3 3.5-3.5 3.5 3.2 1.6 2.1 5.1-.7 5.1-2.1 0-3.4-2.6-3.4-5.8Z"/><circle cx="12" cy="12" r="1.6"/></svg>',
    ultrasound: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="12" height="17" rx="2"/><path d="M7 7h6M7 10h3M18 7c2.7 2.6 2.7 6.4 0 9M20 5c4 4 4 10 0 14"/><circle cx="10" cy="16" r="1"/></svg>',
    baby: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11c.4-3 2.4-5 5-5s4.6 2 5 5"/><path d="M5.5 12h13c0 5-2.4 8-6.5 8s-6.5-3-6.5-8Z"/><path d="M9.5 14.5h.01M14.5 14.5h.01M10 17c1.2 1 2.8 1 4 0M12 3v2"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M7.5 3v4M16.5 3v4M3.5 9h17M8 13h2M14 13h2M8 17h2"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.5A8.5 8.5 0 0 1 8.5 3.8 8.6 8.6 0 1 0 20.2 15.5Z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 6v5c0 5.1-3.4 8.4-8 10-4.6-1.6-8-4.9-8-10V6l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-3.1 3.1-5 7-5s6.3 1.9 7 5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 3.5h3l1.3 4-2 1.7a15.4 15.4 0 0 0 5.3 5.3l1.7-2 4 1.3v3c0 1.1-.9 2-2 2C10.2 18.8 5.2 13.8 5.2 7.5c0-1.1.9-2 2-2Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16ZM5 3l.7 1.3L7 5l-1.3.7L5 7l-.7-1.3L3 5l1.3-.7L5 3Z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8 8 0 0 1-3.2-.7L4 20l1.5-4.6a7.4 7.4 0 1 1 14.5-3.9Z"/><path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h6"/></svg>',
    laser: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 3 10 4-2 4-10-4 2-4Z"/><path d="m8 9-3 7M12 11l-2 7M17 12l-1 7M4 20h16"/><path d="m20 3 .7 1.5L22 5l-1.3.5L20 7l-.7-1.5L18 5l1.3-.5L20 3Z"/></svg>',
    droplet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s7 7.3 7 12a7 7 0 0 1-14 0c0-4.7 7-12 7-12Z"/><path d="M8.5 15.5a3.5 3.5 0 0 0 3.5 3.2"/></svg>',
    shieldHeart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 6v5c0 5.1-3.4 8.4-8 10-4.6-1.6-8-4.9-8-10V6l8-3Z"/><path d="M12 15s-3.5-2-3.5-4.2a1.8 1.8 0 0 1 3.5-.6 1.8 1.8 0 0 1 3.5.6C15.5 13 12 15 12 15Z"/></svg>',
    head: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 19c-2.7-.5-4-2.5-4-5 0-2 1-3.5 2.5-4.5C6.3 5.9 8.6 4 12 4c4 0 6.5 2.5 6.5 6 1.5 1 2.5 2.5 2.5 4.5 0 2.5-1.5 4.5-4 5"/><path d="M9 20v-2a3 3 0 0 1 6 0v2M12 8v2M9 12h.01M15 12h.01"/></svg>'
  };
  const icon = (name) => `<span class="icon-circle">${ICONS[name] || ICONS.heart}</span>`;

  const portraitSvg = (variant = "hero") => `<svg class="portrait-art" viewBox="0 0 340 420" role="img" aria-label="${txt(t().labels.imagePlaceholder)}">
    <ellipse cx="170" cy="396" rx="132" ry="17" fill="rgba(95,49,67,.12)"/>
    <path d="M82 394c4-63 25-106 69-119l19-4 19 4c44 13 65 56 69 119H82Z" fill="#fff8fa"/>
    <path d="M124 282c10-17 27-28 46-28s36 11 46 28l-17 41h-58l-17-41Z" fill="#f3dce4"/>
    <path d="M112 155c0-58 23-91 58-91 38 0 62 34 62 91v56c0 48-26 78-62 78s-58-31-58-80v-54Z" fill="#d9a18c"/>
    <path d="M108 168c-7-60 17-111 65-115 46-4 75 25 75 90-6-18-17-30-28-38-14 22-45 37-89 39l-1 68c-12-8-18-24-22-44Z" fill="#49303a"/>
    <path d="M111 174c-17-15-22-1-17 17 3 13 10 22 20 23M233 174c17-15 22-1 17 17-3 13-10 22-20 23" fill="#d9a18c"/>
    <path d="M139 181c6-5 13-5 19-1m27 0c6-4 13-4 19 1" fill="none" stroke="#4a3038" stroke-width="4" stroke-linecap="round"/>
    <path d="M157 185v22l-8 8c6 5 14 5 20 1m10 26c-10 7-23 7-34 0" fill="none" stroke="#996a62" stroke-width="3" stroke-linecap="round"/>
    <path d="M154 230c10 5 22 5 32 0" fill="none" stroke="#a66c6f" stroke-width="3" stroke-linecap="round"/>
    <path d="M103 349c25-23 51-34 67-34s43 11 67 34l-6 45H109l-6-45Z" fill="#a44366"/>
    <path d="M147 316 170 343l23-27" fill="none" stroke="#d8b476" stroke-width="3"/>
    <path d="M87 385c18-17 29-23 41-25m125 25c-18-17-29-23-41-25" fill="none" stroke="#fff" stroke-opacity=".58" stroke-width="2"/>
    ${variant === "about" ? "" : ""}
  </svg>`;

  function renderPortrait(variant) {
    const photo = CONFIG.photos?.[variant];
    const dimensions = CONFIG.photos?.dimensions?.doctor || { width: 1084, height: 1451 };
    const alt = CONFIG.photos?.alt?.[currentLang] || t().labels.photoAlt;
    return photo ? `<img class="portrait-image portrait-image-${variant}" src="${txt(photo)}" alt="${txt(alt)}" width="${Number(dimensions.width)}" height="${Number(dimensions.height)}" loading="${variant === "hero" ? "eager" : "lazy"}" decoding="async"${variant === "hero" ? ' fetchpriority="high"' : ""} data-image-fallback>` : portraitSvg(variant);
  }

  function navLinks(className = "") {
    const n = t().nav;
    const links = [["home", n.home], ["services", n.care], ["about", n.doctor], ["faq", n.faq], ["contact", n.contact]];
    return `${links.map(([id, label]) => `<a href="#${id}" data-menu-link>${txt(label)}</a>`).join("")}${className ? `<a class="button mobile-menu-book" href="#booking" data-menu-link>${txt(n.book)}</a>` : ""}`;
  }

  function renderHeader() {
    const n = t().nav;
    $("[data-nav-desktop]").innerHTML = navLinks();
    $("#mobile-menu").innerHTML = navLinks("mobile");
    $("[data-nav-desktop]").setAttribute("aria-label", n.home);
    $("#mobile-menu").setAttribute("aria-label", n.home);
    $("#language-select").value = currentLang;
    $("[data-clinic-name]").textContent = currentLang === "ar" ? CONFIG.doctorNameArabic : CONFIG.clinicName;
    $(".brand").setAttribute("aria-label", currentLang === "ar" ? CONFIG.doctorNameArabic : CONFIG.clinicName);
    $("[data-specialty]").textContent = currentLang === "ar" ? "طب النساء · التوليد · التجميل" : currentLang === "fr" ? "Gynécologie · Obstétrique · Esthétique" : "Gynecology · Obstetrics · Aesthetics";
    $("#menu-toggle").setAttribute("aria-label", $("#menu-toggle").getAttribute("aria-expanded") === "true" ? t().labels.close : t().labels.menu);
    $("#theme-toggle").setAttribute("aria-label", currentTheme === "dark" ? t().labels.light : t().labels.dark);
    $("#theme-toggle").setAttribute("aria-pressed", String(currentTheme === "dark"));
    $(".theme-icon").innerHTML = currentTheme === "dark" ? ICONS.sun : ICONS.moon;
    $(".header-book").textContent = n.book;
    $(".skip-link").textContent = t().labels.skip;
    $("#language-select").setAttribute("aria-label", t().labels.language);
  }

  function renderTrustValue(value, placeholder, suffix = "") {
    return value === null || value === undefined || value === "" ? `<span class="trust-value">—</span><small class="trust-note">${txt(placeholder)}</small>` : `<span class="trust-value" data-count-to="${Number(value)}" data-count-suffix="${txt(suffix)}">0</span>`;
  }

  function renderServiceCard(id, category) {
    const [name, description] = serviceText(id);
    const iconName = ({ pregnancy: "ultrasound", birth: "baby", gynecology: "heart", family: "heart", cycle: "calendar", fertility: "heart", menopause: "flower", screening: "shield", botox: "sparkle", fillers: "droplet", laserSkin: "laser", laserHair: "laser", rejuvenation: "flower" })[id] || "heart";
    return `<article class="service-card reveal"><span class="icon-circle">${ICONS[iconName]}</span><h4>${txt(name)}</h4><p>${txt(description)}</p><a class="text-link" href="#booking" data-book-service="${txt(id)}" data-category="${category}">${txt(t().services.book)}</a></article>`;
  }

  function renderHero() {
    const x = t().hero;
    const availability = CONFIG.acceptingNewPatients === true ? t().labels.newPatients : CONFIG.acceptingNewPatients === false ? t().labels.newPatientsClosed : t().labels.newPatientsUnknown;
    return `<section class="hero" id="home" aria-labelledby="hero-title"><div class="wrap hero-grid">
      <div class="hero-copy"><p class="eyebrow">${txt(x.eyebrow)}</p><h1 id="hero-title">${txt(x.title)}</h1><p class="hero-intro">${txt(x.text)}</p>
      <div class="hero-actions"><a class="button" href="#booking"><span>${txt(x.primary)}</span><span aria-hidden="true">↗</span></a><a class="button button-secondary" href="tel:${txt(tel(CONFIG.phoneMain))}">${ICONS.phone}<span>${txt(x.secondary)}</span></a></div>
      <div class="hero-proof"><span><i class="check-mark" aria-hidden="true">✓</i>${txt(x.proof1)}</span><span><i class="check-mark" aria-hidden="true">✓</i>${txt(x.proof2)}</span></div>
      <div class="opening-status" id="opening-status" role="status"><i class="status-dot" aria-hidden="true"></i><span data-opening-copy>${txt(x.noHours)}</span></div></div>
      <div class="hero-visual" aria-label="${txt(CONFIG.photos?.alt?.[currentLang] || t().labels.photoAlt)}"><div class="portrait-frame${CONFIG.photos?.hero ? " has-photo" : ""}">${renderPortrait("hero")}${CONFIG.photos?.hero ? `<div class="photo-missing" aria-hidden="true">${txt(t().labels.imagePlaceholder)}</div>` : `<div class="portrait-caption">${txt(t().labels.imagePlaceholder)}</div>`}</div>
      <div class="floating-badge badge-experience"><span class="icon-circle">${ICONS.heart}</span><span><strong>${txt(availability)}</strong><small>${txt(t().hero.proof1)}</small></span></div>
      <div class="floating-badge badge-patients"><span class="icon-circle">${ICONS.shield}</span><span><strong>${txt(t().labels.confidential)}</strong><small>${txt(t().hero.proof2)}</small></span></div></div>
    </div><a class="scroll-cue" href="#trust">${txt(x.scroll)}</a></section>`;
  }

  function renderTrust() {
    const x = t().trust;
    return `<section class="trust-section" id="trust" aria-label="${txt(x.title)}"><div class="wrap"><p class="trust-head">${txt(x.title)}</p><div class="trust-grid stagger">
      <div class="trust-item reveal"><span class="trust-value">${CONFIG.credentials.length ? CONFIG.credentials.length : "—"}</span><span class="trust-label">${txt(x.credentials)}</span><small class="trust-note">${CONFIG.credentials.length ? txt(CONFIG.credentials.join(" · ")) : txt(x.credentialEmpty)}</small></div>
      <div class="trust-item reveal">${renderTrustValue(CONFIG.experienceYears, x.yearsEmpty)}<span class="trust-label">${txt(x.experience)}</span></div>
      <div class="trust-item reveal">${renderTrustValue(CONFIG.patientsCount, x.patientsEmpty, "+")}<span class="trust-label">${txt(x.patients)}</span></div>
      <div class="trust-item reveal">${renderTrustValue(CONFIG.satisfactionPercent, x.satisfactionEmpty, "%")}<span class="trust-label">${txt(x.satisfaction)}</span></div>
      <div class="trust-item reveal"><span class="trust-value">${CONFIG.insurance.length ? txt(CONFIG.insurance.length) : "—"}</span><span class="trust-label">${txt(x.insurance)}</span><small class="trust-note">${CONFIG.insurance.length ? txt(CONFIG.insurance.join(" · ")) : txt(x.insuranceEmpty)}</small></div>
    </div></div></section>`;
  }

  function renderServices() {
    const x = t().services;
    return `<section class="section services-section" id="services" aria-labelledby="services-title"><div class="wrap"><div class="section-heading"><p class="eyebrow">${txt(x.eyebrow)}</p><h2 id="services-title">${txt(x.title)}</h2><p>${txt(x.intro)}</p></div>
      <div class="service-paths"><a class="service-path path-women" href="#women-services"><span class="path-icon">${ICONS.heart}</span><div><h3>${txt(x.women)}</h3><p>${txt(x.womenSub)}</p></div></a><a class="service-path path-aesthetic" href="#aesthetic-services"><span class="path-icon">${ICONS.sparkle}</span><div><h3>${txt(x.aesthetics)}</h3><p>${txt(x.aestheticsSub)}</p></div></a></div>
      <section class="service-group" id="women-services" aria-labelledby="women-services-title"><div class="service-group-head"><div><h3 id="women-services-title">${txt(x.women)}</h3><p>${txt(x.womenSub)}</p></div></div><div class="service-grid stagger">${CONFIG.services.womenHealth.map((id) => renderServiceCard(id, "womenHealth")).join("")}</div></section>
      <section class="service-group" id="aesthetic-services" aria-labelledby="aesthetic-services-title"><div class="service-group-head"><div><h3 id="aesthetic-services-title">${txt(x.aesthetics)}</h3><p>${txt(x.aestheticsSub)}</p></div></div><div class="service-grid stagger">${CONFIG.services.aesthetics.map((id) => renderServiceCard(id, "aesthetics")).join("")}</div></section>
    </div></section>`;
  }

  function renderAbout() {
    const x = t().about;
    return `<section class="section about-section" id="about" aria-labelledby="about-title"><div class="wrap about-grid">
      <div class="about-portrait"><div class="about-portrait-box${CONFIG.photos?.about ? " has-photo" : ""}">${renderPortrait("about")}${CONFIG.photos?.about ? `<div class="photo-missing" aria-hidden="true">${txt(t().labels.imagePlaceholder)}</div>` : `<div class="about-portrait-label">${txt(x.photo)}</div>`}</div></div>
      <div class="about-copy"><p class="eyebrow">${txt(x.eyebrow)}</p><h2 id="about-title">${txt(x.title)}</h2><p>${txt(x.text)}</p><blockquote class="about-quote">${txt(x.quote)}</blockquote>
      <h3>${txt(x.philosophyTitle)}</h3><ul class="principle-list">${x.principles.map((line) => `<li>${txt(line)}</li>`).join("")}</ul>
      <h3 class="timeline-title">${txt(x.timelineTitle)}</h3><ol class="timeline">${(CONFIG.credentials.length ? CONFIG.credentials : x.timeline).map((item) => `<li>${txt(item)}</li>`).join("")}</ol></div>
    </div></section>`;
  }

  function renderWhy() {
    const x = t().why;
    const icons = ["user", "shield", "sparkle", "chat", "heart"];
    return `<section class="section" aria-labelledby="why-title"><div class="wrap"><div class="section-heading"><p class="eyebrow">${txt(x.eyebrow)}</p><h2 id="why-title">${txt(x.title)}</h2></div><div class="why-grid stagger">${x.items.map(([title, body], i) => `<article class="why-card reveal">${icon(icons[i])}<h3>${txt(title)}</h3><p>${txt(body)}</p></article>`).join("")}</div></div></section>`;
  }

  function renderSteps() {
    const x = t().steps;
    return `<section class="section steps-section" aria-labelledby="steps-title"><div class="wrap"><div class="section-heading"><p class="eyebrow">${txt(x.eyebrow)}</p><h2 id="steps-title">${txt(x.title)}</h2></div><div class="steps-grid">${x.items.map(([title, body], i) => `<article class="step-card reveal"><div class="step-number">0${i + 1}</div><h3>${txt(title)}</h3><p>${txt(body)}</p></article>`).join("")}</div></div></section>`;
  }

  function renderResults() {
    if (!CONFIG.showResultsGallery || !Array.isArray(CONFIG.results) || CONFIG.results.length === 0) return "";
    const x = t().results;
    const cards = CONFIG.results.map((result, resultIndex) => {
      const caption = result.caption?.[currentLang] || result.id;
      const beforeAlt = result.alt?.[currentLang]?.before || caption;
      const afterAlt = result.alt?.[currentLang]?.after || caption;
      const before = Number(resultIndex * 2);
      const after = before + 1;
      const missing = `<span class="photo-missing" aria-hidden="true">${txt(t().labels.imagePlaceholder)}</span>`;
      let visual = "";
      if (result.type === "slider") {
        visual = `<div class="result-compare" style="--split:50%" data-result-slider>
          <button class="result-photo-trigger compare-image compare-before" type="button" data-lightbox-index="${before}" aria-label="${txt(x.openPhoto)} — ${txt(x.before)}: ${txt(beforeAlt)}"><span class="stacked-crop stacked-crop-top"><img src="${txt(result.beforeSrc)}" alt="${txt(beforeAlt)}" width="${Number(result.dimensions?.before?.width || 800)}" height="${Number(result.dimensions?.before?.height || 900)}" loading="lazy" decoding="async" data-image-fallback>${missing}</span></button>
          <button class="result-photo-trigger compare-image compare-after" type="button" data-lightbox-index="${after}" aria-label="${txt(x.openPhoto)} — ${txt(x.after)}: ${txt(afterAlt)}"><span class="stacked-crop stacked-crop-bottom"><img src="${txt(result.afterSrc)}" alt="${txt(afterAlt)}" width="${Number(result.dimensions?.after?.width || 800)}" height="${Number(result.dimensions?.after?.height || 900)}" loading="lazy" decoding="async" data-image-fallback>${missing}</span></button>
          <span class="result-glass-label label-before">${txt(x.before)}</span><span class="result-glass-label label-after">${txt(x.after)}</span>
          <input class="compare-range" type="range" min="0" max="100" value="50" dir="ltr" aria-label="${txt(x.compareLabel)}">
        </div>`;
      } else {
        const crop = Number(result.cropAfterRightPercent || 0);
        visual = `<div class="result-skin-pair" data-skin-toggle>
          <figure class="skin-shot skin-shot-before is-active"><button class="result-photo-trigger skin-photo" type="button" data-lightbox-index="${before}" aria-label="${txt(x.openPhoto)} — ${txt(x.before)}: ${txt(beforeAlt)}"><span class="photo-crop"><img src="${txt(result.beforeSrc)}" alt="${txt(beforeAlt)}" width="${Number(result.dimensions?.before?.width || 900)}" height="${Number(result.dimensions?.before?.height || 1000)}" loading="lazy" decoding="async" data-image-fallback>${missing}</span></button><figcaption>${txt(x.before)}</figcaption></figure>
          <figure class="skin-shot skin-shot-after"><button class="result-photo-trigger skin-photo" type="button" data-lightbox-index="${after}" aria-label="${txt(x.openPhoto)} — ${txt(x.after)}: ${txt(afterAlt)}"><span class="photo-crop photo-crop-after" style="--crop-right:${crop}%"><img src="${txt(result.afterSrc)}" alt="${txt(afterAlt)}" width="${Number(result.dimensions?.after?.width || 900)}" height="${Number(result.dimensions?.after?.height || 1000)}" loading="lazy" decoding="async" data-image-fallback>${missing}</span></button><figcaption>${txt(x.after)}</figcaption></figure>
          <button type="button" class="skin-toggle-button" aria-pressed="false">${txt(x.toggleToAfter)}</button>
        </div>`;
      }
      return `<article class="result-item" data-result-id="${txt(result.id)}"><h3>${txt(caption)}</h3>${visual}<a class="button button-secondary result-book" href="#booking" data-book-service="${txt(result.serviceId)}" data-category="${txt(result.category)}">${txt(x.bookService)}</a></article>`;
    }).join("");
    return `<section class="section results-section" aria-labelledby="results-title"><div class="wrap"><div class="section-heading results-heading"><p class="eyebrow">${txt(x.eyebrow)}</p><h2 id="results-title">${txt(x.title)}</h2></div><div class="results-grid">${cards}</div><p class="results-note">${txt(x.note)}</p></div></section>`;
  }

  function renderLightbox() {
    if (!CONFIG.results?.length) return "";
    const x = t().results;
    return `<div class="lightbox" id="results-lightbox" role="dialog" aria-modal="true" aria-labelledby="lightbox-title" aria-hidden="true" hidden><div class="lightbox-backdrop" data-lightbox-close></div><div class="lightbox-panel" role="document"><h2 id="lightbox-title" class="visually-hidden">${txt(x.lightboxTitle)}</h2><button type="button" class="lightbox-close" data-lightbox-close aria-label="${txt(x.closeLightbox)}">×</button><button type="button" class="lightbox-nav lightbox-prev" aria-label="${txt(x.previousPhoto)}">${currentLang === "ar" ? "→" : "←"}</button><div class="lightbox-media" id="lightbox-media"></div><button type="button" class="lightbox-nav lightbox-next" aria-label="${txt(x.nextPhoto)}">${currentLang === "ar" ? "←" : "→"}</button></div></div>`;
  }

  function renderTestimonials() {
    const x = t().testimonials;
    return `<section class="section testimonials-section" aria-labelledby="reviews-title"><div class="wrap"><div class="section-heading"><p class="eyebrow">${txt(x.eyebrow)}</p><h2 id="reviews-title">${txt(x.title)}</h2><p class="sample-notice">${txt(x.sample)}</p></div><div class="testimonial-track" id="testimonial-track" role="region" aria-label="${txt(x.title)}" tabindex="0">${x.items.map(([name, quote, sample]) => `<article class="testimonial-card"><div class="review-mark" aria-hidden="true">“</div><blockquote>“${txt(quote)}”</blockquote><div class="reviewer"><span class="review-avatar" aria-hidden="true">${txt(name.slice(0, 1))}</span><span><strong>${txt(name)}</strong><small>${txt(sample)}</small></span></div></article>`).join("")}</div><div class="carousel-controls"><button type="button" id="review-prev" aria-label="${txt(x.prev)}">${currentLang === "ar" ? "→" : "←"}</button><button type="button" id="review-next" aria-label="${txt(x.next)}">${currentLang === "ar" ? "←" : "→"}</button></div></div></section>`;
  }

  function renderFaq() {
    const x = t().faq;
    return `<section class="section" id="faq" aria-labelledby="faq-title"><div class="wrap"><div class="section-heading"><p class="eyebrow">${txt(x.eyebrow)}</p><h2 id="faq-title">${txt(x.title)}</h2></div><div class="faq-list">${x.items.map(([question, answer], i) => `<details class="faq-item"><summary id="faq-q-${i + 1}">${txt(question)}</summary><div class="faq-answer" role="region" aria-labelledby="faq-q-${i + 1}">${txt(answer)}</div></details>`).join("")}</div></div></section>`;
  }

  function renderTips() {
    const x = t().tips;
    const icons = ["baby", "droplet", "shieldHeart"];
    return `<section class="section section-tight" aria-labelledby="tips-title"><div class="wrap"><div class="section-heading"><p class="eyebrow">${txt(x.eyebrow)}</p><h2 id="tips-title">${txt(x.title)}</h2></div><div class="tips-grid stagger">${x.items.map(([title, body], i) => `<article class="tip-card reveal"><span class="tip-index">${ICONS[icons[i]]}</span><h3>${txt(title)}</h3><p>${txt(body)}</p></article>`).join("")}</div></div></section>`;
  }

  function renderBooking() {
    const x = t().booking;
    const options = (ids) => ids.map((id) => `<option value="${txt(id)}">${txt(serviceText(id)[0])}</option>`).join("");
    return `<section class="section booking-section" id="booking" aria-labelledby="booking-title"><div class="wrap booking-layout">
      <div class="booking-aside"><p class="eyebrow">${txt(x.eyebrow)}</p><h2 id="booking-title">${txt(x.title)}</h2><p>${txt(x.intro)}</p><div class="booking-aside-list"><div class="booking-aside-item">${icon("clock")}<span>${txt(t().hero.noHours)}</span></div><div class="booking-aside-item">${icon("shield")}<span>${txt(t().labels.confidential)}</span></div><div class="booking-aside-item">${icon("phone")}<span dir="ltr">${txt(CONFIG.phoneMain)}</span></div></div></div>
      <div class="booking-card">${CONFIG.hoursAreSample ? `<p class="booking-schedule-note">${txt(t().contact.sampleHoursNote)}</p>` : ""}<form class="booking-form" id="booking-form" novalidate>
        <div class="field"><label for="booking-name">${txt(x.name)}</label><input id="booking-name" name="name" autocomplete="name" required placeholder="${txt(x.namePlaceholder)}" aria-describedby="name-error"><span class="field-error" id="name-error" hidden></span></div>
        <div class="field"><label for="booking-phone">${txt(x.phone)}</label><input id="booking-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" dir="ltr" required placeholder="${txt(x.phonePlaceholder)}" aria-describedby="phone-hint phone-error"><span class="field-hint" id="phone-hint">+213 5 / 6 / 7…</span><span class="field-error" id="phone-error" hidden></span></div>
        <div class="field"><label for="booking-category">${txt(x.category)}</label><select id="booking-category" name="category"><option value="womenHealth">${txt(x.categoryWomen)}</option><option value="aesthetics">${txt(x.categoryAesthetic)}</option></select></div>
        <div class="field"><label for="booking-service">${txt(x.service)}</label><select id="booking-service" name="service" required><option value="">${txt(x.selectService)}</option>${options(CONFIG.services.womenHealth)}</select><span class="field-error" id="service-error" hidden></span></div>
        <div class="field"><label for="booking-date">${txt(x.date)}</label><select id="booking-date" name="date" required><option value="">${txt(x.datePlaceholder)}</option></select><span class="field-error" id="date-error" hidden></span></div>
        <div class="field"><label for="booking-time">${txt(x.time)}</label><select id="booking-time" name="time" required><option value="">${txt(x.timePlaceholder)}</option></select><span class="field-error" id="time-error" hidden></span></div>
        <fieldset class="field field-full"><legend>${txt(x.visit)}</legend><div class="radio-group"><label class="radio-option"><input type="radio" name="visit" value="first" checked><span>${txt(x.first)}</span></label><label class="radio-option"><input type="radio" name="visit" value="followup"><span>${txt(x.followup)}</span></label></div></fieldset>
        <div class="field field-full"><label for="booking-notes">${txt(x.notes)} <span class="field-hint">(${txt(t().labels.optional)})</span></label><textarea id="booking-notes" name="notes" maxlength="180" placeholder="${txt(x.notesPlaceholder)}"></textarea></div>
        <div class="booking-note"><span>${txt(x.privacyHint)}</span></div>
        <div class="booking-actions"><button class="button whatsapp-action" id="booking-whatsapp" type="button" ${CONFIG.whatsappDigits ? "" : "disabled"}>${ICONS.chat}<span>${txt(x.whatsapp)}</span></button><button class="button button-sms" id="booking-sms" type="button">${ICONS.chat}<span>${txt(x.sms)}</span></button><span class="not-configured">${txt(x.waMissing)}</span></div>
        <div class="booking-status" id="booking-status" role="status" aria-live="polite"><i class="success-check" aria-hidden="true">✓</i><span></span></div>
        <div class="booking-call"><a href="tel:${txt(tel(CONFIG.phoneMain))}">${txt(x.call)} · <bdi dir="ltr">${txt(CONFIG.phoneMain)}</bdi></a></div>
        <p class="privacy-footnote">${ICONS.shield}<span>${txt(x.privacy)}</span></p>
      </form></div>
    </div></section>`;
  }

  function zonedNow() {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: CONFIG.timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" }).formatToParts(new Date());
    const get = (type) => parts.find((part) => part.type === type)?.value || "";
    const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    return { year: Number(get("year")), month: Number(get("month")), day: Number(get("day")), hour: Number(get("hour")), minute: Number(get("minute")), weekday, iso: `${get("year")}-${get("month")}-${get("day")}` };
  }

  function dayName(day, style = "long") {
    // Use a UTC anchor so the displayed weekday is independent of the visitor's timezone.
    return new Intl.DateTimeFormat(t().locale, { weekday: style, timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 7 + day)));
  }

  function formatClock(value) {
    const [h, m] = value.split(":").map(Number);
    const date = new Date(Date.UTC(2024, 0, 1, h, m));
    return new Intl.DateTimeFormat(t().locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "UTC" }).format(date);
  }

  function renderHours() {
    const x = t().contact;
    const now = zonedNow();
    return `<table class="hours-table"><tbody>${Array.from({ length: 7 }, (_, day) => {
      const schedule = CONFIG.hours[day];
      const hoursText = schedule ? `${formatClock(schedule.open)} – ${formatClock(schedule.close)}` : txt(x.closed);
      return `<tr class="${day === now.weekday ? "is-today" : ""}"><th scope="row">${txt(dayName(day))}${day === now.weekday ? ` · ${txt(x.today)}` : ""}</th><td dir="ltr">${txt(hoursText)}</td></tr>`;
    }).join("")}</tbody></table>`;
  }

  function socialIcon(name) {
    if (name === "facebook") return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z"/></svg>';
    if (name === "instagram") return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3Zm0 2A2.5 2.5 0 0 0 5 7.5v9A2.5 2.5 0 0 0 7.5 19h9a2.5 2.5 0 0 0 2.5-2.5v-9A2.5 2.5 0 0 0 16.5 5h-9Z"/><path d="M12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm5-3.2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"/></svg>';
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.6 8.1a4.6 4.6 0 0 1-3.5-4.6h-3.4v12.1a2.9 2.9 0 1 1-2.9-2.9c.4 0 .8.1 1.1.2V9.4a6.4 6.4 0 1 0 5.2 6.2V9.5a8 8 0 0 0 4.6 1.5V7.6c-.4.1-.8.3-1.1.5Z"/></svg>';
  }

  function renderSocialLinks() {
    return Object.entries(CONFIG.social).filter(([, href]) => href).map(([name, href]) => `<a class="social-button social-${name}" href="${txt(href)}" target="_blank" rel="noopener noreferrer" aria-label="${txt(t().labels[name])}">${socialIcon(name)}</a>`).join("");
  }

  function renderContact() {
    const x = t().contact;
    const mapQuery = encodeURIComponent(`${CONFIG.address}, ${CONFIG.city}, ${CONFIG.country}`);
    return `<section class="section" id="contact" aria-labelledby="contact-title"><div class="wrap"><div class="section-heading"><p class="eyebrow">${txt(x.eyebrow)}</p><h2 id="contact-title">${txt(x.title)}</h2></div>
      <div class="contact-grid"><div class="contact-card"><h3>${txt(x.title)}</h3>
        <div class="contact-line">${icon("pin")}<div><strong>${txt(x.address)}</strong><p>${txt(CONFIG.address)}<br>${txt(CONFIG.city)}${currentLang === "ar" ? ` (${txt(CONFIG.cityArabic)})` : ""}, ${txt(CONFIG.country)}</p><a href="${txt(CONFIG.mapsUrl)}" target="_blank" rel="noopener noreferrer">${txt(x.directions)}</a></div></div>
        <div class="contact-line">${icon("phone")}<div><strong>${txt(x.phone)}</strong><p dir="ltr"><a href="tel:${txt(tel(CONFIG.phoneMain))}">${txt(CONFIG.phoneMain)}</a><br>${CONFIG.smsNumber ? `<a href="sms:${txt(tel(CONFIG.smsNumber))}">${txt(CONFIG.smsNumber)}</a><br>` : ""}<a href="tel:${txt(tel(CONFIG.landline))}">${txt(CONFIG.landline)}</a></p></div></div>
        <div class="contact-line">${icon("clock")}<div><strong>${txt(x.hours)}</strong><div class="hours-wrap">${renderHours()}</div><p class="hours-note">${txt(CONFIG.hoursAreSample ? x.sampleHoursNote : x.hoursNote)}</p></div></div>
        <div class="social-row"><span class="social-copy">${txt(x.socials)}</span>${renderSocialLinks()}</div>
      </div><div class="map-card"><iframe title="${txt(x.mapTitle)}" src="https://maps.google.com/maps?q=${mapQuery}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe><div class="map-overlay"><span><strong>${txt(x.mapTitle)}</strong><small>${txt(x.mapFallback)}</small></span><a class="button" href="${txt(CONFIG.mapsUrl)}" target="_blank" rel="noopener noreferrer">${txt(x.directions)}</a></div></div></div>
      <p class="emergency-note"><strong>${CONFIG.emergencyNumber ? `${txt(x.phone)}: <a href="tel:${txt(tel(CONFIG.emergencyNumber))}"><bdi dir="ltr">${txt(CONFIG.emergencyNumber)}</bdi></a>` : txt(x.emergencyMissing)}</strong> ${txt(x.emergency)}</p>
    </div></section>`;
  }

  function renderFooter() {
    const x = t().footer;
    return `<div class="site-footer"><div class="wrap"><div class="footer-grid"><div class="footer-about-col"><a class="brand footer-brand" href="#home"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 44 44"><path d="M22 37S7 28 7 18c0-7 9-10 15-3 6-7 15-4 15 3 0 10-15 19-15 19Z"/><path d="M22 10v22M14 22h16"/></svg></span><span class="brand-copy"><strong>${txt(currentLang === "ar" ? CONFIG.doctorNameArabic : CONFIG.clinicName)}</strong><small>${txt(CONFIG.city)} · ${txt(CONFIG.country)}</small></span></a><p class="footer-about">${txt(x.about)}</p></div>
      <div><h3 class="footer-title">${txt(t().nav.care)}</h3><ul class="footer-links"><li><a href="#women-services">${txt(t().services.women)}</a></li><li><a href="#aesthetic-services">${txt(t().services.aesthetics)}</a></li><li><a href="#about">${txt(t().nav.doctor)}</a></li><li><a href="#booking">${txt(t().nav.book)}</a></li></ul></div>
      <div class="footer-social-col"><h3 class="footer-title">${txt(x.social)}</h3><p class="footer-about">${txt(x.social)}</p><div class="social-row">${renderSocialLinks()}</div></div></div>
      <div class="footer-bottom"><p class="footer-disclaimer">${txt(x.disclaimer)}</p><p>© <span id="copyright-year">${new Date().getFullYear()}</span> ${txt(CONFIG.clinicName)} · ${txt(x.rights)}</p><a class="back-top" href="#home">${txt(x.back)}</a></div></div></div>`;
  }

  function renderPage() {
    renderHeader();
    const main = $("#main-content");
    main.innerHTML = [renderHero(), renderTrust(), renderServices(), renderAbout(), renderWhy(), renderSteps(), renderResults(), renderTestimonials(), renderFaq(), renderTips(), renderBooking(), renderContact()].join("");
    $("#lightbox-root").innerHTML = renderLightbox();
    $("#site-footer").innerHTML = renderFooter();
    $("#mobile-action-bar").innerHTML = `<a href="tel:${txt(tel(CONFIG.phoneMain))}">${txt(t().booking.call)}</a><a href="#booking" data-mobile-wa>${txt(t().booking.whatsapp)}</a><a href="${txt(CONFIG.mapsUrl)}" target="_blank" rel="noopener noreferrer">${txt(t().contact.directions)}</a>`;
    const wa = $("#floating-whatsapp");
    $("[data-wa-label]").textContent = t().booking.whatsapp;
    wa.setAttribute("aria-label", t().booking.whatsapp);
    if (CONFIG.whatsappDigits) {
      const hello = encodeURIComponent(t().booking.msgGreeting);
      wa.href = `https://wa.me/${txt(CONFIG.whatsappDigits)}?text=${hello}`;
      wa.target = "_blank";
      wa.rel = "noopener noreferrer";
      wa.removeAttribute("data-missing-wa");
    } else {
      wa.href = "#booking";
      wa.removeAttribute("target");
      wa.dataset.missingWa = "true";
    }
    document.documentElement.lang = t().lang;
    document.documentElement.dir = t().dir;
    document.title = t().metaTitle;
    $("meta[name='description']").content = t().metaDescription;
    $("meta[property='og:title']").content = t().metaTitle;
    $("meta[property='og:description']").content = t().metaDescription;
    const heroPhotoUrl = CONFIG.photos?.hero ? new URL(CONFIG.photos.hero, CONFIG.siteUrl || window.location.href).href : "";
    $("meta[property='og:image']").content = heroPhotoUrl;
    $("meta[name='twitter:title']").content = t().metaTitle;
    $("meta[name='twitter:description']").content = t().metaDescription;
    $("meta[name='twitter:image']").content = heroPhotoUrl;
    const canonical = $("#canonical-url");
    canonical.href = CONFIG.siteUrl || window.location.href.split("#")[0];
    $("#theme-toggle").setAttribute("aria-label", currentTheme === "dark" ? t().labels.light : t().labels.dark);
    renderSchema();
    populateBookingDates();
    updateOpeningStatus();
    setupInteractions();
    setupReveals();
  }

  function renderSchema() {
    const siteBase = CONFIG.siteUrl || window.location.href.split("#")[0];
    const heroPhotoUrl = CONFIG.photos?.hero ? new URL(CONFIG.photos.hero, CONFIG.siteUrl || window.location.href).href : undefined;
    const hours = Object.entries(CONFIG.hours).filter(([, value]) => value).map(([day, value]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][Number(day)],
      opens: value.open,
      closes: value.close
    }));
    const clinic = {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "Physician", "name": CONFIG.doctorName, "alternateName": CONFIG.doctorNameArabic, "image": heroPhotoUrl, "medicalSpecialty": ["Gynecology", "Obstetrics", "Aesthetic Medicine"], "telephone": tel(CONFIG.phoneMain), "url": CONFIG.siteUrl || undefined, "sameAs": Object.values(CONFIG.social).filter(Boolean), "worksFor": { "@id": `${siteBase}#clinic` } },
        { "@type": ["MedicalBusiness", "MedicalClinic"], "@id": `${siteBase}#clinic`, "name": CONFIG.clinicName, "image": heroPhotoUrl, "telephone": tel(CONFIG.phoneMain), "contactPoint": CONFIG.smsNumber ? [{ "@type": "ContactPoint", "telephone": tel(CONFIG.smsNumber), "contactType": "appointments", "availableLanguage": ["Arabic", "French", "English"] }] : undefined, "address": { "@type": "PostalAddress", "streetAddress": CONFIG.address, "addressLocality": CONFIG.city, "addressCountry": "DZ" }, "openingHoursSpecification": hours, "sameAs": Object.values(CONFIG.social).filter(Boolean), "url": CONFIG.siteUrl || undefined }
      ]
    };
    let script = $("#clinic-schema");
    if (!script) { script = document.createElement("script"); script.id = "clinic-schema"; script.type = "application/ld+json"; document.head.append(script); }
    script.textContent = JSON.stringify(clinic);
  }

  function populateBookingDates(preferredDate = "", preferredTime = "") {
    const dateSelect = $("#booking-date");
    if (!dateSelect) return;
    const now = zonedNow();
    const dates = [];
    for (let offset = 0; offset < 90 && dates.length < 35; offset++) {
      const date = new Date(Date.UTC(now.year, now.month - 1, now.day + offset));
      const day = date.getUTCDay();
      if (!CONFIG.hours[day]) continue;
      if (offset === 0) {
        const hours = CONFIG.hours[day];
        const [closeHour, closeMinute] = hours.close.split(":").map(Number);
        if (now.hour * 60 + now.minute >= closeHour * 60 + closeMinute) continue;
      }
      const iso = `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
      const label = new Intl.DateTimeFormat(t().locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(date);
      dates.push({ iso, day, label });
    }
    dateSelect.innerHTML = `<option value="">${txt(t().booking.datePlaceholder)}</option>${dates.map(({ iso, day, label }) => `<option value="${iso}">${txt(substitute(t().booking.dateOption, { day: dayName(day), date: label.replace(/^\S+\s*/, "") }))}</option>`).join("")}`;
    if (!dates.length) {
      dateSelect.disabled = true;
      dateSelect.insertAdjacentHTML("beforeend", `<option value="">${txt(t().booking.noDates)}</option>`);
    } else {
      dateSelect.disabled = false;
      dateSelect.value = dates.some((date) => date.iso === preferredDate) ? preferredDate : dates[0].iso;
    }
    populateBookingTimes(preferredTime);
  }

  function populateBookingTimes(preferredTime = "") {
    const dateSelect = $("#booking-date");
    const timeSelect = $("#booking-time");
    if (!dateSelect || !timeSelect) return;
    const iso = dateSelect.value;
    const x = t().booking;
    const empty = `<option value="">${txt(x.timePlaceholder)}</option>`;
    if (!iso) { timeSelect.innerHTML = empty; timeSelect.disabled = true; return; }
    const [year, month, day] = iso.split("-").map(Number);
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    const hours = CONFIG.hours[weekday];
    if (!hours) { timeSelect.innerHTML = empty; timeSelect.disabled = true; return; }
    const [openHour, openMinute] = hours.open.split(":").map(Number);
    const [closeHour, closeMinute] = hours.close.split(":").map(Number);
    const start = openHour * 60 + openMinute;
    const end = closeHour * 60 + closeMinute;
    const now = zonedNow();
    const nowMinutes = now.hour * 60 + now.minute;
    const times = [];
    for (let minute = start; minute < end; minute += 30) {
      if (iso === now.iso && minute <= nowMinutes) continue;
      const value = `${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`;
      times.push(value);
    }
    timeSelect.innerHTML = empty + times.map((value) => `<option value="${value}">${txt(formatClock(value))}</option>`).join("");
    timeSelect.disabled = !times.length;
    if (times.length) timeSelect.value = times.includes(preferredTime) ? preferredTime : times[0];
    const error = $("#time-error");
    if (error && !times.length) { error.textContent = x.noSlots; error.hidden = false; }
    else if (error) { error.hidden = true; error.textContent = ""; }
  }

  function updateOpeningStatus() {
    const status = $("#opening-status");
    const copy = $("[data-opening-copy]");
    if (!status || !copy) return;
    const now = zonedNow();
    const announce = (message) => { copy.textContent = CONFIG.hoursAreSample ? `${t().hero.sampleHoursPrefix} · ${message}` : message; };
    const current = CONFIG.hours[now.weekday];
    const currentMinute = now.hour * 60 + now.minute;
    const minuteValue = (clock) => { const [h, m] = clock.split(":").map(Number); return h * 60 + m; };
    const isOpen = current && currentMinute >= minuteValue(current.open) && currentMinute < minuteValue(current.close);
    status.classList.toggle("is-closed", !isOpen);
    if (isOpen) { announce(t().hero.statusOpen); return; }
    if (current && currentMinute < minuteValue(current.open)) { announce(substitute(t().hero.opensAt, { time: formatClock(current.open) })); return; }
    for (let offset = 1; offset <= 7; offset++) {
      const day = (now.weekday + offset) % 7;
      if (CONFIG.hours[day]) { announce(substitute(t().hero.opensNext, { day: dayName(day), time: formatClock(CONFIG.hours[day].open) })); return; }
    }
    announce(t().hero.noHours);
  }

  function showToast(message) {
    const region = $("#toast-region");
    region.innerHTML = `<div class="toast" role="status">${txt(message)}</div>`;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { region.innerHTML = ""; }, 4300);
  }

  function setFieldError(field, message) {
    const id = field.id === "booking-name" ? "name-error" : field.id === "booking-phone" ? "phone-error" : field.id === "booking-service" ? "service-error" : field.id === "booking-date" ? "date-error" : field.id === "booking-time" ? "time-error" : "";
    const err = id && $(`#${id}`);
    if (err) { err.textContent = message; err.hidden = !message; }
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function normalizeAlgerianMobile(value) {
    const normalizeNumerals = value.replace(/[٠-٩۰-۹]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) >= 0x06f0 ? digit.charCodeAt(0) - 0x06f0 + 48 : digit.charCodeAt(0) - 0x0660 + 48));
    const trimmed = normalizeNumerals.trim();
    const compact = trimmed.replace(/[\s().-]/g, "");
    if (/^0[567]\d{8}$/.test(compact)) return `+213${compact.slice(1)}`;
    if (/^\+213[567]\d{8}$/.test(compact)) return compact;
    if (/^213[567]\d{8}$/.test(compact)) return `+${compact}`;
    return null;
  }

  function bookingPayload() {
    const form = $("#booking-form");
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phoneInput = $("#booking-phone");
    const normalizedPhone = normalizeAlgerianMobile(String(data.get("phone") || ""));
    const service = String(data.get("service") || "");
    const date = String(data.get("date") || "");
    const time = String(data.get("time") || "");
    let valid = true;
    const nameField = $("#booking-name");
    const serviceField = $("#booking-service");
    const dateField = $("#booking-date");
    setFieldError(nameField, name ? "" : t().booking.required);
    setFieldError(phoneInput, normalizedPhone ? "" : t().booking.invalidPhone);
    setFieldError(serviceField, service ? "" : t().booking.required);
    if (!name) valid = false;
    if (!normalizedPhone) valid = false;
    if (!service) valid = false;
    if (!date) {
      setFieldError(dateField, t().booking.required);
      valid = false;
    } else if (!CONFIG.hours[new Date(`${date}T12:00:00Z`).getUTCDay()]) {
      setFieldError(dateField, t().booking.closedDate);
      valid = false;
    } else setFieldError(dateField, "");
    if (!time) { setFieldError($("#booking-time"), t().booking.required); valid = false; }
    else setFieldError($("#booking-time"), "");
    if (!valid) {
      const firstInvalid = $("[aria-invalid='true']", form) || (!service ? $("#booking-service") : !date ? $("#booking-date") : $("#booking-time"));
      if (firstInvalid) { firstInvalid.focus({ preventScroll: true }); firstInvalid.scrollIntoView({ behavior: scrollMode(), block: "center" }); }
      return null;
    }
    const [year, month, day] = date.split("-").map(Number);
    const dateLabel = new Intl.DateTimeFormat(t().locale, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
    const visit = data.get("visit") === "followup" ? t().booking.visitFollowup : t().booking.visitFirst;
    const details = [
      t().booking.msgGreeting,
      `${t().booking.msgName}: ${name}`,
      `${t().booking.msgPhone}: ${normalizedPhone}`,
      `${t().booking.msgService}: ${serviceText(service)[0]}`,
      `${t().booking.msgDate}: ${dateLabel}`,
      `${t().booking.msgTime}: ${formatClock(time)}`,
      `${t().booking.msgVisit}: ${visit}`,
      data.get("notes") ? `${t().booking.msgNotes}: ${String(data.get("notes")).trim()}` : "",
      t().booking.msgThanks
    ].filter(Boolean);
    return { name, phone: normalizedPhone, category: data.get("category"), service, date, time, visit, message: details.join("\n") };
  }

  function showBookingSuccess() {
    const status = $("#booking-status");
    status.querySelector("span").textContent = t().booking.success;
    status.classList.add("is-visible");
  }

  function sendBooking(channel) {
    const payload = bookingPayload();
    if (!payload) return;
    const encoded = encodeURIComponent(payload.message);
    if (channel === "whatsapp") {
      if (!CONFIG.whatsappDigits) { showToast(t().booking.waMissing); return; }
      const url = `https://wa.me/${CONFIG.whatsappDigits}?text=${encoded}`;
      window.open(url, "_blank", "noopener,noreferrer");
      showBookingSuccess();
      return;
    }
    const isApple = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const smsUrl = `sms:${tel(CONFIG.smsNumber || CONFIG.phoneMain)}${isApple ? "&" : "?"}body=${encoded}`;
    window.location.href = smsUrl;
    showBookingSuccess();
  }

  function preserveFormState() {
    const form = $("#booking-form");
    if (!form) return null;
    return Object.fromEntries(new FormData(form).entries());
  }

  function restoreFormState(state) {
    if (!state) return;
    const category = $("#booking-category");
    category.value = state.category || "womenHealth";
    updateServiceOptions(state.service);
    $("#booking-name").value = state.name || "";
    $("#booking-phone").value = state.phone || "";
    $("#booking-notes").value = state.notes || "";
    const visit = $(`input[name="visit"][value="${state.visit === "followup" ? "followup" : "first"}"]`);
    if (visit) visit.checked = true;
    populateBookingDates(state.date || "");
    populateBookingTimes(state.time || "");
  }

  function updateServiceOptions(preferred = "") {
    const category = $("#booking-category").value;
    const ids = category === "aesthetics" ? CONFIG.services.aesthetics : CONFIG.services.womenHealth;
    const select = $("#booking-service");
    const placeholder = `<option value="">${txt(t().booking.selectService)}</option>`;
    select.innerHTML = placeholder + ids.map((id) => `<option value="${txt(id)}">${txt(serviceText(id)[0])}</option>`).join("");
    select.value = ids.includes(preferred) ? preferred : (ids[0] || "");
  }

  function setupInteractions() {
    const menuButton = $("#menu-toggle");
    const mobileMenu = $("#mobile-menu");
    menuButton.onclick = () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? t().labels.close : t().labels.menu);
      mobileMenu.hidden = !open;
      document.body.classList.toggle("menu-open", open);
    };
    $$("[data-menu-link]").forEach((link) => link.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "false"); mobileMenu.hidden = true; document.body.classList.remove("menu-open");
    }));
    $("#language-select").onchange = (event) => {
      const state = preserveFormState();
      currentLang = event.target.value;
      safeStorage.set("clinic-language", currentLang);
      renderPage();
      restoreFormState(state);
    };
    $("#theme-toggle").onclick = () => {
      currentTheme = currentTheme === "dark" ? "light" : "dark";
      safeStorage.set("clinic-theme", currentTheme);
      document.documentElement.dataset.theme = currentTheme;
      renderHeader();
    };
    $("#booking-category").onchange = () => updateServiceOptions();
    $("#booking-date").onchange = () => populateBookingTimes();
    $("#booking-phone").oninput = () => setFieldError($("#booking-phone"), "");
    $("#booking-name").oninput = () => setFieldError($("#booking-name"), "");
    $("#booking-sms").onclick = () => sendBooking("sms");
    $("#booking-whatsapp").onclick = () => sendBooking("whatsapp");

    $$("[data-book-service]").forEach((link) => link.addEventListener("click", () => {
      const category = link.dataset.category;
      const service = link.dataset.bookService;
      $("#booking-category").value = category;
      updateServiceOptions(service);
      $("#booking-name").focus({ preventScroll: true });
    }));

    const wa = $("#floating-whatsapp");
    wa.onclick = (event) => {
      if (wa.dataset.missingWa === "true") {
        event.preventDefault();
        document.querySelector("#booking").scrollIntoView({ behavior: scrollMode() });
        showToast(t().booking.waMissing);
      }
    };
    const mobileWa = $("[data-mobile-wa]");
    mobileWa.onclick = (event) => {
      if (!CONFIG.whatsappDigits) { event.preventDefault(); document.querySelector("#booking").scrollIntoView({ behavior: scrollMode() }); showToast(t().booking.waMissing); }
    };

    const track = $("#testimonial-track");
    const moveReview = (direction) => {
      const card = $(".testimonial-card", track);
      track.scrollBy({ left: direction * (card?.getBoundingClientRect().width + 16 || 300), behavior: scrollMode() });
    };
    $("#review-prev").onclick = () => moveReview(currentLang === "ar" ? 1 : -1);
    $("#review-next").onclick = () => moveReview(currentLang === "ar" ? -1 : 1);

    setupResultInteractions();
    updateOpeningStatus();
  }

  function setupResultInteractions() {
    $$('[data-image-fallback]').forEach((image) => {
      image.addEventListener("error", () => {
        image.parentElement.classList.add("is-missing");
        image.hidden = true;
      }, { once: true });
    });
    $$('[data-result-slider]').forEach((slider) => {
      const range = $(".compare-range", slider);
      range.addEventListener("input", () => { slider.style.setProperty("--split", `${range.value}%`); });
    });
    $$('[data-skin-toggle]').forEach((pair) => {
      const button = $(".skin-toggle-button", pair);
      button.onclick = () => {
        const showingAfter = pair.classList.toggle("show-after");
        button.setAttribute("aria-pressed", String(showingAfter));
        button.textContent = showingAfter ? t().results.toggleToBefore : t().results.toggleToAfter;
      };
    });

    const lightbox = $("#results-lightbox");
    if (!lightbox) return;
    const slides = CONFIG.results.flatMap((result) => [
      { result, side: "before" },
      { result, side: "after" }
    ]);
    const media = $("#lightbox-media", lightbox);
    const closeButton = $(".lightbox-close", lightbox);
    let activeIndex = 0;
    let returnFocus = null;
    let touchStartX = 0;

    const showSlide = (index) => {
      activeIndex = (index + slides.length) % slides.length;
      const { result, side } = slides[activeIndex];
      const dimensions = result.dimensions?.[side] || { width: 900, height: 1000 };
      const src = result[`${side}Src`];
      const alt = result.alt?.[currentLang]?.[side] || result.caption?.[currentLang] || result.id;
      const cropClass = result.type === "slider" ? `lightbox-stacked lightbox-stacked-${side}` : (side === "after" && result.cropAfterRightPercent ? "lightbox-crop-after" : "");
      const isStacked = result.type === "slider";
      media.innerHTML = `<div class="lightbox-image-frame ${cropClass}" style="--crop-right:${Number(result.cropAfterRightPercent || 0)}%"><img src="${txt(src)}" alt="${txt(alt)}" width="${Number(dimensions.width)}" height="${Number(dimensions.height)}" decoding="async" data-image-fallback><span class="photo-missing" aria-hidden="true">${txt(t().labels.imagePlaceholder)}</span></div>`;
      const image = $("img", media);
      image.style.objectPosition = isStacked ? (side === "before" ? "top" : "bottom") : "center";
      lightbox.dataset.activeIndex = String(activeIndex);
    };
    const open = (index, trigger) => {
      returnFocus = trigger;
      showSlide(index);
      lightbox.hidden = false;
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("lightbox-open");
      closeButton.focus({ preventScroll: true });
    };
    const close = () => {
      lightbox.hidden = true;
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("lightbox-open");
      if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    };
    $$('[data-lightbox-index]').forEach((button) => button.addEventListener("click", () => open(Number(button.dataset.lightboxIndex), button)));
    $(".lightbox-prev", lightbox).onclick = () => showSlide(activeIndex - 1);
    $(".lightbox-next", lightbox).onclick = () => showSlide(activeIndex + 1);
    $$('[data-lightbox-close]', lightbox).forEach((button) => button.addEventListener("click", close));
    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "Escape") { event.preventDefault(); close(); return; }
      if (event.key === "ArrowLeft") { event.preventDefault(); showSlide(activeIndex + (currentLang === "ar" ? 1 : -1)); return; }
      if (event.key === "ArrowRight") { event.preventDefault(); showSlide(activeIndex + (currentLang === "ar" ? -1 : 1)); return; }
      if (event.key !== "Tab") return;
      const focusable = $$("button:not([disabled])", lightbox);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    media.addEventListener("touchstart", (event) => { touchStartX = event.changedTouches[0].screenX; }, { passive: true });
    media.addEventListener("touchend", (event) => {
      const delta = event.changedTouches[0].screenX - touchStartX;
      if (Math.abs(delta) > 55) showSlide(activeIndex + (delta > 0 ? -1 : 1));
    }, { passive: true });
  }

  function setupReveals() {
    const revealItems = $$(".reveal");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      setupCounters(true);
      return;
    }
    const observer = new IntersectionObserver((entries, obs) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); obs.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: "0px 0px -30px 0px" });
    revealItems.forEach((item) => observer.observe(item));
    setupCounters();
  }

  function setupCounters(reduced = false) {
    const counters = $$('[data-count-to]');
    if (!counters.length) return;
    if (!("IntersectionObserver" in window) || reduced) {
      counters.forEach((element) => { element.textContent = `${Number(element.dataset.countTo).toLocaleString(t().locale)}${element.dataset.countSuffix || ""}`; });
      return;
    }
    const countObserver = new IntersectionObserver((entries, obs) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const target = Number(element.dataset.countTo);
      const suffix = element.dataset.countSuffix || "";
      const start = performance.now();
      const duration = 900;
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = `${Math.round(target * eased).toLocaleString(t().locale)}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      obs.unobserve(element);
    }), { threshold: .65 });
    counters.forEach((counter) => countObserver.observe(counter));
  }

  function setDocumentTheme() {
    document.documentElement.dataset.theme = currentTheme;
  }

  function boot() {
    setDocumentTheme();
    renderPage();
    const header = $("#site-header");
    const progress = $("#scroll-progress-bar");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        header.classList.toggle("is-scrolled", window.scrollY > 12);
        const total = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = total > 0 ? Math.min(1, window.scrollY / total) : 0;
        progress.style.transform = `scaleX(${ratio})`;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => populateBookingTimes($("#booking-time")?.value || ""), { passive: true });
    window.setInterval(updateOpeningStatus, 60_000);
    window.setInterval(() => {
      const before = $("#booking-date")?.value;
      const preferredTime = $("#booking-time")?.value || "";
      populateBookingDates(before || "", preferredTime);
    }, 60_000);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && $("#menu-toggle").getAttribute("aria-expanded") === "true") { $("#menu-toggle").click(); $("#menu-toggle").focus(); }
    });
    onScroll();
  }

  document.addEventListener("DOMContentLoaded", boot, { once: true });
})();
