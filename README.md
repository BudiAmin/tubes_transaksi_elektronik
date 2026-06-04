# Kurban Transaksi Elektronik

Aplikasi web berbasis Laravel 12 untuk mengelola transaksi dan pelaksanaan ibadah kurban secara digital. Sistem ini memfasilitasi proses dari pemesanan hewan kurban, integrasi pembayaran digital, manajemen ketersediaan, hingga pelaksanaan penyembelihan dan distribusi daging kurban.

## 🌟 Fitur Utama

Aplikasi ini mencakup berbagai fitur untuk mendukung proses kurban dari awal hingga akhir:

- **Manajemen Pengguna & Dashboard**: Akses terpisah antara Admin dan User (Mudhohi) dengan autentikasi penuh.
- **Ketersediaan Hewan**: Sistem pengelolaan stok hewan kurban yang tersedia.
- **Pemesanan Kurban**: Proses pemesanan hewan kurban oleh pengguna.
- **Integrasi Pembayaran (Midtrans)**: Pembayaran otomatis dengan Payment Gateway Midtrans (Snap API).
- **Manajemen Operasional**: Pengelolaan rekening Bank, Dana DKM, dan Dana Operasional.
- **Pelaksanaan & Penyembelihan**: Pencatatan status pelaksanaan kurban dan penyembelihan.
- **Distribusi**: Manajemen pendistribusian daging kurban kepada yang berhak.
- **Deteksi Uang Asli/Palsu**: Sistem deteksi keaslian uang berbasis YOLO (Ultralytics) untuk verifikasi bukti pembayaran.

## 📋 Persyaratan Sistem (Requirements)

Untuk menjalankan aplikasi ini secara lokal (tanpa Docker), Anda membutuhkan:
- PHP >= 8.2
- Composer
- Node.js & npm
- MySQL / MariaDB
- Akun Midtrans (Server Key & Client Key untuk `.env`)

*Direkomendasikan menggunakan **Docker Desktop** untuk mempermudah proses instalasi dan testing tanpa perlu mengatur environment PHP dan database secara manual.*

## 📂 Struktur Folder Proyek

Proyek ini mengikuti standar struktur direktori Laravel dengan beberapa penyesuaian:

```text
kurban_transaksielektronik/
├── app/                 # Logika inti aplikasi (Controllers, Models, Middleware dll)
├── bootstrap/           # Skrip inisialisasi aplikasi Laravel
├── config/              # Konfigurasi aplikasi, database, dan Midtrans
├── database/            # File migrasi (migrations) dan seeder database
├── ml-server/           # Server deteksi uang berbasis YOLO (Flask + Ultralytics)
│   ├── app.py           #   API endpoint deteksi (/detect, /health)
│   ├── Dockerfile       #   Docker image untuk ML server
│   ├── requirements.txt #   Dependensi Python (flask, ultralytics, opencv)
│   └── best.pt          #   Model YOLO yang sudah dilatih
├── public/              # File aset publik (gambar, css/js hasil build) & entry point (index.php)
├── resources/           # Tampilan Blade templates, CSS (Tailwind), dan JavaScript
├── routes/              # Definisi rute aplikasi (web.php, api.php)
├── storage/             # Penyimpanan file yang di-upload, logs, dan cache aplikasi
├── tests/               # File untuk automated testing (Unit dan Feature tests)
├── docker-compose.yml   # Konfigurasi Docker services (App, MySQL, ML Server)
├── Dockerfile           # Instruksi build image Docker untuk aplikasi Laravel
└── package.json         # Konfigurasi dependensi frontend (NPM)
```

## 🐳 Cara Menjalankan dan Testing dengan Docker Desktop

Aplikasi ini sudah di-containerize menggunakan Docker. Anda dapat langsung menjalankan dan mengetesnya dengan sangat mudah.

**Langkah-langkah:**

1. Pastikan aplikasi **Docker Desktop** sudah terinstal dan dalam status **Running**.
2. Buka Terminal / Command Prompt dan navigasikan ke dalam folder proyek ini.
3. Jalankan perintah berikut untuk mem-build dan menjalankan container di background:
   ```bash
   docker-compose up -d --build
   ```
   *Catatan: Proses ini otomatis akan melakukan:*
   - *Install dependensi PHP via Composer*
   - *Membuat file `.env` dari `.env.example`*
   - *Generate Application Key (`php artisan key:generate`)*
   - *Menjalankan Migrasi Database (`php artisan migrate`)*
   - *Install dan build aset frontend (`npm install` & `npm run build`)*
   - *Build container ML Server (Python + Ultralytics YOLO)*
   - *Menjalankan server Laravel di port 8000*
4. Tunggu hingga proses build selesai. Jika berhasil, tiga container akan berjalan:
   - **kurban_app**     — Laravel web server (port 8000)
   - **kurban_ml**      — Flask ML server deteksi uang (port 5000)
   - **kurban_db**      — MySQL database (port 3306)
5. Buka browser dan akses aplikasi di:
   👉 **http://localhost:8000**
6. (Opsional) Jika ingin melihat log container yang berjalan:
   ```bash
   docker-compose logs -f app      # Log Laravel
   docker-compose logs -f ml-server # Log ML Server
   docker-compose logs -f db       # Log Database
   ```
7. Untuk mematikan dan menghapus container yang sedang berjalan, gunakan perintah:
   ```bash
   docker-compose down
   ```

## 🤖 Deteksi Uang Asli / Palsu

Fitur deteksi keaslian uang menggunakan **YOLO (Ultralytics)** untuk memverifikasi bukti pembayaran. Sistem ini terdiri dari:

- **ML Server** (`ml-server/app.py`): Flask API yang menjalankan model YOLO untuk mendeteksi uang asli atau palsu dari gambar.
- **Laravel Controller** (`DeteksiUangController`): Meneruskan request dari frontend ke ML Server.
- **Frontend JS** (`deteksi-uang.js`): Kamera real-time / upload gambar, menampilkan hasil deteksi.

**Endpoint ML Server:**
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/detect` | Deteksi uang dari gambar (multipart form) |
| GET | `/health` | Cek status server dan model |

**Response `/detect`:**
```json
{
  "status": "success",
  "detections": [
    {
      "label": "asli",
      "confidence": 0.9532,
      "bbox": [x1, y1, x2, y2]
    }
  ],
  "kesimpulan": "asli"
}
```

### Menjalankan ML Server Secara Terpisah (tanpa Docker)

```bash
cd ml-server
pip install -r requirements.txt
python app.py
```

---
*Dikembangkan untuk keperluan manajemen Transaksi Elektronik Kurban.*
