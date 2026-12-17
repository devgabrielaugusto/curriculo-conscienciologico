(function () {
    const data = window.SITE_DATA;
    if (!data) return;

    // -------------------------------------------------------------------------
    // 1. Hero & Stats
    // -------------------------------------------------------------------------
    const { profile, featuredResources, featuredUpdate, curriculum, gescons, lives, tenepes } = data;

    document.getElementById("hero-handle").textContent = profile.handle;
    document.getElementById("hero-name").textContent = profile.name;
    document.getElementById("hero-tagline").innerHTML = profile.tagline;

    const socialsEl = document.getElementById("hero-socials");
    socialsEl.innerHTML = profile.socials
        .map(
            (s) => `
            <a class="social-pill" href="${s.url}" target="_blank" rel="noopener noreferrer" aria-label="${s.name} (${s.handle})">
                <i class="${s.icon}" aria-hidden="true"></i>
                <span>${s.name}</span>
            </a>`
        )
        .join("");

    const resourcesGridEl = document.getElementById("resources-grid");
    if (resourcesGridEl && featuredResources) {
        resourcesGridEl.innerHTML = featuredResources
            .map(
                (res) => `
                <a class="resource-card" href="${res.url}" target="_blank" rel="noopener noreferrer">
                    <div class="resource-icon" aria-hidden="true">
                        <i class="${res.icon}"></i>
                    </div>
                    <div class="resource-body">
                        <span class="resource-tag">${res.tag}</span>
                        <h3 class="resource-title">${res.title}</h3>
                        <p class="resource-subtitle">${res.subtitle}</p>
                    </div>
                    <i class="fa-solid fa-arrow-up-right-from-square resource-arrow" aria-hidden="true"></i>
                </a>`
            )
            .join("");
    }

    const statsEl = document.getElementById("hero-stats");
    statsEl.innerHTML = profile.stats
        .map(
            (st) => `
            <div class="stat-item">
                <span class="stat-value">${st.value}</span>
                <span class="stat-label">${st.label}</span>
            </div>`
        )
        .join("");

    // -------------------------------------------------------------------------
    // 2. Featured Update (auto-thumbnail from YouTube link, no image upload needed)
    // -------------------------------------------------------------------------
    function extractYouTubeId(url) {
        if (!url) return null;
        const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/live\/)([A-Za-z0-9_-]{11})/);
        return match ? match[1] : null;
    }

    const updateEl = document.getElementById("featured-update");
    const ytLink = (featuredUpdate.links || []).find((l) => extractYouTubeId(l.url));
    const ytId = ytLink ? extractYouTubeId(ytLink.url) : null;
    const mediaSrc = featuredUpdate.image || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null);

    let mediaHtml = "";
    if (mediaSrc) {
        const imgTag = `<img src="${mediaSrc}" alt="${featuredUpdate.imageAlt || featuredUpdate.title}" loading="lazy" decoding="async">`;
        if (ytLink) {
            mediaHtml = `
                <a class="update-media" href="${ytLink.url}" target="_blank" rel="noopener noreferrer" aria-label="Assistir ${featuredUpdate.title}">
                    ${imgTag}
                    <div class="live-play-badge" aria-hidden="true">
                        <span><i class="fa-solid fa-play"></i></span>
                    </div>
                </a>`;
        } else {
            mediaHtml = `<div class="update-media">${imgTag}</div>`;
        }
    } else {
        updateEl.classList.add("update-card--no-media");
    }

    updateEl.innerHTML = `
        ${mediaHtml}
        <div class="update-info">
            <div class="update-badge-row">
                <span class="pill-accent">${featuredUpdate.eventTag}</span>
                <span class="update-date">
                    <i class="fa-regular fa-calendar-days" aria-hidden="true"></i>
                    ${featuredUpdate.date}
                </span>
            </div>
            <h3 class="update-title">${featuredUpdate.title}</h3>
            <p class="update-description">${featuredUpdate.description}</p>
            <div class="update-links">
                ${featuredUpdate.links
                    .map(
                        (link) => `
                    <a href="${link.url}" target="_blank" rel="noopener noreferrer"
                       class="btn ${link.primary ? "btn-primary" : "btn-secondary"}">
                        <i class="${link.icon}" aria-hidden="true"></i>
                        ${link.label}
                    </a>`
                    )
                    .join("")}
            </div>
        </div>`;

    // -------------------------------------------------------------------------
    // 3. Minicurriculum
    // -------------------------------------------------------------------------
    const personalList = document.getElementById("curriculum-personal-list");
    personalList.innerHTML = curriculum.pessoal
        .map(
            (item) => `
            <div class="info-item">
                <dt>${item.label}</dt>
                <dd>${item.value}</dd>
            </div>`
        )
        .join("");

    const milestonesEl = document.getElementById("curriculum-milestones");
    milestonesEl.innerHTML = curriculum.conscienciologia.milestones
        .map(
            (m) => `
            <div class="milestone-box">
                <strong>${m.label}</strong>
                <span>${m.value}</span>
            </div>`
        )
        .join("");

    const volunteeringEl = document.getElementById("curriculum-volunteering");
    volunteeringEl.innerHTML = curriculum.conscienciologia.volunteering
        .map(
            (v) => `
            <li class="timeline-item ${v.current ? "is-current" : ""}">
                <div class="timeline-inst">${v.institution}</div>
                <div class="timeline-meta">${v.role}</div>
                <span class="timeline-period">${v.period}</span>
            </li>`
        )
        .join("");

    // -------------------------------------------------------------------------
    // 4. Gescons (Filter + Search)
    // -------------------------------------------------------------------------
    const categories = [
        { id: "todos", label: "Todas" },
        { id: "artigos", label: "Artigos" },
        { id: "verbetes", label: "Verbetes" },
        { id: "papers", label: "Papers" },
        { id: "monografias", label: "Monografias" }
    ];

    let activeCategory = "todos";
    let searchTerm = "";

    const gesconFiltersEl = document.getElementById("gescon-filters");
    const gesconsGridEl = document.getElementById("gescons-grid");
    const gesconsEmptyEl = document.getElementById("gescons-empty");
    const searchInput = document.getElementById("gescon-search");

    function countByCategory(catId) {
        if (catId === "todos") return gescons.length;
        return gescons.filter((g) => g.category === catId).length;
    }

    function renderGesconFilters() {
        gesconFiltersEl.innerHTML = categories
            .map(
                (cat) => `
                <button type="button"
                    class="filter-btn ${activeCategory === cat.id ? "active" : ""}"
                    role="tab"
                    aria-selected="${activeCategory === cat.id}"
                    data-cat="${cat.id}">
                    ${cat.label} (${countByCategory(cat.id)})
                </button>`
            )
            .join("");

        gesconFiltersEl.querySelectorAll(".filter-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                activeCategory = btn.dataset.cat;
                renderGesconFilters();
                renderGescons();
            });
        });
    }

    function renderGescons() {
        const query = searchTerm.trim().toLowerCase();
        const filtered = gescons
            .filter((item) => {
                const matchCat = activeCategory === "todos" || item.category === activeCategory;
                const matchQuery =
                    !query ||
                    item.title.toLowerCase().includes(query) ||
                    item.venue.toLowerCase().includes(query) ||
                    item.year.includes(query);
                return matchCat && matchQuery;
            })
            .sort((a, b) => Number(b.year) - Number(a.year));

        if (filtered.length === 0) {
            gesconsGridEl.innerHTML = "";
            gesconsEmptyEl.hidden = false;
            return;
        }

        gesconsEmptyEl.hidden = true;
        gesconsGridEl.innerHTML = filtered
            .map((item) => {
                const linksHtml =
                    item.links && item.links.length > 0
                        ? item.links
                              .map(
                                  (l) => `
                                <a class="gescon-link" href="${l.url}" target="_blank" rel="noopener noreferrer">
                                    ${l.label}
                                    <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                                </a>`
                              )
                              .join("")
                        : `<span class="gescon-pending">Link de acesso em breve</span>`;

                return `
                    <article class="gescon-card">
                        <div>
                            <div class="gescon-top">
                                <span class="gescon-cat">${item.categoryLabel}</span>
                                <span class="gescon-year">${item.year}</span>
                            </div>
                            <h3 class="gescon-title">${item.title}</h3>
                            <p class="gescon-venue">${item.venue}</p>
                        </div>
                        <div class="gescon-links">${linksHtml}</div>
                    </article>`;
            })
            .join("");
    }

    searchInput.addEventListener("input", (e) => {
        searchTerm = e.target.value;
        renderGescons();
    });

    renderGesconFilters();
    renderGescons();

    // -------------------------------------------------------------------------
    // 5. Lives (Year Filter + YouTube Thumbnails)
    // -------------------------------------------------------------------------
    const liveYears = ["todos", ...Array.from(new Set(lives.map((l) => l.year)))];
    let activeLiveYear = "todos";

    const livesFiltersEl = document.getElementById("lives-filters");
    const livesGridEl = document.getElementById("lives-grid");

    function renderLivesFilters() {
        livesFiltersEl.innerHTML = liveYears
            .map((yr) => {
                const label = yr === "todos" ? `Todas (${lives.length})` : yr;
                return `
                    <button type="button"
                        class="filter-btn ${activeLiveYear === yr ? "active" : ""}"
                        role="tab"
                        aria-selected="${activeLiveYear === yr}"
                        data-year="${yr}">
                        ${label}
                    </button>`;
            })
            .join("");

        livesFiltersEl.querySelectorAll(".filter-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                activeLiveYear = btn.dataset.year;
                renderLivesFilters();
                renderLives();
            });
        });
    }

    function renderLives() {
        const filtered =
            activeLiveYear === "todos" ? lives : lives.filter((l) => l.year === activeLiveYear);

        livesGridEl.innerHTML = filtered
            .map(
                (item) => `
                <a class="live-card" href="${item.url}" target="_blank" rel="noopener noreferrer">
                    <div class="live-thumb">
                        <img src="https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg"
                             alt="Miniatura: ${item.title}" loading="lazy" decoding="async">
                        <span class="live-tag">${item.tag}</span>
                        <div class="live-play-badge" aria-hidden="true">
                            <span><i class="fa-solid fa-play"></i></span>
                        </div>
                    </div>
                    <div class="live-body">
                        <div>
                            <div class="live-meta">${item.year} · ${item.channel}</div>
                            <h3 class="live-title">${item.title}</h3>
                        </div>
                        <span class="live-watch">
                            Assistir gravação
                            <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                        </span>
                    </div>
                </a>`
            )
            .join("");
    }

    renderLivesFilters();
    renderLives();

    // -------------------------------------------------------------------------
    // 6. Tenepes External Link & Lazy Embed Toggle
    // -------------------------------------------------------------------------
    const tenepesExtBtn = document.getElementById("tenepes-external-btn");
    const tenepesToggleBtn = document.getElementById("tenepes-toggle-btn");
    const tenepesEmbedWrap = document.getElementById("tenepes-embed-wrap");
    const tenepesIframe = document.getElementById("tenepes-iframe");

    tenepesExtBtn.href = tenepes.formUrl;

    tenepesToggleBtn.addEventListener("click", () => {
        const isOpen = !tenepesEmbedWrap.hidden;
        if (isOpen) {
            tenepesEmbedWrap.hidden = true;
            tenepesToggleBtn.setAttribute("aria-expanded", "false");
            tenepesToggleBtn.querySelector("span").textContent = "Preencher aqui na página";
        } else {
            if (!tenepesIframe.getAttribute("src")) {
                tenepesIframe.setAttribute("src", tenepes.embedUrl);
            }
            tenepesEmbedWrap.hidden = false;
            tenepesToggleBtn.setAttribute("aria-expanded", "true");
            tenepesToggleBtn.querySelector("span").textContent = "Ocultar formulário";
        }
    });

    // -------------------------------------------------------------------------
    // 7. Mobile Nav & Scroll Reveal
    // -------------------------------------------------------------------------
    const navToggle = document.getElementById("nav-toggle");
    const navLinks = document.getElementById("nav-links");

    navToggle.addEventListener("click", () => {
        const open = navLinks.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("is-open");
            navToggle.setAttribute("aria-expanded", "false");
        });
    });

    // Footer Year
    document.getElementById("footer-year").textContent = new Date().getFullYear();

    // Intersection Observer for reveals
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
        );
        revealEls.forEach((el) => observer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add("is-visible"));
    }
})();
