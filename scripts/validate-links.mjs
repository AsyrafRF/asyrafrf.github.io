import assert from 'node:assert/strict';
import {
  PROFILE_DATA,
  CONTACT_DATA,
  FILTER_CATEGORIES,
  DIRECTORY_SECTIONS,
} from '../js/data/links.js';

function isValidHttpUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function validatePortalData() {
  const errors = [];
  const check = (condition, message) => {
    if (!condition) errors.push(message);
  };

  // 1. Validasi data profil & URL utama
  check(typeof PROFILE_DATA.brand === 'string' && PROFILE_DATA.brand.trim().length > 0, 'PROFILE_DATA.brand wajib diisi');
  check(typeof PROFILE_DATA.fullName === 'string' && PROFILE_DATA.fullName.trim().length > 0, 'PROFILE_DATA.fullName wajib diisi');
  check(isValidHttpUrl(PROFILE_DATA.websiteUrl), `PROFILE_DATA.websiteUrl tidak valid: "${PROFILE_DATA.websiteUrl}"`);
  check(isValidHttpUrl(PROFILE_DATA.portfolioUrl), `PROFILE_DATA.portfolioUrl tidak valid: "${PROFILE_DATA.portfolioUrl}"`);
  check(isValidHttpUrl(PROFILE_DATA.fallbackPortalUrl), `PROFILE_DATA.fallbackPortalUrl tidak valid: "${PROFILE_DATA.fallbackPortalUrl}"`);
  check(isValidHttpUrl(PROFILE_DATA.avatarUrl), `PROFILE_DATA.avatarUrl tidak valid: "${PROFILE_DATA.avatarUrl}"`);

  // 2. Validasi kontak
  check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONTACT_DATA.email), `CONTACT_DATA.email tidak valid: "${CONTACT_DATA.email}"`);
  check(/^[1-9]\d{7,14}$/.test(CONTACT_DATA.whatsappNumber), `CONTACT_DATA.whatsappNumber harus format internasional angka tanpa '+': "${CONTACT_DATA.whatsappNumber}"`);

  // 3. Validasi kategori & deteksi duplikasi ID/label kategori
  check(Array.isArray(FILTER_CATEGORIES) && FILTER_CATEGORIES.length > 0, 'FILTER_CATEGORIES tidak boleh kosong');

  const categoryIds = new Set();
  const categoryLabels = new Set();

  for (const cat of FILTER_CATEGORIES) {
    check(typeof cat.id === 'string' && cat.id.trim().length > 0, 'Setiap kategori wajib memiliki id');
    check(!categoryIds.has(cat.id), `Duplikasi ID kategori ditemukan: "${cat.id}"`);
    categoryIds.add(cat.id);

    const normalizedLabel = String(cat.label || '').trim().toLowerCase();
    check(normalizedLabel.length > 0, `Label kategori untuk id "${cat.id}" kosong`);
    check(!categoryLabels.has(normalizedLabel), `Duplikasi label kategori ditemukan: "${cat.label}"`);
    categoryLabels.add(normalizedLabel);
  }

  check(categoryIds.has('all'), 'FILTER_CATEGORIES wajib memiliki kategori dengan id "all"');

  // 4. Validasi section, kesesuaian kategori, dan deteksi duplikasi tautan
  check(Array.isArray(DIRECTORY_SECTIONS) && DIRECTORY_SECTIONS.length > 0, 'DIRECTORY_SECTIONS tidak boleh kosong');

  const sectionIds = new Set();
  const sectionNumbers = new Set();
  const seenUrls = new Map();
  const seenTitles = new Map();

  for (const section of DIRECTORY_SECTIONS) {
    check(typeof section.id === 'string' && section.id.trim().length > 0, 'Setiap section wajib memiliki id');
    check(!sectionIds.has(section.id), `Duplikasi section.id ditemukan: "${section.id}"`);
    sectionIds.add(section.id);

    check(!sectionNumbers.has(section.number), `Duplikasi nomor section ditemukan: "${section.number}"`);
    sectionNumbers.add(section.number);

    check(categoryIds.has(section.category), `Kategori section "${section.category}" (id: ${section.id}) tidak terdaftar di FILTER_CATEGORIES`);
    check(Array.isArray(section.items) && section.items.length > 0, `Section "${section.id}" tidak memiliki items`);

    for (const item of section.items) {
      const itemLabel = `${section.id} -> ${item.title || '(tanpa judul)'}`;

      check(typeof item.title === 'string' && item.title.trim().length > 0, `Judul item kosong pada section "${section.id}"`);
      check(typeof item.badge === 'string' && item.badge.trim().length > 0, `Badge kosong pada "${itemLabel}"`);
      check(typeof item.description === 'string' && item.description.trim().length > 0, `Deskripsi kosong pada "${itemLabel}"`);
      check(isValidHttpUrl(item.url), `URL tidak valid pada "${itemLabel}": "${item.url}"`);

      // Normalisasi URL untuk cek duplikasi (abaikan trailing slash pada pathname root)
      const parsedUrl = new URL(item.url);
      const normalizedUrl = `${parsedUrl.origin}${parsedUrl.pathname.replace(/\/+$/, '') || '/'}${parsedUrl.search}`.toLowerCase();

      if (seenUrls.has(normalizedUrl)) {
        errors.push(`Duplikasi URL "${item.url}" (sama dengan "${seenUrls.get(normalizedUrl)}")`);
      } else {
        seenUrls.set(normalizedUrl, itemLabel);
      }

      const normalizedTitle = item.title.trim().toLowerCase();
      if (seenTitles.has(normalizedTitle)) {
        errors.push(`Duplikasi judul tautan "${item.title}" (sama dengan "${seenTitles.get(normalizedTitle)}")`);
      } else {
        seenTitles.set(normalizedTitle, itemLabel);
      }
    }
  }

  return {
    errors,
    stats: {
      categories: FILTER_CATEGORIES.length,
      sections: DIRECTORY_SECTIONS.length,
      totalLinks: seenUrls.size,
    },
  };
}

const { errors, stats } = validatePortalData();

if (errors.length > 0) {
  console.error('❌ Validasi gagal ditemukan masalah berikut:\n');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exitCode = 1;
} else {
  assert.ok(stats.totalLinks > 0);
  console.log('✅ Semua data portal valid dan bebas duplikasi.');
  console.log(`   Kategori : ${stats.categories}`);
  console.log(`   Section  : ${stats.sections}`);
  console.log(`   Total URL: ${stats.totalLinks}`);
}