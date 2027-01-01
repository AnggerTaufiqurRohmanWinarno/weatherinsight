
# WeatherInsight — Dashboard Pola Cuaca Purwokerto Tahun 2025

WeatherInsight merupakan dashboard visualisasi data interaktif berbasis web yang digunakan untuk menganalisis pola cuaca harian di Purwokerto, Jawa Tengah, selama periode 1 Januari hingga 31 Desember 2025.

Dashboard ini menyajikan informasi mengenai perubahan suhu, akumulasi curah hujan, dan distribusi kondisi cuaca dalam bentuk visualisasi yang mudah dipahami. Data diperoleh secara langsung dari Open-Meteo Historical Weather API.

## 🌐 Demo Dashboard

**Live Demo:** https://weatherinsight-orcin.vercel.app/

**GitHub Repository:** https://github.com/AnggerTaufiqurRohmanWinarno/weatherinsight

## 🎯 Tujuan Dashboard

Dashboard WeatherInsight dikembangkan untuk:

- Menampilkan pola perubahan suhu di Purwokerto selama tahun 2025.
- Mengidentifikasi bulan dengan curah hujan tertinggi dan terendah.
- Menganalisis distribusi hari berdasarkan kondisi cuaca.
- Memberikan informasi cuaca melalui visualisasi data interaktif.
- Mempermudah pengguna dalam memahami pola cuaca melalui grafik dan ringkasan informasi.

## 📊 Dataset dan Sumber Data

Dataset yang digunakan berasal dari **Open-Meteo Historical Weather API**.

- **Nama Dataset:** Open-Meteo Historical Weather API
- **Wilayah:** Purwokerto, Jawa Tengah, Indonesia
- **Latitude:** -7.424
- **Longitude:** 109.239
- **Periode:** 1 Januari – 31 Desember 2025
- **Jumlah Data:** 365 baris (data harian)
- **Jumlah Kolom:** 8 kolom
- **Lisensi:** Creative Commons Attribution 4.0 (CC BY 4.0)

**Sumber Data:**
- API Endpoint: https://archive-api.open-meteo.com/v1/archive
- Dokumentasi: https://open-meteo.com/en/docs/historical-weather-api

Data diambil secara langsung menggunakan Fetch API dari browser. Selanjutnya, data JSON diproses menggunakan JavaScript untuk kebutuhan visualisasi dan penyediaan fitur unduh CSV.

### Variabel Dataset

| Variabel | Keterangan | Satuan |
|---|---|---|
| time | Tanggal pengamatan | Hari |
| weather_code | Kode kondisi cuaca WMO | Kode |
| temperature_2m_mean | Suhu rata-rata | °C |
| temperature_2m_max | Suhu maksimum | °C |
| temperature_2m_min | Suhu minimum | °C |
| precipitation_sum | Total curah hujan | mm |
| relative_humidity_2m_mean | Kelembapan relatif rata-rata | % |
| wind_speed_10m_max | Kecepatan angin maksimum | km/jam |

## 📈 Visualisasi Dashboard

Dashboard WeatherInsight memiliki tiga visualisasi utama menggunakan Chart.js.

### 1. Line Chart — Tren Suhu

Menampilkan perubahan suhu rata-rata, maksimum, dan minimum di Purwokerto sepanjang tahun 2025.

Grafik ini digunakan untuk mengamati fluktuasi suhu harian maupun bulanan serta mengidentifikasi periode dengan suhu tertinggi dan terendah.

### 2. Bar Chart — Akumulasi Curah Hujan

Menampilkan total curah hujan setiap bulan dalam satuan milimeter (mm).

Visualisasi ini membantu mengidentifikasi bulan dengan curah hujan tertinggi dan terendah serta melihat pola curah hujan selama periode pengamatan.

### 3. Doughnut Chart — Distribusi Kondisi Cuaca

Menampilkan proporsi jumlah hari berdasarkan kategori kondisi cuaca yang dikelompokkan dari kode cuaca WMO.

Kategori yang digunakan:
- Cerah
- Berawan/Kabut
- Hujan
- Hujan Petir

