import {
  PROFILE_DATA,
  CONTACT_DATA,
  FILTER_CATEGORIES,
  DIRECTORY_SECTIONS,
} from '../data/links.js';
import { initDirectory } from './directory.js';
import { initContactModal, copyToClipboard } from './contact-modal.js';

function hydrateProfile() {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  setText('header-brand', PROFILE_DATA.brand);
  setText('header-role', PROFILE_DATA.role.toUpperCase());
  setText('profile-brand', PROFILE_DATA.brand);
  setText('profile-subtitle', `${PROFILE_DATA.fullName} — ${PROFILE_DATA.role}`);
  setText('profile-bio', PROFILE_DATA.bio);
  setText('profile-handle', PROFILE_DATA.handle);
  setText(
    'freelance-badge-text',
    PROFILE_DATA.freelance.available
      ? PROFILE_DATA.freelance.availableText
      : PROFILE_DATA.freelance.unavailableText
  );

  const badgeEl = document.getElementById('freelance-badge');
  if (badgeEl) {
    badgeEl.classList.toggle('opacity-60', !PROFILE_DATA.freelance.available);
  }

  const websiteBtn = document.getElementById('hero-website-btn');
  if (websiteBtn) websiteBtn.href = PROFILE_DATA.websiteUrl;

  const portfolioBtn = document.getElementById('hero-portfolio-btn');
  if (portfolioBtn) portfolioBtn.href = PROFILE_DATA.portfolioUrl;

  const avatarIds = ['header-avatar', 'profile-avatar'];
  avatarIds.forEach((id) => {
    const img = document.getElementById(id);
    if (img && PROFILE_DATA.avatarUrl) {
      img.src = PROFILE_DATA.avatarUrl;
    }
  });
}

hydrateProfile();

const searchInput = document.getElementById('search-input');

const directoryApi = initDirectory({
  sectionsData: DIRECTORY_SECTIONS,
  categoriesData: FILTER_CATEGORIES,
  containerEl: document.getElementById('directory-container'),
  tabsEl: document.getElementById('filter-tabs'),
  searchInputEl: searchInput,
  emptyStateEl: document.getElementById('empty-state'),
  resetBtnEl: document.getElementById('reset-filter-btn'),
});

const contactModalApi = initContactModal({
  contactData: CONTACT_DATA,
  modalEl: document.getElementById('contact-modal'),
  openBtnEl: document.getElementById('open-contact-btn'),
  closeBtnEl: document.getElementById('close-contact-btn'),
  formEl: document.getElementById('quick-contact-form'),
  nameInputEl: document.getElementById('sender-name'),
  topicSelectEl: document.getElementById('message-topic'),
  bodyInputEl: document.getElementById('message-body'),
  feedbackEl: document.getElementById('form-feedback'),
  emailDisplayEl: document.getElementById('contact-email-display'),
  waDisplayEl: document.getElementById('contact-wa-display'),
  copyEmailBtnEl: document.getElementById('copy-email-btn'),
  copyEmailLabelEl: document.getElementById('copy-email-label'),
  copyWaBtnEl: document.getElementById('copy-wa-btn'),
  copyWaLabelEl: document.getElementById('copy-wa-label'),
  sendEmailBtnEl: document.getElementById('send-email-btn'),
});

const copyPortalBtn = document.getElementById('copy-portal-btn');
const copyPortalLabel = document.getElementById('copy-label');

copyPortalBtn?.addEventListener('click', () => {
  const urlToCopy = window.location.href.startsWith('http')
    ? window.location.href
    : PROFILE_DATA.fallbackPortalUrl;
  copyToClipboard(urlToCopy, copyPortalLabel);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && contactModalApi.isOpen()) {
    contactModalApi.close();
    return;
  }

  const tag = document.activeElement?.tagName;
  const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

  if (e.key === '/' && !isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    searchInput?.focus();
  } else if (e.key === 'Escape' && document.activeElement === searchInput) {
    directoryApi.resetFilters();
    searchInput?.blur();
  }
});