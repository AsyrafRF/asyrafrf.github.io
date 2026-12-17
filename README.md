# AsyrafRF — Software Engineer Portal

Portal profil dan direktori tautan pribadi **AsyrafRF** (Asyraf Rais Fadhil) dengan tampilan monokrom minimalis, fitur filter kategori & pencarian cepat, modal kontak langsung (WhatsApp & Email), serta skrip validasi data tautan.

## Struktur Proyek

```text
asyrafRF.github.io/
├── index.html               # Kerangka halaman utama, hero, filter/search & modal kontak
├── package.json             # Konfigurasi ES module ("type": "module") & skrip npm
├── css/
│   └── portal.css           # Gaya visual dot-grid, transisi kartu & efek avatar
├── js/
│   ├── data/
│   │   └── links.js         # Sumber data profil, kontak, kategori & daftar tautan
│   └── modules/
│       ├── directory.js     # Render section & kartu, filter kategori, pencarian & reset
│       ├── contact-modal.js # Kontrol modal kontak, salin kontak & kirim WA/Email
│       └── main.js          # Hidrasi profil, inisialisasi modul & shortcut keyboard
└── scripts/
    └── validate-links.mjs   # Validasi format URL, email, nomor WA & deteksi duplikasi

```

## Menjalankan Secara Lokal

Karena portal menggunakan **ES Modules** (`<script type="module">`), jalankan melalui HTTP server lokal (hindari membuka `index.html` langsung via `file://` agar modul tidak terblokir browser):

* **VS Code Live Server:** klik kanan `index.html` lalu pilih **Open with Live Server**.
* **Node.js / npx:**
```bash
npx serve .

```

* **Python:**
```bash
python -m http.server 5500

```

## Validasi Data Tautan

Sebelum melakukan *commit* atau *push* perubahan pada `js/data/links.js`, jalankan skrip validasi untuk memeriksa kevalidan URL, kesesuaian kategori, serta mencegah duplikasi URL atau judul tautan:

```bash
npm run validate

```

## Kustomisasi Data

1. **Profil & status freelance:** ubah `PROFILE_DATA` di `js/data/links.js` (termasuk `freelance.available` untuk mengganti status ketersediaan).
2. **Kontak email & WhatsApp:** sesuaikan `CONTACT_DATA.email`, `CONTACT_DATA.whatsappNumber` (format angka internasional tanpa `+`), dan `CONTACT_DATA.whatsappDisplay` di `js/data/links.js`.
3. **Kategori & tautan:** tambah atau perbarui entri pada `FILTER_CATEGORIES` dan `DIRECTORY_SECTIONS` di `js/data/links.js`, lalu jalankan `npm run validate`.

## Pintasan Keyboard

* `/` — Fokus ke kolom pencarian tautan.
* `Esc` — Menutup modal kontak cepat jika terbuka, atau mereset dan keluar dari kolom pencarian.

---

## Lisensi & Catatan

Dirancang dan dikelola oleh **Asyraf Rais Fadhil (@asyrafrf)**. Seluruh merek, nama produk, dan tautan eksternal milik masing-masing pemiliknya.

* **Portal:** [asrafa.my.id](https://asrafa.my.id/) · [GitHub](https://github.com/asyrafrf) · [Portofolio](https://asyrafrf.github.io/portofolio)
* **Lisensi:** Hak cipta © AsyrafRF. Silakan jadikan referensi struktur atau gaya antarmuka; gunakan identitas dan aset pribadi Anda sendiri saat melakukan *fork*.