const CONFIG = {
  latitude: -7.424,
  longitude: 109.239,
  location: "Purwokerto, Jawa Tengah",
  startDate: "2025-01-01",
  endDate: "2025-12-31"
};

const WEATHER_COLORS = {
  "Cerah": "#F4B84A",
  "Berawan / Kabut": "#7F9DB4",
  "Hujan": "#3D9BCB",
  "Hujan Petir": "#8067C8"
};

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

const API_URL = buildApiUrl();
let allWeatherRows = [];
let weatherCsv = "";
let charts = { temperature: null, rain: null, weather: null };
let toastTimer;

function buildApiUrl() {
  const url = new URL("https://archive-api.open-meteo.com/v1/archive");
  url.search = new URLSearchParams({
    latitude: CONFIG.latitude,
    longitude: CONFIG.longitude,
    start_date: CONFIG.startDate,
    end_date: CONFIG.endDate,
    daily: [
      "weather_code",
      "temperature_2m_mean",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_sum",
      "relative_humidity_2m_mean",
      "wind_speed_10m_max"
    ].join(","),
    timezone: "Asia/Jakarta",
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
    precipitation_unit: "mm"
  }).toString();
  return url.toString();
}

const $ = (id) => document.getElementById(id);
$("apiEndpointLink").href = API_URL;

