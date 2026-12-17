function createArrowSvg(sizeClass = 'w-4 h-4') {
  return `
    <svg class="${sizeClass}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" d="M7 17L17 7M17 7H7M17 7v10" />
    </svg>
  `;
}

function renderCard(item, featuredSingle = false) {
  const badgeClasses = item.badgePrimary
    ? `font-mono text-[11px] ${featuredSingle ? 'px-2 py-0.5' : 'px-1.5 py-0.5'} rounded bg-white text-black font-semibold`
    : 'font-mono text-[11px] px-1.5 py-0.5 rounded border border-bw-borderStrong text-zinc-200';

  const cardPadding = featuredSingle ? 'p-5' : 'p-4';
  const titleSize = featuredSingle ? 'text-base sm:text-lg' : 'text-base';
  const descSize = featuredSingle ? 'text-xs sm:text-sm mt-1' : 'text-xs mt-1';
  const urlSpacing = featuredSingle ? 'mt-3' : 'mt-2.5';
  const arrowSize = featuredSingle ? 'w-5 h-5' : 'w-4 h-4';
  const arrowMargin = featuredSingle ? 'mt-1' : 'mt-0.5';

  return `
    <a
      href="${item.url}"
      target="_blank"
      rel="noopener noreferrer"
      data-search="${item.keywords}"
      class="link-card group block border border-bw-border bg-bw-surface rounded-xl ${cardPadding}"
    >
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="${badgeClasses}">${item.badge}</span>
            <h3 class="font-display font-semibold ${titleSize} text-white truncate">${item.title}</h3>
          </div>
          <p class="${descSize} text-bw-muted">${item.description}</p>
          <p class="font-mono text-xs text-zinc-400 ${urlSpacing} truncate">${item.displayUrl}</p>
        </div>
        <span class="arrow-icon text-bw-subtle shrink-0 ${arrowMargin}">
          ${createArrowSvg(arrowSize)}
        </span>
      </div>
    </a>
  `;
}

function renderSection(section) {
  const countLabel = `${section.items.length} TAUTAN`;
  const cardsHtml = section.items
    .map((item) => renderCard(item, section.featuredSingle))
    .join('');

  return `
    <section data-category="${section.category}">
      <div class="flex items-center justify-between mb-3.5">
        <h2 class="font-display text-sm font-semibold uppercase tracking-wider text-bw-muted">
          ${section.number} / ${section.title}
        </h2>
        <span class="font-mono text-[11px] text-bw-subtle">${countLabel}</span>
      </div>
      <div class="grid ${section.gridClass} gap-3.5">
        ${cardsHtml}
      </div>
    </section>
  `;
}

export function initDirectory({
  sectionsData,
  categoriesData,
  containerEl,
  tabsEl,
  searchInputEl,
  emptyStateEl,
  resetBtnEl,
}) {
  const totalLinks = sectionsData.reduce((acc, sec) => acc + sec.items.length, 0);

  tabsEl.innerHTML = categoriesData
    .map((cat, idx) => {
      const label = cat.id === 'all' ? `${cat.label} (${totalLinks})` : cat.label;
      const isFirst = idx === 0;
      const activeClasses = isFirst
        ? 'bg-white text-black font-medium'
        : 'bg-bw-surface text-bw-muted hover:text-white border border-bw-border';

      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isFirst}"
          data-filter="${cat.id}"
          class="filter-btn px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition ${activeClasses}"
        >
          ${label}
        </button>
      `;
    })
    .join('');

  containerEl.innerHTML = sectionsData.map(renderSection).join('');

  const filterButtons = tabsEl.querySelectorAll('.filter-btn');
  const sectionEls = containerEl.querySelectorAll(':scope > section');
  let activeCategory = 'all';

  function setFilterButtonStyle(activeBtn) {
    filterButtons.forEach((btn) => {
      const isSelected = btn === activeBtn;
      btn.setAttribute('aria-selected', String(isSelected));
      btn.classList.toggle('bg-white', isSelected);
      btn.classList.toggle('text-black', isSelected);
      btn.classList.toggle('font-medium', isSelected);
      btn.classList.toggle('bg-bw-surface', !isSelected);
      btn.classList.toggle('text-bw-muted', !isSelected);
      btn.classList.toggle('border', !isSelected);
      btn.classList.toggle('border-bw-border', !isSelected);
    });
  }

  function applyFilters() {
    const query = searchInputEl.value.trim().toLowerCase();
    let totalVisibleCards = 0;

    sectionEls.forEach((section) => {
      const sectionCategory = section.dataset.category;
      const categoryMatches = activeCategory === 'all' || activeCategory === sectionCategory;
      const cards = section.querySelectorAll('.link-card');
      let visibleInSection = 0;

      cards.forEach((card) => {
        const searchBlob = `${card.textContent} ${card.dataset.search || ''}`.toLowerCase();
        const searchMatches = !query || searchBlob.includes(query);
        const show = categoryMatches && searchMatches;

        card.classList.toggle('hidden', !show);
        if (show) {
          visibleInSection++;
          totalVisibleCards++;
        }
      });

      section.classList.toggle('hidden', visibleInSection === 0);
    });

    emptyStateEl.classList.toggle('hidden', totalVisibleCards > 0);
  }

  function resetFilters() {
    searchInputEl.value = '';
    activeCategory = 'all';
    if (filterButtons[0]) {
      setFilterButtonStyle(filterButtons[0]);
    }
    applyFilters();
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.filter;
      setFilterButtonStyle(btn);
      applyFilters();
    });
  });

  searchInputEl.addEventListener('input', applyFilters);
  resetBtnEl?.addEventListener('click', resetFilters);

  return {
    resetFilters,
    isOpen: false,
  };
}