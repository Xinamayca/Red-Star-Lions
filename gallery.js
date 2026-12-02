// =========================================================
// Red Star Lions — gallery grid, filters and lightbox
// Used by the homepage preview and gallery.html. Photos come from gallery-data.js.
// =========================================================
(function () {
  const grid = document.getElementById("galleryGrid");
  if (!grid || typeof GALLERY === "undefined") return;

  const limit = Number(grid.dataset.limit) || Infinity;
  const isPreview = Number.isFinite(limit);
  const filtersEl = document.getElementById("galleryFilters");
  let visible = []; // items currently shown (after filter), for lightbox navigation
  let current = 0;

  // ---------- Build one photo (or placeholder) ----------
  function makeMedia(item) {
    if (item.src) {
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption;
      img.loading = "lazy";
      return img;
    }
    const ph = document.createElement("div");
    ph.className = "g-ph";
    const label = document.createElement("span");
    label.textContent = "Photo " + String(item.index + 1).padStart(2, "0");
    ph.appendChild(label);
    return ph;
  }

  function makeTile(item, pos) {
    const fig = document.createElement("figure");
    fig.className = "g-item" + (!isPreview && item.size ? " " + item.size : "");
    fig.tabIndex = 0;
    fig.setAttribute("role", "button");
    fig.setAttribute("aria-label", "Open photo: " + item.caption);
    fig.appendChild(makeMedia(item));
    const cap = document.createElement("figcaption");
    cap.textContent = item.caption;
    fig.appendChild(cap);
    fig.addEventListener("click", () => openLightbox(pos));
    fig.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(pos); }
    });
    return fig;
  }

  // ---------- Render grid ----------
  function render(filter = "all") {
    visible = GALLERY
      .map((item, index) => ({ ...item, index }))
      .filter((item) => filter === "all" || item.category === filter)
      .slice(0, limit);
    grid.replaceChildren(...visible.map(makeTile));
  }

  if (filtersEl) {
    const buttons = filtersEl.querySelectorAll("[data-filter]");
    buttons.forEach((btn) =>
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        render(btn.dataset.filter);
      })
    );
  }

  // ---------- Lightbox ----------
  const lb = document.createElement("dialog");
  lb.className = "lightbox";
  lb.setAttribute("aria-label", "Photo viewer");
  lb.innerHTML = `
    <button type="button" class="lb-close" aria-label="Close">&times;</button>
    <button type="button" class="lb-nav lb-prev" aria-label="Previous photo">&#8249;</button>
    <figure class="lb-figure">
      <div class="lb-media"></div>
      <figcaption><span class="lb-caption"></span><span class="lb-count"></span></figcaption>
    </figure>
    <button type="button" class="lb-nav lb-next" aria-label="Next photo">&#8250;</button>`;
  document.body.appendChild(lb);

  const lbMedia = lb.querySelector(".lb-media");
  const lbCaption = lb.querySelector(".lb-caption");
  const lbCount = lb.querySelector(".lb-count");

  function show(pos) {
    current = (pos + visible.length) % visible.length;
    const item = visible[current];
    lbMedia.replaceChildren(makeMedia(item));
    lbCaption.textContent = item.caption;
    lbCount.textContent = `${current + 1} / ${visible.length}`;
  }

  function openLightbox(pos) {
    show(pos);
    lb.showModal();
  }

  lb.querySelector(".lb-close").addEventListener("click", () => lb.close());
  lb.querySelector(".lb-prev").addEventListener("click", () => show(current - 1));
  lb.querySelector(".lb-next").addEventListener("click", () => show(current + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });

  render();
})();