function numberOrNull(value) {
  if (value === null || value === undefined || value === "" || value === "null") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function escapeCsv(value) {
  if (value === null || value === undefined) return "";
  const text = String(value);
  return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

function dailyResponseToCsv(daily) {
  const headers = [
    "tanggal",
    "kode_cuaca",
    "suhu_rata_rata_c",
    "suhu_maksimum_c",
    "suhu_minimum_c",
    "curah_hujan_mm",
    "kelembapan_rata_rata_pct",
    "kecepatan_angin_maks_kmh"
  ];

  const rows = daily.time.map((date, index) => [
    date,
    daily.weather_code?.[index],
    daily.temperature_2m_mean?.[index],
    daily.temperature_2m_max?.[index],
    daily.temperature_2m_min?.[index],
    daily.precipitation_sum?.[index],
    daily.relative_humidity_2m_mean?.[index],
    daily.wind_speed_10m_max?.[index]
  ]);

  return [headers, ...rows]
    .map(row => row.map(escapeCsv).join(","))
    .join("\r\n");
}

// CSV hasil API diparsing otomatis; pengguna tidak perlu mengunggah file.
function parseGeneratedCsv(csvText) {
  const lines = csvText.trim().split(/\r?\n/);
  const headers = lines.shift().split(",");
  return lines.map(line => {
    const values = line.split(",");
    const item = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
    return {
      date: item.tanggal,
      weatherCode: numberOrNull(item.kode_cuaca),
      tempMean: numberOrNull(item.suhu_rata_rata_c),
      tempMax: numberOrNull(item.suhu_maksimum_c),
      tempMin: numberOrNull(item.suhu_minimum_c),
      precipitation: numberOrNull(item.curah_hujan_mm),
      humidity: numberOrNull(item.kelembapan_rata_rata_pct),
      windMax: numberOrNull(item.kecepatan_angin_maks_kmh)
    };
  }).filter(row => row.date);
}

function weatherInfo(code) {
  const map = {
    0: ["Cerah", "☀️"], 1: ["Cerah berawan", "🌤️"], 2: ["Berawan sebagian", "⛅"],
    3: ["Berawan tebal", "☁️"], 45: ["Kabut", "🌫️"], 48: ["Kabut tebal", "🌫️"],
    51: ["Gerimis ringan", "🌦️"], 53: ["Gerimis sedang", "🌦️"], 55: ["Gerimis lebat", "🌧️"],
    56: ["Gerimis beku ringan", "🌧️"], 57: ["Gerimis beku lebat", "🌧️"],
    61: ["Hujan ringan", "🌦️"], 63: ["Hujan sedang", "🌧️"], 65: ["Hujan lebat", "🌧️"],
    66: ["Hujan beku ringan", "🌧️"], 67: ["Hujan beku lebat", "🌧️"],
    71: ["Salju ringan", "🌨️"], 73: ["Salju sedang", "🌨️"], 75: ["Salju lebat", "❄️"],
    77: ["Butiran salju", "❄️"], 80: ["Hujan lokal ringan", "🌦️"],
    81: ["Hujan lokal sedang", "🌧️"], 82: ["Hujan lokal lebat", "🌧️"],
    85: ["Hujan salju ringan", "🌨️"], 86: ["Hujan salju lebat", "❄️"],
    95: ["Badai petir", "⛈️"], 96: ["Petir dan hujan es", "⛈️"], 99: ["Petir dan hujan es lebat", "⛈️"]
  };
  return map[code] || ["Tidak diketahui", "—"];
}

function weatherGroup(code) {
  if (code === null) return "Tidak diketahui";
  if (code === 0) return "Cerah";
  if ([1, 2, 3, 45, 48].includes(code)) return "Berawan / Kabut";
  if ([95, 96, 99].includes(code)) return "Hujan Petir";
  return "Hujan";
}

function formatDate(dateString, options = { day: "2-digit", month: "short", year: "numeric" }) {
  const date = new Date(dateString + "T00:00:00");
  return new Intl.DateTimeFormat("id-ID", options).format(date);
}

function formatNumber(value, digits = 1) {
  if (value === null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("id-ID", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

function mean(values) {
  const valid = values.filter(value => value !== null && Number.isFinite(value));
  return valid.length ? valid.reduce((sum, value) => sum + value, 0) / valid.length : null;
}

function sum(values) {
  return values.reduce((total, value) => total + (Number.isFinite(value) ? value : 0), 0);
}

function getSelectedRows() {
  const month = $("monthFilter").value;
  if (month === "all") return allWeatherRows;
  return allWeatherRows.filter(row => new Date(row.date + "T00:00:00").getMonth() === Number(month));
}

function animateKpi(element, target, suffix, decimals = 1) {
  if (target === null || !Number.isFinite(target)) {
    element.textContent = "—";
    return;
  }
  const start = performance.now();
  const duration = 850;
  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = formatNumber(target * eased, decimals) + suffix;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function updateKpis(rows) {
  const avgTemp = mean(rows.map(row => row.tempMean));
  const maxTemp = rows.reduce((max, row) => row.tempMax !== null ? Math.max(max, row.tempMax) : max, -Infinity);
  const totalRain = sum(rows.map(row => row.precipitation));
  const avgHumidity = mean(rows.map(row => row.humidity));
  animateKpi($("kpiAvgTemp"), avgTemp, " °C", 1);
  animateKpi($("kpiMaxTemp"), Number.isFinite(maxTemp) ? maxTemp : null, " °C", 1);
  animateKpi($("kpiRain"), totalRain, " mm", 1);
  animateKpi($("kpiHumidity"), avgHumidity, " %", 0);

  const rainyDays = rows.filter(row => (row.precipitation ?? 0) >= 1).length;
  $("dataPeriod").textContent = rows.length
    ? rows.length + " hari data · " + rainyDays + " hari dengan hujan ≥ 1 mm"
    : "Tidak ada data pada periode ini";
}

function aggregateByMonth(rows) {
  return MONTHS.map((month, monthIndex) => {
    const monthRows = rows.filter(row => new Date(row.date + "T00:00:00").getMonth() === monthIndex);
    return {
      month,
      tempMean: mean(monthRows.map(row => row.tempMean)),
      tempMax: mean(monthRows.map(row => row.tempMax)),
      tempMin: mean(monthRows.map(row => row.tempMin)),
      precipitation: sum(monthRows.map(row => row.precipitation))
    };
  });
}

function chartBaseOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        position: "bottom",
        labels: { usePointStyle: true, pointStyle: "circle", boxWidth: 7, boxHeight: 7, padding: 18, color: "#718196", font: { family: "DM Sans", size: 10 } }
      },
      tooltip: {
        enabled: true,
        backgroundColor: "#142d45",
        titleFont: { family: "DM Sans", size: 11, weight: "700" },
        bodyFont: { family: "DM Sans", size: 10 },
        padding: 11,
        cornerRadius: 8,
        displayColors: true
      }
    },
    animation: { duration: 1050, easing: "easeOutQuart" }
  };
}

function createOrUpdateCharts(rows) {
  const selectedMonth = $("monthFilter").value;
  const isAllMonths = selectedMonth === "all";
  const monthly = aggregateByMonth(rows);
  const labels = isAllMonths
    ? monthly.map(item => item.month)
    : rows.map(row => formatDate(row.date, { day: "2-digit", month: "short" }));
  const tempRows = isAllMonths ? monthly : rows;

  if (charts.temperature) charts.temperature.destroy();
  charts.temperature = new Chart($("temperatureChart"), {
    type: "line",
    data: {
      labels,
      datasets: [
        { label: "Suhu rata-rata", data: tempRows.map(row => row.tempMean), borderColor: "#258fc3", backgroundColor: "rgba(37,143,195,.12)", borderWidth: 2.5, pointRadius: isAllMonths ? 3 : 0, pointHoverRadius: 5, tension: .34, fill: false },
        { label: "Suhu maksimum", data: tempRows.map(row => row.tempMax), borderColor: "#e5a24b", backgroundColor: "rgba(229,162,75,.08)", borderWidth: 1.8, pointRadius: isAllMonths ? 2 : 0, pointHoverRadius: 4, tension: .34, fill: false },
        { label: "Suhu minimum", data: tempRows.map(row => row.tempMin), borderColor: "#39b5a5", backgroundColor: "rgba(57,181,165,.08)", borderWidth: 1.8, pointRadius: isAllMonths ? 2 : 0, pointHoverRadius: 4, tension: .34, fill: false }
      ]
    },
    options: {
      ...chartBaseOptions(),
      scales: {
        x: { grid: { display: false }, ticks: { color: "#8b99a8", maxTicksLimit: isAllMonths ? 12 : 10, font: { family: "DM Sans", size: 9 } }, border: { display: false } },
        y: { grid: { color: "#edf1f4", drawBorder: false }, ticks: { color: "#8b99a8", font: { family: "DM Sans", size: 9 }, callback: value => value + "°" }, border: { display: false }, title: { display: true, text: "Suhu (°C)", color: "#8b99a8", font: { family: "DM Sans", size: 9, weight: "600" } } }
      }
    }
  });

  const rainLabels = isAllMonths ? monthly.map(item => item.month) : labels;
  const rainValues = isAllMonths ? monthly.map(item => item.precipitation) : rows.map(row => row.precipitation);
  if (charts.rain) charts.rain.destroy();
  const base = chartBaseOptions();
  charts.rain = new Chart($("rainChart"), {
    type: "bar",
    data: { labels: rainLabels, datasets: [{ label: "Curah hujan", data: rainValues, backgroundColor: "rgba(54,151,198,.78)", hoverBackgroundColor: "#237fae", borderRadius: 5, maxBarThickness: isAllMonths ? 28 : 18 }] },
    options: {
      ...base,
      plugins: { ...base.plugins, legend: { display: false }, tooltip: { ...base.plugins.tooltip, callbacks: { label: context => " " + formatNumber(context.parsed.y, 1) + " mm" } } },
      scales: {
        x: { grid: { display: false }, ticks: { color: "#8b99a8", maxTicksLimit: isAllMonths ? 12 : 9, font: { family: "DM Sans", size: 9 } }, border: { display: false } },
        y: { beginAtZero: true, grid: { color: "#edf1f4" }, ticks: { color: "#8b99a8", font: { family: "DM Sans", size: 9 }, callback: value => value + " mm" }, border: { display: false } }
      }
    }
  });

  const categoryCounts = Object.keys(WEATHER_COLORS).map(label => ({ label, count: rows.filter(row => weatherGroup(row.weatherCode) === label).length }));
  const nonZeroCategories = categoryCounts.filter(item => item.count > 0);
  if (charts.weather) charts.weather.destroy();
  charts.weather = new Chart($("weatherChart"), {
    type: "doughnut",
    data: { labels: nonZeroCategories.map(item => item.label), datasets: [{ data: nonZeroCategories.map(item => item.count), backgroundColor: nonZeroCategories.map(item => WEATHER_COLORS[item.label]), borderColor: "#ffffff", borderWidth: 4, hoverOffset: 7 }] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "68%",
      plugins: {
        legend: { display: false },
        tooltip: { enabled: true, backgroundColor: "#142d45", padding: 11, cornerRadius: 8, titleFont: { family: "DM Sans", size: 11 }, bodyFont: { family: "DM Sans", size: 10 }, callbacks: { label: context => " " + context.label + ": " + context.parsed + " hari" } }
      },
      animation: { animateRotate: true, duration: 1100, easing: "easeOutQuart" }
    }
  });

  $("weatherLegend").innerHTML = nonZeroCategories.map(item =>
    '<span class="legend-item"><i class="legend-swatch" style="background:' + WEATHER_COLORS[item.label] + '"></i>' + item.label + ' <strong>' + item.count + '</strong></span>'
  ).join("");
  $("temperatureSubtitle").textContent = isAllMonths
    ? "Rata-rata suhu bulanan, termasuk nilai maksimum dan minimum"
    : "Perubahan suhu harian pada " + MONTHS[Number(selectedMonth)];
  $("rainSubtitle").textContent = isAllMonths
    ? "Total curah hujan per bulan"
    : "Curah hujan harian pada " + MONTHS[Number(selectedMonth)];
}

function updateTable(rows) {
  const latest = [...rows].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  $("tableCount").textContent = rows.length + " baris data";
  if (!latest.length) {
    $("weatherTableBody").innerHTML = '<tr><td colspan="6" class="empty-cell">Tidak ada data pada periode ini.</td></tr>';
    return;
  }
  $("weatherTableBody").innerHTML = latest.map(row => {
    const [description, icon] = weatherInfo(row.weatherCode);
    return '<tr><td>' + formatDate(row.date) + '</td>' +
      '<td><span class="weather-pill">' + icon + ' ' + description + '</span></td>' +
      '<td>' + formatNumber(row.tempMean, 1) + ' °C</td>' +
      '<td>' + formatNumber(row.precipitation, 1) + ' mm</td>' +
      '<td>' + formatNumber(row.humidity, 0) + ' %</td>' +
      '<td>' + formatNumber(row.windMax, 1) + ' km/jam</td></tr>';
  }).join("");
}

function getMonthlyInsight(rows, monthIndex) {
  const monthRows = rows.filter(row => new Date(row.date + "T00:00:00").getMonth() === monthIndex);
  if (!monthRows.length) return null;

  const averageTemperature = mean(monthRows.map(row => row.tempMean));
  const totalRainfall = sum(monthRows.map(row => row.precipitation));
  const rainyDays = monthRows.filter(row => (row.precipitation ?? 0) >= 1).length;
  const hottestDay = monthRows.reduce((best, row) => {
    if (row.tempMax === null) return best;
    return !best || row.tempMax > best.tempMax ? row : best;
  }, null);
  const wettestDay = monthRows.reduce((best, row) => {
    if (row.precipitation === null) return best;
    return !best || row.precipitation > best.precipitation ? row : best;
  }, null);

  const categoryCounts = {};
  monthRows.forEach(row => {
    const category = weatherGroup(row.weatherCode);
    categoryCounts[category] = (categoryCounts[category] || 0) + 1;
  });
  const dominantWeather = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || "Tidak diketahui";

  return {
    month: MONTHS[monthIndex],
    days: monthRows.length,
    averageTemperature,
    totalRainfall,
    rainyDays,
    hottestDay,
    wettestDay,
    dominantWeather
  };
}

function createInsightCard(insight) {
  if (!insight) {
    return '<article class="insight-card insight-no-data"><div class="insight-card-top"><h3>Data tidak tersedia</h3></div><p>Belum ada catatan cuaca untuk bulan ini.</p></article>';
  }

  const wetPercent = insight.days ? (insight.rainyDays / insight.days) * 100 : 0;
  let narrative = 'Pada ' + insight.month + ', suhu rata-rata tercatat ' + formatNumber(insight.averageTemperature, 1) +
    ' °C. Total curah hujan mencapai ' + formatNumber(insight.totalRainfall, 1) + ' mm dengan ' +
    insight.rainyDays + ' hari hujan (≥ 1 mm), atau ' + formatNumber(wetPercent, 0) + '% dari hari yang diamati.';

  if (insight.hottestDay) {
    narrative += ' Suhu maksimum tertinggi mencapai ' + formatNumber(insight.hottestDay.tempMax, 1) +
      ' °C pada ' + formatDate(insight.hottestDay.date) + '.';
  }
  if (insight.wettestDay && insight.wettestDay.precipitation > 0) {
    narrative += ' Curah hujan harian tertinggi sebesar ' + formatNumber(insight.wettestDay.precipitation, 1) +
      ' mm terjadi pada ' + formatDate(insight.wettestDay.date) + '.';
  } else {
    narrative += ' Tidak tercatat curah hujan pada bulan ini.';
  }

  return '<article class="insight-card">' +
    '<div class="insight-card-top"><div><p class="insight-card-kicker">RINGKASAN BULANAN</p><h3>' + insight.month + '</h3></div>' +
    '<span class="insight-days">' + insight.days + ' hari data</span></div>' +
    '<div class="insight-metrics">' +
      '<div class="insight-metric"><span>Suhu rata-rata</span><strong>' + formatNumber(insight.averageTemperature, 1) + ' °C</strong></div>' +
      '<div class="insight-metric"><span>Total hujan</span><strong>' + formatNumber(insight.totalRainfall, 1) + ' mm</strong></div>' +
      '<div class="insight-metric"><span>Hari hujan</span><strong>' + insight.rainyDays + ' hari</strong></div>' +
    '</div>' +
    '<p class="insight-narrative">' + narrative + '</p>' +
    '<div class="insight-dominant"><span>Kondisi paling sering</span><strong>' + insight.dominantWeather + '</strong></div>' +
  '</article>';
}

function updateInsight(rows) {
  const selectedMonth = $("monthFilter").value;
  const insightGrid = $("insightGrid");

  if (selectedMonth === "all") {
    const monthlyInsights = MONTHS.map((month, index) => getMonthlyInsight(allWeatherRows, index));
    insightGrid.innerHTML = monthlyInsights.map(createInsightCard).join("");
    const availableMonths = monthlyInsights.filter(Boolean).length;
    $("insightPeriod").textContent = availableMonths + ' dari 12 bulan';
    return;
  }

  const monthIndex = Number(selectedMonth);
  const selectedInsight = getMonthlyInsight(rows, monthIndex);
  insightGrid.innerHTML = createInsightCard(selectedInsight);
  $("insightPeriod").textContent = MONTHS[monthIndex];
}
function renderDashboard() {
  const rows = getSelectedRows();
  updateKpis(rows);
  createOrUpdateCharts(rows);
  updateTable(rows);
  updateInsight(rows);
}

function downloadCsv() {
  if (!weatherCsv) return;
  const blob = new Blob(["\uFEFF" + weatherCsv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "cuaca_purwokerto_2025.csv";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  showToast("File CSV berhasil disiapkan untuk diunduh.");
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

async function loadWeatherData() {
  const refreshButton = $("refreshButton");
  const statusText = $("statusText");
  refreshButton.disabled = true;
  refreshButton.innerHTML = '<span class="refresh-icon">↻</span> Memuat...';
  statusText.textContent = "Mengambil data historis dari Open-Meteo...";
  try {
    const response = await fetch(API_URL, { cache: "no-store" });
    if (!response.ok) throw new Error("Server sumber data merespons dengan status " + response.status + ".");
    const payload = await response.json();
    if (!payload.daily || !Array.isArray(payload.daily.time) || payload.daily.time.length < 10) {
      throw new Error("Data yang diterima tidak memenuhi jumlah minimum 10 baris.");
    }
    // Data API dikonversi otomatis ke format CSV di memori, lalu CSV diparsing untuk visualisasi.
    weatherCsv = dailyResponseToCsv(payload.daily);
    allWeatherRows = parseGeneratedCsv(weatherCsv);
    if (allWeatherRows.length < 10) throw new Error("Data valid kurang dari 10 baris.");
    $("monthFilter").disabled = false;
    $("refreshButton").disabled = false;
    $("downloadButton").disabled = false;
    statusText.textContent = "Data berhasil dimuat otomatis · " + allWeatherRows.length + " catatan";
    $("topbarDate").textContent = "Diperbarui " + new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) + " WIB";
    const errorBox = document.querySelector(".error-state");
    if (errorBox) errorBox.remove();
    renderDashboard();
  } catch (error) {
    console.error(error);
    statusText.textContent = "Data belum dapat dimuat.";
    const main = document.querySelector("main");
    const existing = document.querySelector(".error-state");
    if (existing) existing.remove();
    const errorBox = document.createElement("div");
    errorBox.className = "error-state";
    errorBox.innerHTML = "<strong>Data cuaca belum berhasil dimuat.</strong><br>Pastikan perangkat terhubung ke internet, lalu tekan tombol Perbarui. Dashboard tidak menggunakan angka pengganti atau data dummy.<br><small>Detail: " + String(error.message).replace(/[<>]/g, "") + "</small>";
    main.insertBefore(errorBox, document.querySelector(".section-heading"));
    refreshButton.disabled = false;
  } finally {
    refreshButton.innerHTML = '<span class="refresh-icon">↻</span> Perbarui';
  }
}

$("monthFilter").addEventListener("change", renderDashboard);
$("refreshButton").addEventListener("click", loadWeatherData);
$("downloadButton").addEventListener("click", downloadCsv);
$("topbarDate").textContent = new Date().toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", day: "2-digit", month: "long", year: "numeric" });
loadWeatherData();