Visualisasi ini membantu pengguna memahami distribusi kondisi cuaca selama tahun 2025.

## ✨ Fitur Interaktif

Dashboard dilengkapi beberapa fitur interaktif untuk meningkatkan pengalaman pengguna.

- **Tooltip:** Menampilkan nilai data ketika pengguna mengarahkan kursor ke bagian grafik.
- **Filter Periode:** Memungkinkan pengguna memilih bulan tertentu untuk memperbarui tampilan grafik dan informasi.
- **Toggle Legend:** Memungkinkan pengguna menyembunyikan atau menampilkan seri data pada Line Chart.
- **Perbarui Data:** Mengambil kembali data cuaca dari Open-Meteo API.
- **Unduh CSV:** Memungkinkan pengguna mengunduh dataset cuaca dalam format CSV.
- **Tabel Pratinjau:** Menampilkan maksimal 10 catatan data terbaru sesuai periode yang dipilih.
- **Kartu KPI:** Menampilkan ringkasan suhu, curah hujan, dan kelembapan.
- **Insight Bulanan:** Menampilkan ringkasan informasi berdasarkan periode yang dipilih.

## 🎞️ Animasi

Dashboard menggunakan beberapa jenis animasi untuk membuat tampilan lebih dinamis.

- **Chart Animation:** Animasi transisi pada grafik menggunakan Chart.js dengan efek easeOutQuart.
- **Count-up Animation:** Angka pada kartu KPI bergerak dari nol menuju nilai akhir.
- **CSS Fade-in:** Efek kemunculan bertahap pada komponen dashboard menggunakan CSS @keyframes.

## 🛠️ Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| HTML5 | Struktur halaman dashboard |
| CSS3 | Desain dan tata letak antarmuka |
| JavaScript | Pengolahan data dan interaktivitas |
| Chart.js 4.4.7 | Pembuatan visualisasi grafik |
| Fetch API | Mengambil data dari Open-Meteo API |
| Vercel | Deployment aplikasi web |
| GitHub | Penyimpanan dan pengelolaan source code |

## 📁 Struktur Folder

```text
weatherinsight/
│
├── index.html      # Halaman utama dashboard
├── style.css       # Styling dan desain dashboard
├── app.js          # Logika aplikasi dan visualisasi
├── README.md       # Dokumentasi proyek
└── vercel.json     # Konfigurasi deployment Vercel
```

## 🚀 Cara Menjalankan Secara Lokal

Aplikasi ini merupakan web statis sehingga tidak membutuhkan backend atau instalasi Node.js.

Langkah menjalankan aplikasi:

1. Clone repository GitHub:

   ```bash
   git clone https://github.com/AnggerTaufiqurRohmanWinarno/weatherinsight.git
   ```

2. Masuk ke direktori proyek:

   ```bash
   cd weatherinsight
   ```

3. Buka folder proyek menggunakan Visual Studio Code.

4. Jalankan file `index.html` menggunakan ekstensi Live Server.

5. Buka dashboard melalui browser.

**Catatan:** Pastikan perangkat terhubung ke internet karena dashboard mengambil data dari Open-Meteo API dan memuat Chart.js melalui CDN.

## 🌍 Deployment

Dashboard dipublikasikan menggunakan platform Vercel dengan repository GitHub sebagai sumber proyek.

URL deployment:

https://weatherinsight-orcin.vercel.app/

Aplikasi dapat diakses melalui browser desktop maupun perangkat mobile tanpa proses instalasi.

## 👥 Anggota Kelompok

| No. | Nama | NIM |
|---|---|---|
| 1 | Angger Taufiqurohman Winarno | 2311102098 |
| 2 | Luthfi Adi Harianto | 2311102172 |
| 3 | Mansyuroh | 2311102234 |
| 4 | Dwi Hesti Ariani | 2311102094 |

**Program Studi:** S1 Teknik Informatika  
**Fakultas:** Fakultas Informatika  
**Universitas:** Telkom University Purwokerto  
**Mata Kuliah:** Visualisasi Data

---

**WeatherInsight — Understanding Weather Through Data Visualization.**
