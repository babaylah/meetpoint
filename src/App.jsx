import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  MapPin,
  Plus,
  Trash2,
  Crosshair,
  Navigation,
  Search,
  Sparkles,
  ArrowDown,
  ArrowRight,
  Check,
  Copy,
  RotateCcw,
  AlertCircle,
  Car,
  Footprints,
  Bike,
  Coffee,
  Compass,
  Users,
  Clock,
  Route,
  Layers,
  X,
  ExternalLink,
  Scale,
  LocateFixed,
  Trees,
  Building2,
  Utensils,
} from 'lucide-react';

// ============================================================================
// 1. DESIGN TOKENS, PARTICIPANT IDENTITIES & FALLBACK GEOGRAPHIC DATABASE
// ============================================================================

const PARTICIPANT_PALETTE = [
  { id: 'coral', hex: '#FF4D5A', soft: '#FFE9EC', label: 'Coral', glyph: '●' },
  { id: 'cobalt', hex: '#2563EB', soft: '#E8F0FF', label: 'Cobalt', glyph: '◆' },
  { id: 'tangerine', hex: '#FF7A1A', soft: '#FFF0E2', label: 'Jeruk', glyph: '▲' },
  { id: 'violet', hex: '#8B5CF6', soft: '#F1EAFF', label: 'Violet', glyph: '■' },
  { id: 'emerald', hex: '#10B981', soft: '#E3F8F0', label: 'Mint', glyph: '★' },
  { id: 'magenta', hex: '#EC4899', soft: '#FDE8F3', label: 'Berry', glyph: '⬟' },
  { id: 'cyan', hex: '#0891B2', soft: '#E0F6FA', label: 'Lagoon', glyph: '◈' },
  { id: 'lime', hex: '#65A30D', soft: '#EFF8DC', label: 'Lime', glyph: '◉' },
  { id: 'amber', hex: '#D97706', soft: '#FEF3C7', label: 'Surya', glyph: '✦' },
  { id: 'indigo', hex: '#4F46E5', soft: '#E8E7FF', label: 'Indigo', glyph: '⬢' },
];

const DEFAULT_NAMES = [
  'Raka',
  'Nadia',
  'Bima',
  'Salsa',
  'Dion',
  'Ayu',
  'Fajar',
  'Kira',
  'Tama',
  'Lina',
];

const TRAVEL_MODES = {
  driving: {
    id: 'driving',
    label: 'Kendaraan',
    osrmProfile: 'driving',
    fallbackSpeedKmh: 26, // Rata-rata kecepatan lalu lintas perkotaan
    detourFactor: 1.28,
    icon: Car,
  },
  cycling: {
    id: 'cycling',
    label: 'Sepeda',
    osrmProfile: 'cycling',
    fallbackSpeedKmh: 13.5,
    detourFactor: 1.18,
    icon: Bike,
  },
  walking: {
    id: 'walking',
    label: 'Jalan Kaki',
    osrmProfile: 'foot',
    fallbackSpeedKmh: 4.8,
    detourFactor: 1.15,
    icon: Footprints,
  },
};

const MAP_THEMES = {
  editorial: {
    id: 'editorial',
    label: 'Editorial',
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
    isDark: false,
  },
  osm: {
    id: 'osm',
    label: 'OSM Asli',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    isDark: false,
  },
  night: {
    id: 'night',
    label: 'Night Reel',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
    isDark: true,
  },
};

// Database fallback tempat populer Indonesia (digunakan jika Nominatim offline / rate-limit)
const OFFLINE_PLACES = [
  { name: 'Kemang Village, Jakarta Selatan', lat: -6.2607, lng: 106.8133, city: 'Jakarta' },
  { name: 'Taman Suropati, Menteng', lat: -6.1994, lng: 106.8326, city: 'Jakarta' },
  { name: 'Senayan City, Jakarta Pusat', lat: -6.2271, lng: 106.7974, city: 'Jakarta' },
  { name: 'Tebet Eco Park, Jakarta Selatan', lat: -6.2383, lng: 106.8533, city: 'Jakarta' },
  { name: 'Blok M Plaza, Jakarta Selatan', lat: -6.2442, lng: 106.7981, city: 'Jakarta' },
  { name: 'Grand Indonesia, Thamrin', lat: -6.195, lng: 106.8208, city: 'Jakarta' },
  { name: 'Sarinah, Jakarta Pusat', lat: -6.1873, lng: 106.8235, city: 'Jakarta' },
  { name: 'SCBD / Pacific Place, Jakarta', lat: -6.2242, lng: 106.8098, city: 'Jakarta' },
  { name: 'Kota Kasablanka, Tebet', lat: -6.224, lng: 106.8424, city: 'Jakarta' },
  { name: 'Kuningan City, Jakarta Selatan', lat: -6.2249, lng: 106.8292, city: 'Jakarta' },
  { name: 'Central Park Mall, Jakarta Barat', lat: -6.1774, lng: 106.7907, city: 'Jakarta' },
  { name: 'Kota Tua, Jakarta Barat', lat: -6.1352, lng: 106.8133, city: 'Jakarta' },
  { name: 'PIK Avenue, Jakarta Utara', lat: -6.1088, lng: 106.7405, city: 'Jakarta' },
  { name: 'Kelapa Gading Mall, Jakarta Utara', lat: -6.1576, lng: 106.9082, city: 'Jakarta' },
  { name: 'Rawamangun, Jakarta Timur', lat: -6.1986, lng: 106.8856, city: 'Jakarta' },
  { name: 'Pondok Indah Mall, Jakarta Selatan', lat: -6.2654, lng: 106.7845, city: 'Jakarta' },
  { name: 'Bintaro Jaya Xchange, Tangsel', lat: -6.2846, lng: 106.7276, city: 'Tangsel' },
  { name: 'The Breeze BSD City, Tangerang', lat: -6.3016, lng: 106.6528, city: 'Tangsel' },
  { name: 'Ciater, Serpong, Tangsel', lat: -6.3204, lng: 106.6976, city: 'Tangsel' },
  { name: 'Pamulang Square, Tangsel', lat: -6.3422, lng: 106.7347, city: 'Tangsel' },
  { name: 'Teras Kota BSD, Tangsel', lat: -6.2988, lng: 106.6661, city: 'Tangsel' },
  { name: 'Ciputat, Tangerang Selatan', lat: -6.3106, lng: 106.7484, city: 'Tangsel' },
  { name: 'Alam Sutera, Tangerang', lat: -6.2248, lng: 106.6542, city: 'Tangerang' },
  { name: 'Universitas Indonesia, Depok', lat: -6.3607, lng: 106.8272, city: 'Depok' },
  { name: 'Margonda, Depok', lat: -6.3738, lng: 106.8342, city: 'Depok' },
  { name: 'Summarecon Mall Bekasi', lat: -6.2266, lng: 107.001, city: 'Bekasi' },
  { name: 'Kebun Raya Bogor', lat: -6.5976, lng: 106.7996, city: 'Bogor' },
  { name: 'Dago Atas, Bandung', lat: -6.8669, lng: 107.6186, city: 'Bandung' },
  { name: 'Buah Batu, Bandung', lat: -6.9422, lng: 107.6383, city: 'Bandung' },
  { name: 'Pasteur, Bandung', lat: -6.8938, lng: 107.5892, city: 'Bandung' },
  { name: 'Alun-Alun Bandung', lat: -6.9218, lng: 107.6071, city: 'Bandung' },
  { name: 'Braga Citywalk, Bandung', lat: -6.9175, lng: 107.6094, city: 'Bandung' },
  { name: 'Cihampelas Walk, Bandung', lat: -6.8944, lng: 107.6042, city: 'Bandung' },
  { name: 'Tunjungan Plaza, Surabaya', lat: -7.2622, lng: 112.7385, city: 'Surabaya' },
  { name: 'Malioboro, Yogyakarta', lat: -7.7926, lng: 110.3658, city: 'Yogyakarta' },
  { name: 'UGM, Sleman, Yogyakarta', lat: -7.7713, lng: 110.3775, city: 'Yogyakarta' },
  { name: 'Canggu, Badung, Bali', lat: -8.6478, lng: 115.1385, city: 'Bali' },
  { name: 'Ubud, Gianyar, Bali', lat: -8.5069, lng: 115.2625, city: 'Bali' },
];

// Kandidat venue nyata untuk fallback ketika Overpass / Nominatim venue search gagal
const CURATED_VENUES = [
  { name: 'Taman Literasi Martha Tiahahu', category: 'Taman & Kafe', kind: 'park', lat: -6.2435, lng: 106.7988, area: 'Blok M, Jakarta Selatan' },
  { name: 'Hutan Kota GBK', category: 'Ruang Terbuka', kind: 'park', lat: -6.2194, lng: 106.8035, area: 'Senayan, Jakarta Pusat' },
  { name: 'Sarinah Community Hub', category: 'Plaza & Kuliner', kind: 'mall', lat: -6.1873, lng: 106.8235, area: 'Thamrin, Jakarta Pusat' },
  { name: 'Astha District 8', category: 'Kopi & Hangout', kind: 'cafe', lat: -6.2286, lng: 106.8075, area: 'SCBD, Jakarta Selatan' },
  { name: 'M Bloc Space', category: 'Kreatif & Kuliner', kind: 'cafe', lat: -6.2414, lng: 106.7995, area: 'Melawai, Jakarta Selatan' },
  { name: 'Senayan Park (SPARK)', category: 'Danau & Resto', kind: 'mall', lat: -6.2121, lng: 106.8038, area: 'Gelora, Jakarta Pusat' },
  { name: 'Cikini / Taman Ismail Marzuki', category: 'Seni & Kafe', kind: 'cafe', lat: -6.1899, lng: 106.8398, area: 'Menteng, Jakarta Pusat' },
  { name: 'Kopi Kalyan Wijaya', category: 'Kafe', kind: 'cafe', lat: -6.2508, lng: 106.8027, area: 'Kebayoran Baru' },
  { name: 'Tebet Eco Park Plaza', category: 'Taman', kind: 'park', lat: -6.2383, lng: 106.8533, area: 'Tebet, Jakarta Selatan' },
  { name: 'Kuningan City Podium', category: 'Kuliner & Mall', kind: 'mall', lat: -6.2249, lng: 106.8292, area: 'Setiabudi, Jakarta Selatan' },
  { name: 'One Satrio CBD', category: 'Taman & Kafe', kind: 'cafe', lat: -6.2226, lng: 106.8257, area: 'Mega Kuningan' },
  { name: 'Pasar Santa Modern', category: 'Kopi & Jajan', kind: 'cafe', lat: -6.2398, lng: 106.8091, area: 'Kebayoran Baru' },
  { name: 'Chillax Sudirman', category: 'Kuliner Terbuka', kind: 'food', lat: -6.2138, lng: 106.8211, area: 'Sudirman, Jakarta Selatan' },
  { name: 'Bintaro Jaya Xchange Park', category: 'Taman & Mall', kind: 'park', lat: -6.2846, lng: 106.7276, area: 'Pondok Aren, Tangsel' },
  { name: 'Kopi Manyar Bintaro', category: 'Kafe', kind: 'cafe', lat: -6.2747, lng: 106.7591, area: 'Bintaro Sektor 1' },
  { name: 'Transpark Mall Bintaro', category: 'Mall & Resto', kind: 'mall', lat: -6.2814, lng: 106.7124, area: 'Bintaro Sektor 7' },
  { name: 'Pasar Modern BSD', category: 'Kuliner & Kopi', kind: 'food', lat: -6.3065, lng: 106.6873, area: 'Serpong, Tangsel' },
  { name: 'Taman Kota 1 BSD', category: 'Taman', kind: 'park', lat: -6.2981, lng: 106.6838, area: 'Serpong, Tangsel' },
  { name: 'Teras Kota BSD', category: 'Hangout & Kafe', kind: 'mall', lat: -6.2988, lng: 106.6661, area: 'Lengkong Gudang, Tangsel' },
  { name: 'Lot 9 Bintaro', category: 'Kafe & Resto', kind: 'cafe', lat: -6.2809, lng: 106.7186, area: 'Bintaro Sektor 9' },
  { name: 'Situ Gintung Park', category: 'Taman & Danau', kind: 'park', lat: -6.3059, lng: 106.7623, area: 'Ciputat Timur, Tangsel' },
  { name: 'Jalan Braga Heritage', category: 'Kafe & Jalan Kaki', kind: 'cafe', lat: -6.9175, lng: 107.6094, area: 'Sumur Bandung' },
  { name: 'Taman Balai Kota Bandung', category: 'Taman', kind: 'park', lat: -6.9125, lng: 107.6096, area: 'Bandung Wetan' },
  { name: 'Riau / Jalan LLRE Martadinata', category: 'Kafe & Kuliner', kind: 'cafe', lat: -6.9056, lng: 107.6197, area: 'Bandung Wetan' },
  { name: 'Alun-Alun Cicendo / Paskal', category: 'Kuliner & Mall', kind: 'mall', lat: -6.9145, lng: 107.5955, area: 'Pasir Kaliki, Bandung' },
  { name: 'Kopi Toko Djawa Braga', category: 'Kafe', kind: 'cafe', lat: -6.9162, lng: 107.6091, area: 'Braga, Bandung' },
];

// Preset grup supaya pengguna bisa langsung mencoba keajaiban MeetPoint dalam 1 klik
const PRESETS = [
  {
    id: 'jakarta',
    label: 'Jakarta Crew (4)',
    members: [
      { name: 'Raka', address: 'Kemang Village, Jakarta Selatan', lat: -6.2607, lng: 106.8133 },
      { name: 'Nadia', address: 'Taman Suropati, Menteng', lat: -6.1994, lng: 106.8326 },
      { name: 'Bima', address: 'Senayan City, Jakarta Pusat', lat: -6.2271, lng: 106.7974 },
      { name: 'Salsa', address: 'Tebet Eco Park, Jakarta Selatan', lat: -6.2383, lng: 106.8533 },
    ],
  },
  {
    id: 'tangsel',
    label: 'Tangsel Squad (3)',
    members: [
      { name: 'Dion', address: 'The Breeze BSD City, Tangerang', lat: -6.3016, lng: 106.6528 },
      { name: 'Ayu', address: 'Bintaro Jaya Xchange, Tangsel', lat: -6.2846, lng: 106.7276 },
      { name: 'Fajar', address: 'Pamulang Square, Tangsel', lat: -6.3422, lng: 106.7347 },
    ],
  },
  {
    id: 'bandung',
    label: 'Bandung Weekend (4)',
    members: [
      { name: 'Kira', address: 'Dago Atas, Bandung', lat: -6.8669, lng: 107.6186 },
      { name: 'Tama', address: 'Buah Batu, Bandung', lat: -6.9422, lng: 107.6383 },
      { name: 'Lina', address: 'Pasteur, Bandung', lat: -6.8938, lng: 107.5892 },
      { name: 'Raka', address: 'Alun-Alun Bandung', lat: -6.9218, lng: 107.6071 },
    ],
  },
];

// ============================================================================
// 2. GEOMETRY, FAIRNESS OPTIMIZATION & API HELPERS
// ============================================================================

const toRad = (deg) => (deg * Math.PI) / 180;

/**
 * Menghitung jarak garis lurus antar dua koordinat bumi dalam kilometer (Haversine).
 */
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Membuat fetch dengan batas waktu aman agar UI tidak pernah menggantung jika API lambat.
 */
async function fetchWithTimeout(url, options = {}, timeoutMs = 4800) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Titik tengah geografis sederhana (hanya untuk perbandingan agar terlihat bedanya dengan optimasi adil).
 */
function computeNaiveCentroid(points) {
  const sumLat = points.reduce((acc, p) => acc + p.lat, 0);
  const sumLng = points.reduce((acc, p) => acc + p.lng, 0);
  return { lat: sumLat / points.length, lng: sumLng / points.length };
}

/**
 * Fungsi skor ketimpangan perjalanan (semakin KECIL semakin ADIL).
 * Menggabungkan:
 * - Range/selisih ekstrem (max - min) agar tidak ada satu peserta pun dirugikan
 * - Beban maksimal (max) agar tidak semua dipaksa jauh
 * - Standar deviasi antar peserta
 * - Sedikit bobot rata-rata untuk menjaga efisiensi total
 */
function computeFairnessCost(values) {
  if (!values.length) return Infinity;
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const avgVal = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((acc, v) => acc + (v - avgVal) ** 2, 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const spread = maxVal - minVal;
  return spread * 1.45 + maxVal * 0.85 + stdDev * 0.85 + avgVal * 0.3;
}

/**
 * Konversi nilai ketidakseimbangan ke skor 0–100 yang mudah dipahami pengguna.
 */
function computeFairnessScore(values) {
  if (!values.length) return 0;
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const avgVal = values.reduce((a, b) => a + b, 0) / values.length;
  if (avgVal <= 0.01) return 100;
  const spreadRatio = (maxVal - minVal) / Math.max(avgVal, 1);
  const raw = 100 - spreadRatio * 38;
  return Math.max(35, Math.min(99, Math.round(raw)));
}

/**
 * Optimasi minimax geografis 2-tahap (Grid kasar + pattern search halus)
 * untuk menemukan koordinat awal yang meminimalkan ketimpangan jarak sebelum
 * dicocokkan ke lokasi nyata & rute jalan OSRM.
 */
function findOptimalFairnessCenter(points) {
  const centroid = computeNaiveCentroid(points);
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const spanLat = Math.max(maxLat - minLat, 0.012);
  const spanLng = Math.max(maxLng - minLng, 0.012);

  let best = { ...centroid };
  let bestCost = computeFairnessCost(
    points.map((p) => haversineKm(p.lat, p.lng, centroid.lat, centroid.lng))
  );

  // Tahap 1: pemindaian grid adaptif 15×15
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const lat = minLat + (spanLat * i) / steps;
    for (let j = 0; j <= steps; j++) {
      const lng = minLng + (spanLng * j) / steps;
      const dists = points.map((p) => haversineKm(p.lat, p.lng, lat, lng));
      const cost = computeFairnessCost(dists);
      if (cost < bestCost) {
        bestCost = cost;
        best = { lat, lng };
      }
    }
  }

  // Tahap 2: penyempurnaan lokal dengan mengecilkan langkah pencarian (Pattern Search)
  let stepLat = spanLat / steps;
  let stepLng = spanLng / steps;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [0.7, 0.7],
    [0.7, -0.7],
    [-0.7, 0.7],
    [-0.7, -0.7],
  ];

  for (let iter = 0; iter < 6; iter++) {
    let improved = true;
    while (improved) {
      improved = false;
      for (const [dLat, dLng] of dirs) {
        const candLat = best.lat + dLat * stepLat;
        const candLng = best.lng + dLng * stepLng;
        const dists = points.map((p) => haversineKm(p.lat, p.lng, candLat, candLng));
        const cost = computeFairnessCost(dists);
        if (cost < bestCost - 1e-5) {
          bestCost = cost;
          best = { lat: candLat, lng: candLng };
          improved = true;
        }
      }
    }
    stepLat *= 0.5;
    stepLng *= 0.5;
  }

  return best;
}

/**
 * Mengestimasi jarak & waktu fallback garis lurus (dengan faktor kelokan jalan kota).
 */
function estimateStraightLeg(from, to, modeKey) {
  const mode = TRAVEL_MODES[modeKey] || TRAVEL_MODES.driving;
  const straightKm = haversineKm(from.lat, from.lng, to.lat, to.lng);
  const estKm = Math.max(0.15, straightKm * mode.detourFactor);
  const estMin = Math.max(2, Math.round((estKm / mode.fallbackSpeedKmh) * 60));
  return {
    distanceKm: estKm,
    straightKm,
    durationMin: estMin,
    isEstimated: true,
    geometry: null,
  };
}

/**
 * Membuat titik kurva Bezier halus untuk garis rute fallback ketika OSRM gagal.
 */
function buildArcPoints(from, to, curveSign = 1, segments = 22) {
  const midLat = (from.lat + to.lat) / 2;
  const midLng = (from.lng + to.lng) / 2;
  const dLat = to.lat - from.lat;
  const dLng = to.lng - from.lng;
  const dist = Math.hypot(dLat, dLng);
  const offset = dist * 0.14 * curveSign;
  const perpLat = dist > 0 ? (-dLng / dist) * offset : 0;
  const perpLng = dist > 0 ? (dLat / dist) * offset : 0;
  const ctrlLat = midLat + perpLat;
  const ctrlLng = midLng + perpLng;

  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const inv = 1 - t;
    pts.push([
      inv * inv * from.lat + 2 * inv * t * ctrlLat + t * t * to.lat,
      inv * inv * from.lng + 2 * inv * t * ctrlLng + t * t * to.lng,
    ]);
  }
  return pts;
}

/**
 * Mencari alamat melalui Nominatim + pencocokan cadangan lokal jika offline/terbatas.
 */
async function searchPlacesNominatim(query) {
  const q = query.trim();
  if (q.length < 2) return [];

  const lower = q.toLowerCase();
  const localMatches = OFFLINE_PLACES.filter(
    (p) =>
      p.name.toLowerCase().includes(lower) || p.city.toLowerCase().includes(lower)
  ).slice(0, 4);

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&accept-language=id,en&q=${encodeURIComponent(q)}`;
    const data = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } }, 3800);
    if (Array.isArray(data) && data.length > 0) {
      const apiResults = data.map((item) => {
        const shortName = item.display_name
          .split(',')
          .slice(0, 3)
          .map((s) => s.trim())
          .join(', ');
        return {
          name: shortName,
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          source: 'nominatim',
        };
      });
      // Gabungkan jika kurang, hindari duplikat terlalu dekat
      const merged = [...apiResults];
      for (const loc of localMatches) {
        if (!merged.some((m) => haversineKm(m.lat, m.lng, loc.lat, loc.lng) < 0.4)) {
          merged.push({ name: loc.name, lat: loc.lat, lng: loc.lng, source: 'preset' });
        }
      }
      return merged.slice(0, 5);
    }
  } catch {
    // Abaikan error dan gunakan fallback lokal
  }

  return localMatches.map((m) => ({ ...m, source: 'preset' }));
}

/**
 * Reverse geocoding koordinat menjadi nama wilayah ramah dibaca.
 */
async function reverseGeocode(lat, lng) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=id,en&lat=${lat}&lon=${lng}`;
    const data = await fetchWithTimeout(url, {}, 3500);
    if (data && data.display_name) {
      return data.display_name
        .split(',')
        .slice(0, 2)
        .map((s) => s.trim())
        .join(', ');
    }
  } catch {
    // Fallback koordinat singkat atau lokasi terdekat dari daftar lokal
  }

  let nearest = null;
  let nearestDist = Infinity;
  for (const p of OFFLINE_PLACES) {
    const d = haversineKm(lat, lng, p.lat, p.lng);
    if (d < nearestDist) {
      nearestDist = d;
      nearest = p;
    }
  }
  if (nearest && nearestDist < 3) {
    return `Dekat ${nearest.name.split(',')[0]}`;
  }
  return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

/**
 * Menemukan tempat nongkrong nyata (kafe, taman, plaza, mall, restoran) di sekitar zona adil.
 * Berurutan: Overpass API -> Nominatim amenity -> Curated local database -> Anchor reverse-geocoded.
 */
async function discoverCandidateVenues(fairCenter, participants) {
  const spreadKm = Math.max(
    1.2,
    ...participants.map((p) => haversineKm(p.lat, p.lng, fairCenter.lat, fairCenter.lng))
  );
  const searchRadiusM = Math.min(3200, Math.max(700, Math.round(spreadKm * 420)));
  const minSpacingKm = Math.min(0.65, Math.max(0.22, spreadKm * 0.09));

  const deduplicate = (list) => {
    const picked = [];
    const seenNames = new Set();
    for (const item of list) {
      const key = item.name.toLowerCase().trim();
      if (!key || seenNames.has(key)) continue;
      if (picked.some((p) => haversineKm(p.lat, p.lng, item.lat, item.lng) < minSpacingKm)) {
        continue;
      }
      seenNames.add(key);
      picked.push(item);
      if (picked.length >= 10) break;
    }
    return picked;
  };

  // 1) Overpass API — tempat nyata sekitar zona adil
  try {
    const query = `
      [out:json][timeout:4];
      (
        node["amenity"~"cafe|restaurant|food_court"](around:${searchRadiusM},${fairCenter.lat},${fairCenter.lng});
        node["leisure"="park"]["name"](around:${searchRadiusM},${fairCenter.lat},${fairCenter.lng});
        node["shop"="mall"]["name"](around:${searchRadiusM},${fairCenter.lat},${fairCenter.lng});
        way["leisure"="park"]["name"](around:${searchRadiusM},${fairCenter.lat},${fairCenter.lng});
        way["shop"="mall"]["name"](around:${searchRadiusM},${fairCenter.lat},${fairCenter.lng});
      );
      out center 25;
    `;
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
    const data = await fetchWithTimeout(url, {}, 4200);
    if (data?.elements?.length) {
      const raw = data.elements
        .map((el) => {
          const name = el.tags?.name;
          const lat = el.lat ?? el.center?.lat;
          const lng = el.lon ?? el.center?.lon;
          if (!name || lat == null || lng == null) return null;
          let category = 'Tempat Temu';
          let kind = 'cafe';
          if (el.tags?.amenity === 'cafe') {
            category = 'Kafe';
            kind = 'cafe';
          } else if (el.tags?.amenity === 'restaurant' || el.tags?.amenity === 'food_court') {
            category = 'Resto & Kuliner';
            kind = 'food';
          } else if (el.tags?.leisure === 'park') {
            category = 'Taman';
            kind = 'park';
          } else if (el.tags?.shop === 'mall') {
            category = 'Mall & Plaza';
            kind = 'mall';
          }
          const area = el.tags?.['addr:suburb'] || el.tags?.['addr:district'] || el.tags?.['addr:street'] || 'Sekitar titik adil';
          return {
            id: `osm-${el.type}-${el.id}`,
            name,
            category,
            kind,
            lat,
            lng,
            area,
            source: 'overpass',
          };
        })
        .filter(Boolean)
        .sort(
          (a, b) =>
            haversineKm(a.lat, a.lng, fairCenter.lat, fairCenter.lng) -
            haversineKm(b.lat, b.lng, fairCenter.lat, fairCenter.lng)
        );
      const unique = deduplicate(raw);
      if (unique.length >= 3) return unique;
    }
  } catch {
    // Lanjut ke sumber berikutnya
  }

  // 2) Cek database kurasi lokal jika berdekatan dengan kota yang tersedia (Jabodetabek / Bandung)
  const localNearby = CURATED_VENUES.map((v) => ({
    ...v,
    id: `curated-${v.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
    distFromFair: haversineKm(v.lat, v.lng, fairCenter.lat, fairCenter.lng),
    source: 'curated',
  }))
    .filter((v) => v.distFromFair <= Math.max(4.8, spreadKm * 0.85))
    .sort((a, b) => a.distFromFair - b.distFromFair);

  if (localNearby.length >= 4) {
    return deduplicate(localNearby);
  }

  // 3) Fallback pencarian Nominatim di sekitar area adil
  try {
    const pad = Math.max(0.015, Math.min(0.06, spreadKm * 0.01));
    const left = fairCenter.lng - pad;
    const right = fairCenter.lng + pad;
    const top = fairCenter.lat + pad;
    const bottom = fairCenter.lat - pad;
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=cafe&bounded=1&viewbox=${left},${top},${right},${bottom}&limit=8&accept-language=id,en`;
    const data = await fetchWithTimeout(url, {}, 3500);
    if (Array.isArray(data) && data.length >= 2) {
      const mapped = data.map((d, idx) => ({
        id: `nom-${idx}-${d.place_id}`,
        name: d.name || d.display_name.split(',')[0],
        category: 'Kafe',
        kind: 'cafe',
        lat: parseFloat(d.lat),
        lng: parseFloat(d.lon),
        area: d.display_name.split(',').slice(1, 3).map((s) => s.trim()).join(', '),
        source: 'nominatim',
      }));
      const deduped = deduplicate(mapped);
      if (deduped.length >= 2) return deduped;
    }
  } catch {
    // Lanjut ke titik jangkar koordinat adil
  }

  // 4) Titik jangkar geometris di sekitar zona adil dengan nama reverse-geocode
  const offsetDeg = Math.min(0.015, Math.max(0.004, spreadKm * 0.0018));
  const anchors = [
    { label: 'Zona Adil Utama', lat: fairCenter.lat, lng: fairCenter.lng, kind: 'cafe', category: 'Titik Optimal' },
    { label: 'Alternatif Utara', lat: fairCenter.lat + offsetDeg, lng: fairCenter.lng, kind: 'park', category: 'Area Utara' },
    { label: 'Alternatif Timur', lat: fairCenter.lat, lng: fairCenter.lng + offsetDeg, kind: 'food', category: 'Area Timur' },
    { label: 'Alternatif Barat', lat: fairCenter.lat, lng: fairCenter.lng - offsetDeg, kind: 'mall', category: 'Area Barat' },
  ];

  const resolved = await Promise.all(
    anchors.map(async (a, i) => {
      const areaName = i === 0 ? await reverseGeocode(a.lat, a.lng) : `${a.lat.toFixed(4)}, ${a.lng.toFixed(4)}`;
      return {
        id: `anchor-${i}`,
        name: i === 0 ? areaName : `${a.label} (${areaName})`,
        category: a.category,
        kind: a.kind,
        lat: a.lat,
        lng: a.lng,
        area: 'Area pertemuan paling seimbang',
        source: 'calculated',
      };
    })
  );
  return resolved;
}

/**
 * Mengambil rute lengkap OSRM (geojson jalan asli + jarak + durasi) untuk satu spot.
 */
async function fetchOsrmRoutesForSpot(participants, spot, modeKey) {
  const mode = TRAVEL_MODES[modeKey] || TRAVEL_MODES.driving;
  const results = await Promise.all(
    participants.map(async (p) => {
      try {
        const url = `https://router.project-osrm.org/route/v1/${mode.osrmProfile}/${p.lng},${p.lat};${spot.lng},${spot.lat}?overview=full&geometries=geojson`;
        const data = await fetchWithTimeout(url, {}, 4500);
        const route = data?.routes?.[0];
        if (!route) throw new Error('No route');
        return {
          participantId: p.id,
          distanceKm: Math.max(0.05, route.distance / 1000),
          durationMin: Math.max(1, Math.round(route.duration / 60)),
          isEstimated: false,
          // GeoJSON menggunakan [lng, lat], Leaflet memerlukan [lat, lng]
          geometry: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
        };
      } catch {
        const est = estimateStraightLeg(p, spot, modeKey);
        return {
          participantId: p.id,
          ...est,
        };
      }
    })
  );
  return results;
}

/**
 * Format jarak ramah dibaca.
 */
function formatKm(km) {
  if (km == null || Number.isNaN(km)) return '-';
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

/**
 * Format durasi menit ramah dibaca.
 */
function formatMin(min) {
  if (min == null || Number.isNaN(min)) return '-';
  if (min < 60) return `${min} mnt`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} jam` : `${h}j ${m}m`;
}

// ============================================================================
// 3. HELPER VISUAL: LOGO, HERO EDITORIAL MAP, COMPARISON DIAGRAM & BADGES
// ============================================================================

function MeetPointLogo({ size = 'md' }) {
  const isLarge = size === 'lg';
  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      <div
        className={`relative flex items-center justify-center rounded-2xl border-2 border-[#14161D] bg-[#FFD43B] transition-transform duration-200 group-hover:-rotate-6 ${
          isLarge ? 'w-11 h-11 shadow-[3px_3px_0_#14161D]' : 'w-9 h-9 shadow-[2px_2px_0_#14161D]'
        }`}
      >
        <svg viewBox="0 0 32 32" className={isLarge ? 'w-7 h-7' : 'w-5.5 h-5.5'} fill="none">
          <path d="M5 7C11 7 13 13 16 16" stroke="#FF4D5A" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M27 8C21 9 19 13 16 16" stroke="#2563EB" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M6 25C11 23 13 19 16 16" stroke="#8B5CF6" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M26 24C21 22 19 19 16 16" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="16" cy="16" r="4.8" fill="#14161D" />
          <circle cx="16" cy="16" r="2.2" fill="#FFD43B" />
        </svg>
      </div>
      <span
        className={`font-display font-extrabold tracking-tight text-[#14161D] leading-none ${
          isLarge ? 'text-2xl' : 'text-[22px]'
        }`}
      >
        MeetPoint<span className="text-[#FF4D5A]">.</span>
      </span>
    </div>
  );
}

function VenueIcon({ kind, className = 'w-4 h-4' }) {
  switch (kind) {
    case 'park':
      return <Trees className={className} />;
    case 'mall':
      return <Building2 className={className} />;
    case 'food':
      return <Utensils className={className} />;
    default:
      return <Coffee className={className} />;
  }
}

/**
 * Ilustrasi Peta Hero Editorial bergaya CitySolved:
 * Blok kota pastel, sungai, grid jalan, 4 rute berwarna menyatu ke MeetPoint di tengah,
 * plus pin hantu "Titik tengah biasa" agar nilai fairness langsung terasa secara visual.
 */
function HeroMapIllustration() {
  return (
    <div className="relative w-full max-w-[600px] mx-auto select-none">
      {/* Elemen dekoratif mengambang */}
      <div className="hidden sm:flex items-center gap-1.5 absolute -top-5 -left-4 z-20 px-3.5 py-1.5 rounded-full bg-[#FFD43B] border-2 border-[#14161D] shadow-[3px_3px_0_#14161D] -rotate-3">
        <span className="w-2 h-2 rounded-full bg-[#FF4D5A] animate-pulse" />
        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#14161D]">
          4 Friends · Real Streets
        </span>
      </div>

      <div className="hidden sm:flex items-center gap-2 absolute -bottom-5 -right-3 z-20 px-4 py-2 rounded-2xl bg-white border-2 border-[#14161D] shadow-[4px_4px_0_#14161D] rotate-2">
        <div className="w-7 h-7 rounded-full bg-[#10B981] border-2 border-[#14161D] flex items-center justify-center text-white font-display font-bold text-xs">
          ✓
        </div>
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wide text-[#5B606E] leading-none">
            Selisih maks
          </div>
          <div className="font-display font-extrabold text-sm text-[#14161D] leading-tight">
            Hanya 3 menit!
          </div>
        </div>
      </div>

      {/* Bingkai Peta Utama */}
      <div className="relative rounded-[28px] overflow-hidden border-[2.5px] border-[#14161D] bg-[#F5F1E8] shadow-[10px_10px_0_#14161D] aspect-[10/9] sm:aspect-[11/10]">
        <svg viewBox="0 0 560 510" className="w-full h-full block" role="img" aria-label="Ilustrasi peta MeetPoint dengan empat rute berwarna menuju satu titik temu yang adil">
          <defs>
            <pattern id="cityGrid" width="38" height="38" patternUnits="userSpaceOnUse">
              <path d="M 38 0 L 0 0 0 38" fill="none" stroke="#E5DEC9" strokeWidth="1" />
            </pattern>
            <radialGradient id="fairZoneGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFD43B" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#10B981" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Latar belakang peta krem */}
          <rect width="560" height="510" fill="#F8F4EA" />
          <rect width="560" height="510" fill="url(#cityGrid)" />

          {/* Blok taman & kawasan kota pastel */}
          <path d="M22 30 H148 V115 L120 142 H22 Z" fill="#DFF4E4" stroke="#B7E2C2" strokeWidth="1.5" />
          <path d="M398 30 H538 V152 H436 L398 118 Z" fill="#FCE8EC" stroke="#F4C7D0" strokeWidth="1.5" />
          <path d="M402 350 H538 V482 H390 V376 Z" fill="#E8EFFF" stroke="#C5D6FF" strokeWidth="1.5" />
          <path d="M20 356 H142 L176 392 V482 H20 Z" fill="#FFF3CF" stroke="#EBD594" strokeWidth="1.5" />
          <rect x="200" y="64" width="128" height="72" rx="18" fill="#EFE8FA" stroke="#D7C8F2" strokeWidth="1.5" />
          <rect x="220" y="346" width="132" height="90" rx="22" fill="#DFF4E4" stroke="#B7E2C2" strokeWidth="1.5" />

          {/* Sungai berkelok lembut */}
          <path
            d="M -20 288 C 68 250, 128 320, 212 292 C 292 264, 344 198, 434 216 C 492 228, 535 190, 585 182"
            fill="none"
            stroke="#CBE6FF"
            strokeWidth="26"
            strokeLinecap="round"
          />
          <path
            d="M -20 288 C 68 250, 128 320, 212 292 C 292 264, 344 198, 434 216 C 492 228, 535 190, 585 182"
            fill="none"
            stroke="#9FD0FF"
            strokeWidth="2"
            strokeDasharray="10 10"
            opacity="0.7"
          />

          {/* Jalan arteri kota */}
          <path d="M0 175 L560 156" stroke="#FFFFFF" strokeWidth="13" />
          <path d="M0 175 L560 156" stroke="#DFD8C5" strokeWidth="1.5" />
          <path d="M168 0 L196 510" stroke="#FFFFFF" strokeWidth="12" />
          <path d="M168 0 L196 510" stroke="#DFD8C5" strokeWidth="1.5" />
          <path d="M372 0 L344 510" stroke="#FFFFFF" strokeWidth="12" />
          <path d="M372 0 L344 510" stroke="#DFD8C5" strokeWidth="1.5" />
          <path d="M0 368 Q260 330 560 388" stroke="#FFFFFF" strokeWidth="10" fill="none" />
          <path d="M0 368 Q260 330 560 388" stroke="#DFD8C5" strokeWidth="1.2" fill="none" />

          {/* Label distrik samar editorial */}
          <text x="40" y="64" fontFamily="Space Mono, monospace" fontSize="10" fill="#6F8C78" fontWeight="700" letterSpacing="1.2">MENTENG</text>
          <text x="424" y="64" fontFamily="Space Mono, monospace" fontSize="10" fill="#A16E77" fontWeight="700" letterSpacing="1.2">TEBET</text>
          <text x="40" y="458" fontFamily="Space Mono, monospace" fontSize="10" fill="#9E8242" fontWeight="700" letterSpacing="1.2">SENAYAN</text>
          <text x="420" y="458" fontFamily="Space Mono, monospace" fontSize="10" fill="#5D74A8" fontWeight="700" letterSpacing="1.2">KEMANG</text>

          {/* Zona fairness radar */}
          <circle cx="276" cy="242" r="108" fill="url(#fairZoneGlow)" />
          <circle cx="276" cy="242" r="82" fill="none" stroke="#14161D" strokeWidth="1.2" strokeDasharray="5 6" opacity="0.22" />
          <circle cx="276" cy="242" r="46" fill="none" stroke="#14161D" strokeWidth="1.2" strokeDasharray="3 5" opacity="0.32" />

          {/* Garis tipis ke titik tengah geografis (untuk perbandingan halus) */}
          <line x1="276" y1="242" x2="232" y2="288" stroke="#6B7280" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.7" />
          <circle cx="232" cy="288" r="5" fill="#9CA3AF" stroke="#14161D" strokeWidth="1.5" />
          <g transform="translate(115, 297)">
            <rect x="0" y="0" width="110" height="22" rx="11" fill="#FFFFFF" stroke="#9CA3AF" strokeWidth="1.2" opacity="0.92" />
            <text x="55" y="14.5" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="700" fill="#6B7280">Titik tengah biasa</text>
          </g>

          {/* 4 RUTE BERWARNA — menyala dan hidup ala CitySolved */}
          {/* Rute A - Coral (Kiri Atas) */}
          <path d="M98 104 L182 104 L190 169 L276 242" fill="none" stroke="#14161D" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity="0.14" />
          <path d="M98 104 L182 104 L190 169 L276 242" fill="none" stroke="#FF4D5A" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M98 104 L182 104 L190 169 L276 242" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="7 12" strokeLinecap="round" className="mp-svg-flow" />

          {/* Rute B - Cobalt (Kanan Atas) */}
          <path d="M462 118 L368 128 L358 184 L276 242" fill="none" stroke="#14161D" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity="0.14" />
          <path d="M462 118 L368 128 L358 184 L276 242" fill="none" stroke="#2563EB" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M462 118 L368 128 L358 184 L276 242" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="7 12" strokeLinecap="round" className="mp-svg-flow" />

          {/* Rute C - Tangerine (Kiri Bawah) */}
          <path d="M108 398 L194 388 L224 316 L276 242" fill="none" stroke="#14161D" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity="0.14" />
          <path d="M108 398 L194 388 L224 316 L276 242" fill="none" stroke="#FF7A1A" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M108 398 L194 388 L224 316 L276 242" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="7 12" strokeLinecap="round" className="mp-svg-flow" />

          {/* Rute D - Violet (Kanan Bawah) */}
          <path d="M452 396 L354 374 L322 308 L276 242" fill="none" stroke="#14161D" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity="0.14" />
          <path d="M452 396 L354 374 L322 308 L276 242" fill="none" stroke="#8B5CF6" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M452 396 L354 374 L322 308 L276 242" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="7 12" strokeLinecap="round" className="mp-svg-flow" />

          {/* PIN PESERTA + PIL WAKTU */}
          {/* Raka (Coral) */}
          <g transform="translate(98, 104)">
            <circle r="19" fill="#FF4D5A" stroke="#14161D" strokeWidth="2.5" />
            <text textAnchor="middle" y="5" fontFamily="Bricolage Grotesque, sans-serif" fontSize="14" fontWeight="800" fill="#FFFFFF">R</text>
            <g transform="translate(-32, 26)">
              <rect width="74" height="24" rx="12" fill="#FFFFFF" stroke="#14161D" strokeWidth="2" />
              <text x="37" y="15.5" textAnchor="middle" fontFamily="Space Mono, monospace" fontSize="10" fontWeight="700" fill="#14161D">17 mnt</text>
            </g>
          </g>

          {/* Nadia (Cobalt) */}
          <g transform="translate(462, 118)">
            <circle r="19" fill="#2563EB" stroke="#14161D" strokeWidth="2.5" />
            <text textAnchor="middle" y="5" fontFamily="Bricolage Grotesque, sans-serif" fontSize="14" fontWeight="800" fill="#FFFFFF">N</text>
            <g transform="translate(-40, 26)">
              <rect width="74" height="24" rx="12" fill="#FFFFFF" stroke="#14161D" strokeWidth="2" />
              <text x="37" y="15.5" textAnchor="middle" fontFamily="Space Mono, monospace" fontSize="10" fontWeight="700" fill="#14161D">16 mnt</text>
            </g>
          </g>

          {/* Bima (Tangerine) */}
          <g transform="translate(108, 398)">
            <circle r="19" fill="#FF7A1A" stroke="#14161D" strokeWidth="2.5" />
            <text textAnchor="middle" y="5" fontFamily="Bricolage Grotesque, sans-serif" fontSize="14" fontWeight="800" fill="#FFFFFF">B</text>
            <g transform="translate(-34, -46)">
              <rect width="74" height="24" rx="12" fill="#FFFFFF" stroke="#14161D" strokeWidth="2" />
              <text x="37" y="15.5" textAnchor="middle" fontFamily="Space Mono, monospace" fontSize="10" fontWeight="700" fill="#14161D">15 mnt</text>
            </g>
          </g>

          {/* Salsa (Violet) */}
          <g transform="translate(452, 396)">
            <circle r="19" fill="#8B5CF6" stroke="#14161D" strokeWidth="2.5" />
            <text textAnchor="middle" y="5" fontFamily="Bricolage Grotesque, sans-serif" fontSize="14" fontWeight="800" fill="#FFFFFF">S</text>
            <g transform="translate(-40, -46)">
              <rect width="74" height="24" rx="12" fill="#FFFFFF" stroke="#14161D" strokeWidth="2" />
              <text x="37" y="15.5" textAnchor="middle" fontFamily="Space Mono, monospace" fontSize="10" fontWeight="700" fill="#14161D">18 mnt</text>
            </g>
          </g>

          {/* TITIK TEMU UTAMA (Pulsing Hero Star Pin) */}
          <g transform="translate(276, 242)">
            <circle r="32" fill="#FFD43B" opacity="0.32" className="mp-svg-pulse" />
            <circle r="24" fill="#FFD43B" stroke="#14161D" strokeWidth="3" />
            <path
              d="M0 -11 L3.3 -3.5 L11.5 -3.5 L5 1.8 L7.4 9.8 L0 5.1 L-7.4 9.8 L-5 1.8 L-11.5 -3.5 L-3.3 -3.5 Z"
              fill="#14161D"
            />
            <g transform="translate(-62, -58)">
              <rect width="124" height="28" rx="14" fill="#14161D" />
              <text x="62" y="18" textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontSize="12" fontWeight="800" fill="#FFD43B">
                MEETPOINT · 94%
              </text>
            </g>
          </g>
        </svg>

        {/* Label tipis pojok atas kiri peta */}
        <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-white/95 border-[1.5px] border-[#14161D] flex items-center gap-1.5 backdrop-blur-sm">
          <Compass className="w-3.5 h-3.5 text-[#14161D]" />
          <span className="font-mono text-[10px] font-bold tracking-wider uppercase text-[#14161D]">
            Jakarta · Live Example
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Diagram perbandingan editorial: Titik Tengah Geografis vs Optimasi Adil MeetPoint.
 */
function ComparisonIllustration() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      {/* Naive Centroid */}
      <div className="rounded-[24px] border-2 border-[#14161D] bg-white p-5 relative overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <span className="px-2.5 py-1 rounded-full bg-[#F3F4F6] border border-[#14161D]/20 font-mono text-[10px] font-bold uppercase text-[#5B606E]">
            Cara lama
          </span>
          <span className="font-mono text-[11px] font-bold text-[#EF4444]">Selisih 22 mnt</span>
        </div>
        <svg viewBox="0 0 260 150" className="w-full h-36 rounded-xl bg-[#F7F6F2] border border-[#E6E3DB]">
          <path d="M0 102 C60 88 150 112 260 76" stroke="#CFE6FF" strokeWidth="14" fill="none" />
          <line x1="46" y1="42" x2="120" y2="86" stroke="#FF4D5A" strokeWidth="3" strokeDasharray="5 4" />
          <line x1="68" y1="118" x2="120" y2="86" stroke="#2563EB" strokeWidth="3" strokeDasharray="5 4" />
          <line x1="218" y1="48" x2="120" y2="86" stroke="#8B5CF6" strokeWidth="3" strokeDasharray="5 4" />
          <circle cx="46" cy="42" r="8" fill="#FF4D5A" stroke="#14161D" strokeWidth="2" />
          <circle cx="68" cy="118" r="8" fill="#2563EB" stroke="#14161D" strokeWidth="2" />
          <circle cx="218" cy="48" r="8" fill="#8B5CF6" stroke="#14161D" strokeWidth="2" />
          <circle cx="120" cy="86" r="10" fill="#9CA3AF" stroke="#14161D" strokeWidth="2" />
          <text x="120" y="90" textAnchor="middle" fontSize="10" fontWeight="800" fill="#14161D">?</text>
          <text x="195" y="132" textAnchor="middle" fontFamily="Space Mono, monospace" fontSize="9" fill="#EF4444" fontWeight="700">1 org jauh!</text>
        </svg>
        <h4 className="font-display font-extrabold text-lg text-[#14161D] mt-4">
          Titik Tengah Geografis
        </h4>
        <p className="text-sm text-[#4F5462] mt-1 leading-relaxed">
          Rata-rata koordinat lurus sering tertarik ke kelompok yang berdekatan, atau jatuh di tengah sungai/tol sehingga satu orang terjebak rute paling jauh.
        </p>
      </div>

      {/* MeetPoint Fair Engine */}
      <div className="rounded-[24px] border-2 border-[#14161D] bg-[#FFF8D9] p-5 shadow-[5px_5px_0_#14161D] relative overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <span className="px-2.5 py-1 rounded-full bg-[#14161D] font-mono text-[10px] font-bold uppercase text-[#FFD43B]">
            MeetPoint Engine
          </span>
          <span className="font-mono text-[11px] font-bold text-[#059669]">Selisih 3 mnt</span>
        </div>
        <svg viewBox="0 0 260 150" className="w-full h-36 rounded-xl bg-[#FAF6EB] border border-[#14161D]/20">
          <path d="M0 102 C60 88 150 112 260 76" stroke="#CBE6FF" strokeWidth="14" fill="none" />
          <circle cx="152" cy="68" r="34" fill="#FFD43B" opacity="0.28" />
          <path d="M46 42 L98 46 L152 68" stroke="#FF4D5A" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M68 118 L112 108 L152 68" stroke="#2563EB" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M218 48 L186 58 L152 68" stroke="#8B5CF6" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="46" cy="42" r="8" fill="#FF4D5A" stroke="#14161D" strokeWidth="2" />
          <circle cx="68" cy="118" r="8" fill="#2563EB" stroke="#14161D" strokeWidth="2" />
          <circle cx="218" cy="48" r="8" fill="#8B5CF6" stroke="#14161D" strokeWidth="2" />
          <circle cx="152" cy="68" r="11" fill="#FFD43B" stroke="#14161D" strokeWidth="2.5" />
          <text x="152" y="72" textAnchor="middle" fontSize="11" fontWeight="900" fill="#14161D">★</text>
          <text x="152" y="132" textAnchor="middle" fontFamily="Space Mono, monospace" fontSize="9" fill="#059669" fontWeight="700">Semua seimbang!</text>
        </svg>
        <h4 className="font-display font-extrabold text-lg text-[#14161D] mt-4">
          Optimasi Keadilan Perjalanan
        </h4>
        <p className="text-sm text-[#353944] mt-1 leading-relaxed">
          Mencari area nyata dengan rute OSRM yang meminimalkan selisih waktu tempuh terbesar antar peserta (minimax + sebaran waktu).
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// 4. INTERACTIVE LEAFLET MAP COMPONENT (WITH OFFLINE SVG FALLBACK)
// ============================================================================

function InteractiveLeafletMap({
  participants,
  activeSpot,
  alternativeSpots,
  centroid,
  showCentroid,
  mapTheme,
  leafletReady,
  leafletFailed,
  pickModeId,
  isSearching,
  celebrateKey,
  onMapPick,
  onParticipantDragEnd,
  onSelectSpot,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const overlayLayerRef = useRef(null);

  // Simpan callback terbaru tanpa perlu merusak instance map
  const onMapPickRef = useRef(onMapPick);
  const onDragEndRef = useRef(onParticipantDragEnd);
  const onSelectSpotRef = useRef(onSelectSpot);
  const pickModeRef = useRef(pickModeId);

  useEffect(() => {
    onMapPickRef.current = onMapPick;
    onDragEndRef.current = onParticipantDragEnd;
    onSelectSpotRef.current = onSelectSpot;
    pickModeRef.current = pickModeId;
  }, [onMapPick, onParticipantDragEnd, onSelectSpot, pickModeId]);

  // Inisialisasi instance Leaflet satu kali
  useEffect(() => {
    if (!leafletReady || !window.L || !containerRef.current || mapRef.current) return;
    try {
      const L = window.L;
      const map = L.map(containerRef.current, {
        center: [-6.23, 106.82],
        zoom: 12,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      const overlay = L.layerGroup().addTo(map);
      overlayLayerRef.current = overlay;
      mapRef.current = map;

      map.on('click', (e) => {
        if (pickModeRef.current && onMapPickRef.current) {
          onMapPickRef.current(pickModeRef.current, e.latlng.lat, e.latlng.lng);
        }
      });

      // Pastikan ukuran peta akurat setelah animasi/transisi layout
      setTimeout(() => {
        try {
          map.invalidateSize();
        } catch {}
      }, 250);
    } catch {
      // Biarkan fallback UI menangani jika Leaflet bermasalah
    }

    return () => {
      try {
        if (mapRef.current) {
          mapRef.current.remove();
          mapRef.current = null;
          tileLayerRef.current = null;
          overlayLayerRef.current = null;
        }
      } catch {}
    };
  }, [leafletReady]);

  // Ganti tema tile peta (Editorial / OSM / Night Reel)
  useEffect(() => {
    if (!mapRef.current || !window.L) return;
    const L = window.L;
    const theme = MAP_THEMES[mapTheme] || MAP_THEMES.editorial;
    try {
      if (tileLayerRef.current) {
        mapRef.current.removeLayer(tileLayerRef.current);
      }
      tileLayerRef.current = L.tileLayer(theme.url, {
        attribution: theme.attribution,
        maxZoom: 19,
      }).addTo(mapRef.current);
    } catch {}
  }, [mapTheme, leafletReady]);

  // Ganti kursor peta ketika sedang mode pilih titik langsung di peta
  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.style.cursor = pickModeId ? 'crosshair' : '';
  }, [pickModeId]);

  // Render ulang marker peserta, garis rute berwarna, marker meeting point & alternatif
  useEffect(() => {
    const map = mapRef.current;
    const overlay = overlayLayerRef.current;
    if (!map || !overlay || !window.L) return;

    const L = window.L;
    overlay.clearLayers();

    const boundsPts = [];
    const theme = MAP_THEMES[mapTheme] || MAP_THEMES.editorial;
    const validParticipants = participants.filter((p) => p.lat != null && p.lng != null);

    // 1) Gambar garis rute berwarna menuju meeting point aktif
    if (activeSpot && validParticipants.length >= 2) {
      validParticipants.forEach((p, idx) => {
        const leg = activeSpot.legs?.find((l) => l.participantId === p.id);
        const latLngs =
          leg?.geometry && leg.geometry.length > 1
            ? leg.geometry
            : buildArcPoints(p, activeSpot, idx % 2 === 0 ? 1 : -1);

        // Outline tipis kontras agar garis selalu terbaca di peta terang maupun gelap
        L.polyline(latLngs, {
          color: theme.isDark ? '#0B0D12' : '#14161D',
          weight: theme.isDark ? 9 : 8,
          opacity: theme.isDark ? 0.65 : 0.16,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(overlay);

        // Garis warna peserta
        L.polyline(latLngs, {
          color: p.color.hex,
          weight: 5,
          opacity: 0.94,
          lineCap: 'round',
          lineJoin: 'round',
          dashArray: leg?.isEstimated ? '8 8' : undefined,
          className: leg?.isEstimated ? 'mp-route-dashed' : 'mp-route-solid',
        }).addTo(overlay);

        // Label kecil estimasi waktu di tengah rute
        if (leg) {
          const midIdx = Math.floor(latLngs.length / 2);
          const midPt = latLngs[midIdx];
          const pillIcon = L.divIcon({
            className: '',
            html: `<div class="mp-route-pill" style="border-color:${p.color.hex};color:#14161D;">
              <span style="display:inline-block;width:7px;height:7px;border-radius:999px;background:${p.color.hex};margin-right:4px;"></span>
              ${formatMin(leg.durationMin)}${leg.isEstimated ? '*' : ''}
            </div>`,
            iconSize: [72, 22],
            iconAnchor: [36, 11],
          });
          L.marker(midPt, { icon: pillIcon, interactive: false }).addTo(overlay);
        }
      });
    }

    // 2) Marker hantu "Titik Tengah Geografis" untuk perbandingan
    if (showCentroid && centroid && activeSpot) {
      L.polyline(
        [
          [centroid.lat, centroid.lng],
          [activeSpot.lat, activeSpot.lng],
        ],
        {
          color: theme.isDark ? '#9CA3AF' : '#4B5563',
          weight: 2,
          dashArray: '5 6',
          opacity: 0.75,
        }
      ).addTo(overlay);

      const ghostIcon = L.divIcon({
        className: '',
        html: `<div class="mp-ghost-pin" title="Titik tengah geografis biasa">
          <div class="mp-ghost-dot">÷</div>
          <span>Tengah biasa</span>
        </div>`,
        iconSize: [110, 26],
        iconAnchor: [13, 13],
      });
      L.marker([centroid.lat, centroid.lng], { icon: ghostIcon })
        .bindPopup(
          `<div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:170px;">
            <strong style="font-family:'Bricolage Grotesque',sans-serif;">Titik Tengah Geografis</strong>
            <div style="font-size:12px;color:#555;margin-top:3px;">Rata-rata koordinat lurus tanpa memperhitungkan ketimpangan rute.</div>
          </div>`
        )
        .addTo(overlay);
      boundsPts.push([centroid.lat, centroid.lng]);
    }

    // 3) Marker lokasi alternatif (bisa diklik langsung di peta!)
    if (alternativeSpots?.length) {
      alternativeSpots.forEach((spot, i) => {
        if (activeSpot && spot.id === activeSpot.id) return;
        const altIcon = L.divIcon({
          className: '',
          html: `<div class="mp-alt-pin">Alt ${i + 1}</div>`,
          iconSize: [52, 24],
          iconAnchor: [26, 12],
        });
        const m = L.marker([spot.lat, spot.lng], { icon: altIcon }).addTo(overlay);
        m.bindTooltip(
          `<span style="font-family:'Plus Jakarta Sans',sans-serif;font-weight:700;">${spot.name}</span>`,
          { direction: 'top', offset: [0, -10] }
        );
        m.on('click', () => {
          if (onSelectSpotRef.current) onSelectSpotRef.current(spot.id);
        });
        boundsPts.push([spot.lat, spot.lng]);
      });
    }

    // 4) Marker Peserta (warna unik, bisa di-drag!)
    validParticipants.forEach((p, idx) => {
      const initial = (p.name || `P${idx + 1}`).trim().charAt(0).toUpperCase();
      const leg = activeSpot?.legs?.find((l) => l.participantId === p.id);
      const pinIcon = L.divIcon({
        className: '',
        html: `<div class="mp-user-pin" style="background:${p.color.hex};">
          <span>${initial}</span>
        </div>`,
        iconSize: [38, 38],
        iconAnchor: [19, 19],
      });

      const marker = L.marker([p.lat, p.lng], {
        icon: pinIcon,
        draggable: true,
        zIndexOffset: 200,
      }).addTo(overlay);

      marker.bindPopup(
        `<div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:170px;">
          <div style="display:flex;align-items:center;gap:6px;font-weight:800;font-family:'Bricolage Grotesque',sans-serif;">
            <span style="width:10px;height:10px;border-radius:999px;background:${p.color.hex};display:inline-block;"></span>
            ${p.name}
          </div>
          <div style="font-size:12px;color:#4B5563;margin-top:4px;">${p.address || 'Lokasi dipilih'}</div>
          ${
            leg
              ? `<div style="margin-top:6px;font-size:11px;font-weight:700;color:#14161D;">${formatKm(leg.distanceKm)} · ${formatMin(leg.durationMin)}${leg.isEstimated ? ' (estimasi)' : ''}</div>`
              : `<div style="margin-top:6px;font-size:11px;color:#6B7280;">Geser pin untuk memindah lokasi</div>`
          }
        </div>`
      );

      marker.on('dragend', (ev) => {
        const { lat, lng } = ev.target.getLatLng();
        if (onDragEndRef.current) onDragEndRef.current(p.id, lat, lng);
      });

      boundsPts.push([p.lat, p.lng]);
    });

    // 5) Marker Meeting Point Utama (animasi berdenyut!)
    if (activeSpot) {
      const mpIcon = L.divIcon({
        className: '',
        html: `<div class="mp-winner-pin ${celebrateKey ? 'mp-pop-in' : ''}">
          <div class="mp-winner-ring"></div>
          <div class="mp-winner-core">★</div>
          <div class="mp-winner-label">${activeSpot.name.length > 22 ? activeSpot.name.slice(0, 20) + '…' : activeSpot.name}</div>
        </div>`,
        iconSize: [52, 52],
        iconAnchor: [26, 26],
      });

      L.marker([activeSpot.lat, activeSpot.lng], {
        icon: mpIcon,
        zIndexOffset: 500,
      })
        .bindPopup(
          `<div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:190px;">
            <span style="display:inline-block;padding:2px 8px;border-radius:999px;background:#FFD43B;font-size:10px;font-weight:800;margin-bottom:4px;">MEETING POINT · ${activeSpot.fairnessScore}% ADIL</span>
            <div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:15px;">${activeSpot.name}</div>
            <div style="font-size:12px;color:#4B5563;margin-top:2px;">${activeSpot.category} · ${activeSpot.area}</div>
          </div>`
        )
        .addTo(overlay);

      boundsPts.push([activeSpot.lat, activeSpot.lng]);
    }

    // Sesuaikan kamera peta agar semua pin dan rute terlihat proporsional
    if (boundsPts.length === 1) {
      map.setView(boundsPts[0], 13, { animate: true });
    } else if (boundsPts.length >= 2) {
      try {
        map.fitBounds(boundsPts, {
          padding: [58, 58],
          maxZoom: 14,
          animate: true,
          duration: 0.7,
        });
      } catch {}
    }
  }, [participants, activeSpot, alternativeSpots, centroid, showCentroid, mapTheme, leafletReady, celebrateKey]);

  // Fallback interaktif SVG jika CDN Leaflet benar-benar tidak dapat diakses
  if (leafletFailed) {
    return (
      <OfflineSvgMapFallback
        participants={participants}
        activeSpot={activeSpot}
        alternativeSpots={alternativeSpots}
        centroid={centroid}
        showCentroid={showCentroid}
        onSelectSpot={onSelectSpot}
      />
    );
  }

  return (
    <div className="relative w-full h-full min-h-[380px] sm:min-h-[470px] rounded-[24px] overflow-hidden bg-[#EFECE4]">
      <div ref={containerRef} className="w-full h-full min-h-[380px] sm:min-h-[470px] z-10" />

      {/* Status memuat Leaflet */}
      {!leafletReady && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#F8F4EA]">
          <div className="w-10 h-10 rounded-full border-4 border-[#14161D]/15 border-t-[#FF4D5A] animate-spin mb-3" />
          <p className="font-display font-bold text-sm text-[#14161D]">Memuat peta interaktif...</p>
        </div>
      )}

      {/* Banner mode klik langsung di peta */}
      {pickModeId && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[450] px-4 py-2 rounded-full bg-[#14161D] text-[#FFD43B] border-2 border-[#FFD43B] shadow-lg flex items-center gap-2 text-xs font-bold whitespace-nowrap">
          <Crosshair className="w-4 h-4 animate-pulse" />
          Klik / ketuk peta untuk menaruh lokasi peserta
        </div>
      )}

      {/* Animasi radar pencarian titik adil */}
      {isSearching && (
        <div className="absolute inset-0 z-[460] bg-[#FAF7F0]/70 backdrop-blur-[2px] flex flex-col items-center justify-center">
          <div className="relative w-24 h-24 flex items-center justify-center mb-3">
            <div className="absolute inset-0 rounded-full border-4 border-[#FF4D5A]/40 animate-ping" />
            <div className="w-14 h-14 rounded-2xl bg-[#FFD43B] border-[2.5px] border-[#14161D] shadow-[4px_4px_0_#14161D] flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-[#14161D] animate-pulse" />
            </div>
          </div>
          <p className="font-display font-extrabold text-lg text-[#14161D]">
            Mencari titik paling adil...
          </p>
          <p className="text-xs font-mono text-[#4F5462] mt-1">
            Menghitung rute & meminimalkan ketimpangan
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Cadangan peta SVG interaktif berbasis proyeksi lat/lng jika Leaflet CDN terblokir.
 */
function OfflineSvgMapFallback({
  participants,
  activeSpot,
  alternativeSpots,
  centroid,
  showCentroid,
  onSelectSpot,
}) {
  const valid = participants.filter((p) => p.lat != null && p.lng != null);
  const allPts = [
    ...valid,
    ...(activeSpot ? [activeSpot] : []),
    ...(alternativeSpots || []),
  ];

  const lats = allPts.length ? allPts.map((p) => p.lat) : [-6.26, -6.2];
  const lngs = allPts.length ? allPts.map((p) => p.lng) : [106.79, 106.86];
  const minLat = Math.min(...lats) - 0.015;
  const maxLat = Math.max(...lats) + 0.015;
  const minLng = Math.min(...lngs) - 0.015;
  const maxLng = Math.max(...lngs) + 0.015;

  const project = (lat, lng) => ({
    x: 40 + ((lng - minLng) / Math.max(maxLng - minLng, 0.001)) * 520,
    y: 420 - ((lat - minLat) / Math.max(maxLat - minLat, 0.001)) * 360,
  });

  return (
    <div className="relative w-full h-full min-h-[380px] rounded-[24px] overflow-hidden bg-[#F5F1E8] border-2 border-[#14161D]">
      <svg viewBox="0 0 600 460" className="w-full h-full block">
        <defs>
          <pattern id="fbGrid" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M36 0H0V36" fill="none" stroke="#E5DEC9" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="600" height="460" fill="#F8F4EA" />
        <rect width="600" height="460" fill="url(#fbGrid)" />

        {activeSpot &&
          valid.map((p) => {
            const a = project(p.lat, p.lng);
            const b = project(activeSpot.lat, activeSpot.lng);
            return (
              <line
                key={p.id}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={p.color.hex}
                strokeWidth="4.5"
                strokeDasharray="8 6"
                strokeLinecap="round"
              />
            );
          })}

        {showCentroid && centroid && (
          <circle
            cx={project(centroid.lat, centroid.lng).x}
            cy={project(centroid.lat, centroid.lng).y}
            r="8"
            fill="#9CA3AF"
            stroke="#14161D"
            strokeWidth="2"
          />
        )}

        {alternativeSpots?.map((spot, i) => {
          if (activeSpot && spot.id === activeSpot.id) return null;
          const pt = project(spot.lat, spot.lng);
          return (
            <g
              key={spot.id}
              transform={`translate(${pt.x}, ${pt.y})`}
              className="cursor-pointer"
              onClick={() => onSelectSpot && onSelectSpot(spot.id)}
            >
              <rect x="-22" y="-11" width="44" height="22" rx="11" fill="#fff" stroke="#14161D" strokeWidth="2" />
              <text textAnchor="middle" y="4" fontSize="10" fontWeight="800" fill="#14161D">
                Alt {i + 1}
              </text>
            </g>
          );
        })}

        {valid.map((p, idx) => {
          const pt = project(p.lat, p.lng);
          return (
            <g key={p.id} transform={`translate(${pt.x}, ${pt.y})`}>
              <circle r="16" fill={p.color.hex} stroke="#14161D" strokeWidth="2.5" />
              <text textAnchor="middle" y="5" fontSize="13" fontWeight="800" fill="#fff">
                {(p.name || `P${idx + 1}`).charAt(0).toUpperCase()}
              </text>
            </g>
          );
        })}

        {activeSpot && (
          <g transform={`translate(${project(activeSpot.lat, activeSpot.lng).x}, ${project(activeSpot.lat, activeSpot.lng).y})`}>
            <circle r="22" fill="#FFD43B" stroke="#14161D" strokeWidth="3" />
            <text textAnchor="middle" y="6" fontSize="18" fontWeight="900" fill="#14161D">
              ★
            </text>
          </g>
        )}
      </svg>
      <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-white/95 border border-[#14161D] text-[11px] font-mono font-bold">
        Mode Peta Vektor Offline (Leaflet CDN tidak tersedia)
      </div>
    </div>
  );
}

// ============================================================================
// 5. KOMPONEN INPUT LOKASI PESERTA DENGAN AUTOCOMPLETE NOMINATIM + FALLBACK
// ============================================================================

function ParticipantRow({
  participant,
  index,
  canRemove,
  isPickActive,
  onUpdate,
  onRemove,
  onStartPickOnMap,
  onUseCurrentLocation,
  isLocating,
}) {
  const [query, setQuery] = useState(participant.address || '');
  const [suggestions, setSuggestions] = useState([]);
  const [openDrop, setOpenDrop] = useState(false);
  const [searching, setSearching] = useState(false);
  const wrapperRef = useRef(null);

  // Sinkronkan input jika alamat berubah dari luar (preset / GPS / drag pin)
  useEffect(() => {
    setQuery(participant.address || '');
  }, [participant.address]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpenDrop(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Debounce pencarian Nominatim
  useEffect(() => {
    if (!openDrop || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    if (query === participant.address && participant.lat != null) {
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      const res = await searchPlacesNominatim(query);
      setSuggestions(res);
      setSearching(false);
    }, 420);
    return () => clearTimeout(timer);
  }, [query, openDrop, participant.address, participant.lat]);

  const handleSelectSuggestion = (item) => {
    setQuery(item.name);
    setOpenDrop(false);
    setSuggestions([]);
    onUpdate(participant.id, {
      address: item.name,
      lat: item.lat,
      lng: item.lng,
    });
  };

  const handleKeyDown = async (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (suggestions.length > 0) {
        handleSelectSuggestion(suggestions[0]);
      } else if (query.trim().length >= 2) {
        setSearching(true);
        const res = await searchPlacesNominatim(query);
        setSearching(false);
        if (res.length > 0) {
          handleSelectSuggestion(res[0]);
        } else {
          setSuggestions([]);
          setOpenDrop(true);
        }
      }
    }
  };

  const hasCoords = participant.lat != null && participant.lng != null;

  return (
    <div
      ref={wrapperRef}
      className="relative rounded-2xl border-2 border-[#14161D] p-3 transition-all duration-200"
      style={{
        backgroundColor: isPickActive ? participant.color.soft : '#FFFFFF',
        boxShadow: isPickActive ? `3px 3px 0 ${participant.color.hex}` : '2px 2px 0 #14161D',
      }}
    >
      <div className="flex items-center gap-2.5 mb-2">
        {/* Badge Warna Identitas Peserta */}
        <div
          className="w-8 h-8 rounded-xl border-2 border-[#14161D] flex items-center justify-center font-display font-extrabold text-sm text-white shrink-0"
          style={{ backgroundColor: participant.color.hex }}
        >
          {(participant.name || `P${index + 1}`).charAt(0).toUpperCase()}
        </div>

        {/* Nama peserta editable */}
        <input
          type="text"
          value={participant.name}
          onChange={(e) => onUpdate(participant.id, { name: e.target.value })}
          placeholder={`Peserta ${index + 1}`}
          aria-label={`Nama peserta ${index + 1}`}
          className="flex-1 min-w-0 font-display font-bold text-sm text-[#14161D] bg-transparent border-b border-transparent focus:border-[#14161D] focus:outline-none py-0.5"
        />

        {/* Status titik terkunci */}
        {hasCoords && (
          <span
            className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border border-[#14161D]/20"
            style={{ backgroundColor: participant.color.soft, color: '#14161D' }}
          >
            <Check className="w-3 h-3" /> Siap
          </span>
        )}

        {/* Hapus peserta */}
        {canRemove && (
          <button
            type="button"
            onClick={() => onRemove(participant.id)}
            title="Hapus peserta"
            aria-label={`Hapus ${participant.name}`}
            className="w-8 h-8 rounded-lg border border-[#14161D]/20 hover:border-[#14161D] hover:bg-[#FFE9EC] text-[#5B606E] hover:text-[#FF4D5A] flex items-center justify-center transition-colors shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Input alamat + tombol aksi cepat */}
      <div className="flex items-center gap-1.5">
        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onFocus={() => setOpenDrop(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpenDrop(true);
              if (e.target.value.trim() === '') {
                onUpdate(participant.id, { address: '', lat: null, lng: null });
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ketik alamat, kafe, atau kawasan..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border-[1.5px] border-[#14161D]/25 focus:border-[#14161D] bg-[#FAF8F4] focus:bg-white text-sm text-[#14161D] placeholder:text-[#8A8F9C] focus:outline-none transition-colors"
          />
          {searching && (
            <div className="w-3.5 h-3.5 border-2 border-[#14161D]/20 border-t-[#14161D] rounded-full animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
          )}
        </div>

        {/* Tombol pilih lokasi di peta */}
        <button
          type="button"
          onClick={() => onStartPickOnMap(participant.id)}
          title="Pilih langsung di peta"
          aria-label="Pilih lokasi di peta"
          className={`w-9 h-9 rounded-xl border-[1.5px] flex items-center justify-center transition-all shrink-0 ${
            isPickActive
              ? 'bg-[#14161D] text-[#FFD43B] border-[#14161D]'
              : 'bg-[#FAF8F4] text-[#14161D] border-[#14161D]/25 hover:border-[#14161D] hover:bg-[#FFD43B]'
          }`}
        >
          <Crosshair className="w-4 h-4" />
        </button>

        {/* Tombol gunakan lokasi saat ini (GPS) */}
        <button
          type="button"
          onClick={() => onUseCurrentLocation(participant.id)}
          disabled={isLocating}
          title="Gunakan lokasi saat ini"
          aria-label="Gunakan lokasi saat ini"
          className="w-9 h-9 rounded-xl border-[1.5px] border-[#14161D]/25 hover:border-[#14161D] bg-[#FAF8F4] hover:bg-[#E8F0FF] text-[#14161D] flex items-center justify-center transition-all shrink-0 disabled:opacity-50"
        >
          {isLocating ? (
            <div className="w-3.5 h-3.5 border-2 border-[#14161D]/20 border-t-[#2563EB] rounded-full animate-spin" />
          ) : (
            <LocateFixed className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Dropdown Autocomplete */}
      {openDrop && suggestions.length > 0 && (
        <ul className="absolute left-2 right-2 top-full mt-1.5 z-50 rounded-2xl border-2 border-[#14161D] bg-white shadow-[4px_4px_0_#14161D] overflow-hidden max-h-56 overflow-y-auto">
          {suggestions.map((item, idx) => (
            <li key={`${item.name}-${idx}`}>
              <button
                type="button"
                onClick={() => handleSelectSuggestion(item)}
                className="w-full text-left px-3 py-2.5 text-sm hover:bg-[#FFF6CC] flex items-start gap-2 border-b last:border-b-0 border-[#14161D]/10 transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#FF4D5A] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="font-semibold text-[#14161D] truncate">{item.name}</div>
                  <div className="text-[10px] font-mono text-[#6B7280] uppercase">
                    {item.source === 'nominatim' ? 'OpenStreetMap · Nominatim' : 'Titik Populer Lokal'}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ============================================================================
// 6. MAIN APP COMPONENT
// ============================================================================

export default function App() {
  // Status pemuatan Leaflet CDN
  const [leafletReady, setLeafletReady] = useState(
    () => typeof window !== 'undefined' && Boolean(window.L)
  );
  const [leafletFailed, setLeafletFailed] = useState(false);

  // Peserta (default 3 peserta dengan contoh siap pakai dari Jakarta agar langsung hidup)
  const [participants, setParticipants] = useState(() =>
    PRESETS[0].members.map((m, idx) => ({
      id: `p-${idx + 1}`,
      name: m.name,
      address: m.address,
      lat: m.lat,
      lng: m.lng,
      color: PARTICIPANT_PALETTE[idx % PARTICIPANT_PALETTE.length],
    }))
  );

  const [travelMode, setTravelMode] = useState('driving');
  const [mapTheme, setMapTheme] = useState('editorial');
  const [showCentroid, setShowCentroid] = useState(true);
  const [pickModeId, setPickModeId] = useState(null);
  const [locatingId, setLocatingId] = useState(null);

  // Status pencarian & hasil
  const [plannerRevealed, setPlannerRevealed] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [resultBundle, setResultBundle] = useState(null); // { winner, alternatives, centroid, naiveMetrics, routingMode, modeKey }
  const [selectedSpotId, setSelectedSpotId] = useState(null);
  const [celebrateKey, setCelebrateKey] = useState(0);

  // Notifikasi & pesan ramah pengguna (TANPA alert/confirm!)
  const [banner, setBanner] = useState(null); // { type: 'error' | 'info' | 'success', text }
  const [toast, setToast] = useState(null);

  const plannerRef = useRef(null);
  const resultRef = useRef(null);
  const idCounterRef = useRef(10);

  // Inject Google Fonts & gaya khusus Neo-Editorial + Leaflet override
  useEffect(() => {
    const fontHref =
      'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap';
    if (!document.querySelector(`link[href="${fontHref}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = fontHref;
      document.head.appendChild(link);
    }

    const styleId = 'meetpoint-custom-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        :root {
          --mp-bg: #FAF7F0;
          --mp-ink: #14161D;
          --mp-yellow: #FFD43B;
          --mp-coral: #FF4D5A;
          --mp-blue: #2563EB;
        }
        html {
          scroll-behavior: smooth;
        }
        body {
          background-color: var(--mp-bg);
          color: var(--mp-ink);
          font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
          overflow-x: clip;
        }
        .font-display {
          font-family: 'Bricolage Grotesque', system-ui, sans-serif;
        }
        .font-mono {
          font-family: 'Space Mono', ui-monospace, monospace;
        }
        .mp-dot-grid {
          background-image: radial-gradient(rgba(20, 22, 29, 0.13) 1px, transparent 1px);
          background-size: 22px 22px;
        }
        .mp-btn-playful {
          transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 140ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .mp-btn-playful:hover:not(:disabled) {
          transform: translate(-2px, -2px);
          box-shadow: 6px 6px 0 #14161D;
        }
        .mp-btn-playful:active:not(:disabled) {
          transform: translate(2px, 2px);
          box-shadow: 1px 1px 0 #14161D;
        }
        @keyframes mpDashFlow {
          from { stroke-dashoffset: 38; }
          to { stroke-dashoffset: 0; }
        }
        .mp-svg-flow {
          animation: mpDashFlow 1.8s linear infinite;
        }
        @keyframes mpSvgPulse {
          0%, 100% { transform: scale(1); opacity: 0.35; }
          50% { transform: scale(1.28); opacity: 0.14; }
        }
        .mp-svg-pulse {
          transform-origin: center;
          animation: mpSvgPulse 2.4s ease-in-out infinite;
        }
        /* Leaflet Custom Restyle agar senada dengan identitas MeetPoint */
        .leaflet-container {
          font-family: 'Plus Jakarta Sans', sans-serif !important;
        }
        .leaflet-control-zoom {
          border: 2px solid #14161D !important;
          border-radius: 14px !important;
          overflow: hidden;
          box-shadow: 3px 3px 0 #14161D !important;
        }
        .leaflet-control-zoom a {
          color: #14161D !important;
          font-weight: 800 !important;
          border-bottom: 1.5px solid #14161D !important;
        }
        .leaflet-control-zoom a:last-child {
          border-bottom: none !important;
        }
        .leaflet-popup-content-wrapper {
          border: 2px solid #14161D !important;
          border-radius: 16px !important;
          box-shadow: 4px 4px 0 #14161D !important;
        }
        .leaflet-popup-tip {
          border: 2px solid #14161D !important;
        }
        .mp-user-pin {
          width: 38px;
          height: 38px;
          border-radius: 999px;
          border: 2.5px solid #14161D;
          box-shadow: 0 3px 0 #14161D;
          color: #FFFFFF;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-weight: 800;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: grab;
          transition: transform 150ms ease;
        }
        .mp-user-pin:hover {
          transform: scale(1.12);
        }
        .mp-route-pill {
          background: #FFFFFF;
          border: 2px solid #14161D;
          border-radius: 999px;
          padding: 2px 7px;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          box-shadow: 2px 2px 0 rgba(20, 22, 29, 0.2);
        }
        .mp-ghost-pin {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          color: #4B5563;
          background: rgba(255,255,255,0.92);
          padding: 2px 8px 2px 2px;
          border-radius: 999px;
          border: 1.5px dashed #6B7280;
        }
        .mp-ghost-dot {
          width: 20px;
          height: 20px;
          border-radius: 999px;
          background: #9CA3AF;
          color: #14161D;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 900;
        }
        .mp-alt-pin {
          background: #FFFFFF;
          color: #14161D;
          border: 2px solid #14161D;
          border-radius: 999px;
          padding: 2px 8px;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          text-align: center;
          box-shadow: 2px 2px 0 #14161D;
          cursor: pointer;
          transition: transform 150ms ease, background 150ms ease;
        }
        .mp-alt-pin:hover {
          transform: scale(1.1);
          background: #FFD43B;
        }
        .mp-winner-pin {
          position: relative;
          width: 52px;
          height: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mp-winner-ring {
          position: absolute;
          inset: -6px;
          border-radius: 999px;
          background: rgba(255, 212, 59, 0.45);
          border: 2px solid #FFD43B;
          animation: mpPulseRing 2s ease-out infinite;
        }
        .mp-winner-core {
          position: relative;
          width: 44px;
          height: 44px;
          border-radius: 999px;
          background: #FFD43B;
          border: 3px solid #14161D;
          box-shadow: 0 4px 0 #14161D;
          color: #14161D;
          font-size: 20px;
          font-weight: 900;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mp-winner-label {
          position: absolute;
          bottom: calc(100% + 4px);
          left: 50%;
          transform: translateX(-50%);
          background: #14161D;
          color: #FFD43B;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-weight: 800;
          font-size: 11px;
          padding: 3px 10px;
          border-radius: 999px;
          white-space: nowrap;
          box-shadow: 0 3px 8px rgba(0,0,0,0.2);
        }
        @keyframes mpPulseRing {
          0% { transform: scale(0.82); opacity: 0.9; }
          100% { transform: scale(1.7); opacity: 0; }
        }
        @keyframes mpPopIn {
          0% { transform: scale(0.2); opacity: 0; }
          65% { transform: scale(1.18); opacity: 1; }
          100% { transform: scale(1); }
        }
        .mp-pop-in {
          animation: mpPopIn 550ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes mpFadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .mp-fade-up {
          animation: mpFadeUp 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  // Muat Leaflet CSS & JS secara dinamis dengan mirror cadangan
  useEffect(() => {
    if (window.L) {
      setLeafletReady(true);
      return;
    }

    const cssSources = [
      'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
      'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css',
    ];
    const jsSources = [
      'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
      'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js',
    ];

    if (!document.querySelector('link[data-leaflet-css]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = cssSources[0];
      link.dataset.leafletCss = '1';
      link.onerror = () => {
        link.href = cssSources[1];
      };
      document.head.appendChild(link);
    }

    const loadScript = (idx) => {
      if (idx >= jsSources.length) {
        setLeafletFailed(true);
        return;
      }
      const existing = document.querySelector(`script[src="${jsSources[idx]}"]`);
      if (existing) {
        if (window.L) {
          setLeafletReady(true);
        } else {
          existing.addEventListener('load', () => setLeafletReady(true));
          existing.addEventListener('error', () => loadScript(idx + 1));
        }
        return;
      }
      const script = document.createElement('script');
      script.src = jsSources[idx];
      script.async = true;
      script.onload = () => {
        if (window.L) setLeafletReady(true);
        else loadScript(idx + 1);
      };
      script.onerror = () => loadScript(idx + 1);
      document.body.appendChild(script);
    };

    loadScript(0);
  }, []);

  const showToast = useCallback((text) => {
    setToast(text);
    setTimeout(() => {
      setToast((curr) => (curr === text ? null : curr));
    }, 3000);
  }, []);

  // Scroll ke pengalaman interaktif saat CTA "Find our spot" diklik
  const openPlanner = useCallback(() => {
    setPlannerRevealed(true);
    setTimeout(() => {
      plannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, []);

  // Aksi CRUD peserta (min 2, max 10)
  const handleAddParticipant = () => {
    if (participants.length >= 10) {
      setBanner({ type: 'info', text: 'Maksimal 10 peserta dalam satu pencarian agar peta tetap rapi & adil.' });
      return;
    }
    const usedIds = new Set(participants.map((p) => p.color.id));
    const freeColor =
      PARTICIPANT_PALETTE.find((c) => !usedIds.has(c.id)) ||
      PARTICIPANT_PALETTE[participants.length % PARTICIPANT_PALETTE.length];
    const nextIdx = participants.length;
    const newId = `p-${idCounterRef.current++}`;
    setParticipants((prev) => [
      ...prev,
      {
        id: newId,
        name: DEFAULT_NAMES[nextIdx % DEFAULT_NAMES.length],
        address: '',
        lat: null,
        lng: null,
        color: freeColor,
      },
    ]);
    setBanner(null);
  };

  const handleRemoveParticipant = (id) => {
    if (participants.length <= 2) return;
    setParticipants((prev) => prev.filter((p) => p.id !== id));
    if (pickModeId === id) setPickModeId(null);
    setResultBundle(null);
  };

  const handleUpdateParticipant = useCallback((id, patch) => {
    setParticipants((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    if ('lat' in patch || 'lng' in patch) {
      setBanner(null);
    }
  }, []);

  const handleLoadPreset = (preset) => {
    setParticipants(
      preset.members.map((m, idx) => ({
        id: `preset-${preset.id}-${idx}-${idCounterRef.current++}`,
        name: m.name,
        address: m.address,
        lat: m.lat,
        lng: m.lng,
        color: PARTICIPANT_PALETTE[idx % PARTICIPANT_PALETTE.length],
      }))
    );
    setResultBundle(null);
    setSelectedSpotId(null);
    setPickModeId(null);
    setBanner({ type: 'success', text: `Grup "${preset.label}" dimuat. Siap mencari titik paling adil!` });
  };

  const handleMapPick = useCallback(async (id, lat, lng) => {
    setPickModeId(null);
    handleUpdateParticipant(id, {
      lat,
      lng,
      address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    });
    const addr = await reverseGeocode(lat, lng);
    handleUpdateParticipant(id, { address: addr });
    showToast(`Pin ditempatkan di ${addr}`);
  }, [handleUpdateParticipant, showToast]);

  const handleParticipantDragEnd = useCallback(async (id, lat, lng) => {
    handleUpdateParticipant(id, { lat, lng });
    const addr = await reverseGeocode(lat, lng);
    handleUpdateParticipant(id, { address: addr });
    // Hapus hasil lama karena titik berubah
    setResultBundle(null);
    showToast(`Lokasi dipindah ke ${addr}`);
  }, [handleUpdateParticipant, showToast]);

  const handleUseCurrentLocation = (id) => {
    if (!navigator.geolocation) {
      setBanner({
        type: 'error',
        text: 'Peramban ini tidak mendukung geolokasi GPS. Coba ketik alamat atau klik langsung di peta.',
      });
      return;
    }
    setLocatingId(id);
    setBanner(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        handleUpdateParticipant(id, { lat, lng, address: 'Lokasi saya saat ini' });
        const addr = await reverseGeocode(lat, lng);
        handleUpdateParticipant(id, { address: addr || 'Lokasi saya saat ini' });
        setLocatingId(null);
        showToast('Lokasi saat ini berhasil dipakai!');
      },
      () => {
        setLocatingId(null);
        setBanner({
          type: 'error',
          text: 'Izin lokasi tidak tersedia. Kamu tetap bisa mengetik nama tempat atau menandai titik langsung di peta.',
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // ========================================================================
  // ALGORITMA UTAMA: MENCARI MEETING POINT PALING ADIL (OSRM + FALLBACK)
  // ========================================================================
  const handleFindMeetingPoint = async () => {
    const valid = participants.filter((p) => p.lat != null && p.lng != null);
    if (valid.length < 2) {
      setBanner({
        type: 'error',
        text: 'Minimal 2 peserta harus memiliki titik lokasi (pilih dari saran, GPS, atau klik ikon bidik di peta).',
      });
      return;
    }

    setIsSearching(true);
    setPickModeId(null);
    setBanner(null);

    try {
      // 1. Hitung titik tengah geografis (untuk pembanding) dan titik adil minimax
      const centroid = computeNaiveCentroid(valid);
      const fairCenter = findOptimalFairnessCenter(valid);

      // 2. Temukan kandidat tempat nongkrong nyata di sekitar zona adil
      const candidates = await discoverCandidateVenues(fairCenter, valid);
      const mode = TRAVEL_MODES[travelMode] || TRAVEL_MODES.driving;

      // 3. Evaluasi cepat matriks perjalanan via OSRM Table API (jika tersedia)
      let routingMode = 'haversine';
      let evaluated = [];

      const topCandidates = candidates.slice(0, 8);
      try {
        const allCoords = [
          ...valid.map((p) => `${p.lng},${p.lat}`),
          ...topCandidates.map((c) => `${c.lng},${c.lat}`),
        ].join(';');
        const srcIdx = valid.map((_, i) => i).join(';');
        const dstIdx = topCandidates.map((_, i) => i + valid.length).join(';');
        const tableUrl = `https://router.project-osrm.org/table/v1/${mode.osrmProfile}/${allCoords}?sources=${srcIdx}&destinations=${dstIdx}&annotations=duration,distance`;

        const tableData = await fetchWithTimeout(tableUrl, {}, 4800);
        if (
          tableData?.durations?.length === valid.length &&
          tableData?.distances?.length === valid.length
        ) {
          routingMode = 'osrm';
          evaluated = topCandidates.map((cand, cIdx) => {
            const legs = valid.map((p, pIdx) => {
              const durSec = tableData.durations[pIdx][cIdx];
              const distM = tableData.distances[pIdx][cIdx];
              if (durSec == null || distM == null) {
                return { participantId: p.id, ...estimateStraightLeg(p, cand, travelMode) };
              }
              return {
                participantId: p.id,
                distanceKm: Math.max(0.05, distM / 1000),
                durationMin: Math.max(1, Math.round(durSec / 60)),
                isEstimated: false,
                geometry: null,
              };
            });
            const times = legs.map((l) => l.durationMin);
            return {
              ...cand,
              legs,
              minMin: Math.min(...times),
              maxMin: Math.max(...times),
              avgMin: times.reduce((a, b) => a + b, 0) / times.length,
              spreadMin: Math.max(...times) - Math.min(...times),
              cost: computeFairnessCost(times),
              fairnessScore: computeFairnessScore(times),
            };
          });
        }
      } catch {
        routingMode = 'haversine';
      }

      // Fallback Haversine jika OSRM Table gagal / timeout
      if (evaluated.length === 0) {
        routingMode = 'haversine';
        evaluated = topCandidates.map((cand) => {
          const legs = valid.map((p) => ({
            participantId: p.id,
            ...estimateStraightLeg(p, cand, travelMode),
          }));
          const times = legs.map((l) => l.durationMin);
          return {
            ...cand,
            legs,
            minMin: Math.min(...times),
            maxMin: Math.max(...times),
            avgMin: times.reduce((a, b) => a + b, 0) / times.length,
            spreadMin: Math.max(...times) - Math.min(...times),
            cost: computeFairnessCost(times),
            fairnessScore: computeFairnessScore(times),
          };
        });
      }

      // Urutkan berdasarkan ketidakseimbangan paling kecil (cost terendah)
      evaluated.sort((a, b) => a.cost - b.cost);
      const topFour = evaluated.slice(0, 4);

      // 4. Ambil polyline rute jalan lengkap dari OSRM untuk pemenang utama
      const winner = topFour[0];
      if (routingMode === 'osrm') {
        const detailedLegs = await fetchOsrmRoutesForSpot(valid, winner, travelMode);
        const anyReal = detailedLegs.some((l) => !l.isEstimated);
        if (anyReal) {
          winner.legs = detailedLegs;
          const times = detailedLegs.map((l) => l.durationMin);
          winner.minMin = Math.min(...times);
          winner.maxMin = Math.max(...times);
          winner.avgMin = times.reduce((a, b) => a + b, 0) / times.length;
          winner.spreadMin = winner.maxMin - winner.minMin;
          winner.fairnessScore = computeFairnessScore(times);
        }
      }

      // Hitung estimasi titik tengah geografis sebagai pembanding edukatif
      const naiveLegs = valid.map((p) => estimateStraightLeg(p, centroid, travelMode));
      const naiveTimes = naiveLegs.map((l) => l.durationMin);
      const naiveSpread = Math.max(...naiveTimes) - Math.min(...naiveTimes);

      const bundle = {
        winner,
        alternatives: topFour.slice(1, 4), // Maksimal 3 alternatif lokasi
        centroid,
        naiveSpreadMin: naiveSpread,
        routingMode,
        modeKey: travelMode,
        participantSnapshot: valid,
      };

      setResultBundle(bundle);
      setSelectedSpotId(winner.id);
      setCelebrateKey((k) => k + 1);

      if (routingMode === 'haversine') {
        setBanner({
          type: 'info',
          text: 'Layanan rute OSRM sedang sibuk/tidak terjangkau. Jarak & waktu dihitung memakai estimasi garis lurus Haversine (dengan faktor kelokan jalan kota) sebagai cadangan.',
        });
      }

      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } catch {
      setBanner({
        type: 'error',
        text: 'Terjadi kendala saat menghitung titik temu. Silakan periksa koneksi atau coba kembali.',
      });
    } finally {
      setIsSearching(false);
    }
  };

  // Saat pengguna memilih lokasi alternatif, ambil detail rute OSRM jika belum dimuat
  const handleSelectSpot = useCallback(
    async (spotId) => {
      if (!resultBundle) return;
      setSelectedSpotId(spotId);
      setCelebrateKey((k) => k + 1);

      const allSpots = [resultBundle.winner, ...resultBundle.alternatives];
      const target = allSpots.find((s) => s.id === spotId);
      if (!target) return;

      const needsGeometry = target.legs?.some((l) => !l.geometry);
      if (needsGeometry && resultBundle.routingMode === 'osrm') {
        const detailedLegs = await fetchOsrmRoutesForSpot(
          resultBundle.participantSnapshot,
          target,
          resultBundle.modeKey
        );
        if (detailedLegs.some((l) => l.geometry)) {
          setResultBundle((prev) => {
            if (!prev) return prev;
            const updateSpot = (s) => {
              if (s.id !== spotId) return s;
              const times = detailedLegs.map((l) => l.durationMin);
              return {
                ...s,
                legs: detailedLegs,
                minMin: Math.min(...times),
                maxMin: Math.max(...times),
                avgMin: times.reduce((a, b) => a + b, 0) / times.length,
                spreadMin: Math.max(...times) - Math.min(...times),
                fairnessScore: computeFairnessScore(times),
              };
            };
            return {
              ...prev,
              winner: updateSpot(prev.winner),
              alternatives: prev.alternatives.map(updateSpot),
            };
          });
        }
      }
    },
    [resultBundle]
  );

  // Lokasi yang sedang aktif ditampilkan di peta & kartu hasil
  const activeSpot = useMemo(() => {
    if (!resultBundle) return null;
    if (selectedSpotId === resultBundle.winner.id) return resultBundle.winner;
    return (
      resultBundle.alternatives.find((a) => a.id === selectedSpotId) ||
      resultBundle.winner
    );
  }, [resultBundle, selectedSpotId]);

  const validCount = useMemo(
    () => participants.filter((p) => p.lat != null && p.lng != null).length,
    [participants]
  );

  // Salin ringkasan meeting point siap kirim ke grup WhatsApp
  const handleCopyShare = async () => {
    if (!activeSpot || !resultBundle) return;
    const modeLabel = TRAVEL_MODES[resultBundle.modeKey]?.label || 'Kendaraan';
    const lines = [
      `📍 *MeetPoint — Titik Temu Paling Adil!*`,
      `Rekomendasi: *${activeSpot.name}* (${activeSpot.category})`,
      `Skor Keadilan: ${activeSpot.fairnessScore}/100 · Selisih maks ${activeSpot.spreadMin} menit`,
      `Moda: ${modeLabel}${resultBundle.routingMode === 'haversine' ? ' (estimasi garis lurus)' : ' (rute jalan OSRM)'}`,
      ``,
      `Estimasi peserta:`,
      ...resultBundle.participantSnapshot.map((p) => {
        const leg = activeSpot.legs.find((l) => l.participantId === p.id);
        return `• ${p.name}: ${formatMin(leg?.durationMin)} (${formatKm(leg?.distanceKm)})`;
      }),
      ``,
      `Peta: https://www.openstreetmap.org/?mlat=${activeSpot.lat}&mlon=${activeSpot.lng}#map=16/${activeSpot.lat}/${activeSpot.lng}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Ringkasan disalin! Tinggal tempel ke grup WhatsApp.');
    } catch {
      showToast('Teks gagal disalin otomatis. Buka tautan peta untuk berbagi.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#14161D] selection:bg-[#FFD43B] selection:text-[#14161D] overflow-x-clip">
      {/* ================================================================== */}
      {/* 1. NAVIGASI MINIMALIS                                              */}
      {/* ================================================================== */}
      <header className="sticky top-0 z-[600] bg-[#FAF7F0]/90 backdrop-blur-md border-b border-[#14161D]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-4">
          <a href="#top" className="focus:outline-none">
            <MeetPointLogo />
          </a>

          <nav className="hidden md:flex items-center gap-7 font-semibold text-sm text-[#353944]">
            <a href="#planner" onClick={() => setPlannerRevealed(true)} className="hover:text-[#14161D] transition-colors">
              Peta Interaktif
            </a>
            <a href="#how-it-works" className="hover:text-[#14161D] transition-colors">
              Cara Kerja
            </a>
            <a href="#why-fair" className="hover:text-[#14161D] transition-colors">
              Kenapa Adil
            </a>
          </nav>

          <button
            type="button"
            onClick={openPlanner}
            className="mp-btn-playful px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#14161D] text-[#FFD43B] border-2 border-[#14161D] font-display font-extrabold text-sm shadow-[3px_3px_0_#FF4D5A] flex items-center gap-1.5"
          >
            <span>Find our spot</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ================================================================== */}
      {/* 2. HERO SECTION (EDITORIAL ASIMETRIS ALA CITYSOLVED)               */}
      {/* ================================================================== */}
      <section id="top" className="relative mp-dot-grid border-b-2 border-[#14161D] overflow-hidden">
        {/* Bentuk geometris playful di sudut latar */}
        <div className="pointer-events-none absolute -top-20 -right-24 w-72 h-72 rounded-full bg-[#FFD43B]/35 blur-2xl" />
        <div className="pointer-events-none absolute bottom-0 -left-20 w-64 h-64 rounded-full bg-[#FF4D5A]/15 blur-2xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Kolom Kiri: Typography Super Besar */}
            <div className="lg:col-span-6 relative z-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border-2 border-[#14161D] shadow-[3px_3px_0_#14161D] mb-6">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse" />
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#14161D]">
                  First up · Where should we meet?
                </span>
              </div>

              <h1
                className="font-display font-extrabold tracking-[-0.04em] leading-[0.92] text-[#14161D]"
                style={{ fontSize: 'clamp(3.25rem, 8.2vw, 6.4rem)' }}
              >
                MEET IN
                <br />
                THE{' '}
                <span className="relative inline-block">
                  <span className="relative z-10">MIDDLE</span>
                  <span className="absolute -bottom-1 sm:-bottom-2 left-0 right-0 h-4 sm:h-6 bg-[#FFD43B] -rotate-1 rounded-sm -z-0" />
                </span>
                <span className="text-[#FF4D5A]">.</span>
              </h1>

              <p className="font-display font-bold text-xl sm:text-2xl md:text-[28px] tracking-tight text-[#14161D] mt-5 sm:mt-6">
                Find a spot that’s fair for everyone.
              </p>

              <p className="text-base sm:text-lg text-[#454A57] max-w-xl mt-3.5 leading-relaxed">
                Temukan tempat bertemu yang paling adil, tanpa membuat satu orang menempuh perjalanan lebih jauh dari yang lain.
              </p>

              {/* Tombol CTA Besar & Aksi Sekunder */}
              <div className="flex flex-wrap items-center gap-4 mt-8 sm:mt-9">
                <button
                  type="button"
                  onClick={openPlanner}
                  className="mp-btn-playful px-7 sm:px-9 py-4 rounded-full bg-[#FF4D5A] text-white border-[2.5px] border-[#14161D] font-display font-extrabold text-lg sm:text-xl shadow-[5px_5px_0_#14161D] inline-flex items-center gap-2.5"
                >
                  <MapPin className="w-5 h-5 fill-[#FFD43B] text-[#14161D]" />
                  <span>Find our spot</span>
                </button>

                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-1.5 px-4 py-3 font-display font-bold text-sm sm:text-base text-[#14161D] hover:text-[#2563EB] transition-colors"
                >
                  <span>See how it works</span>
                  <ArrowDown className="w-4 h-4" />
                </a>
              </div>

              {/* Strip titik warna mini peserta sebagai bahasa visual */}
              <div className="flex items-center gap-3 mt-9 pt-6 border-t border-[#14161D]/15 max-w-md">
                <div className="flex -space-x-2">
                  {PARTICIPANT_PALETTE.slice(0, 5).map((c) => (
                    <span
                      key={c.id}
                      className="w-7 h-7 rounded-full border-2 border-[#14161D]"
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
                <p className="text-xs sm:text-sm font-medium text-[#4F5462]">
                  Dukung <strong className="text-[#14161D]">2 sampai 10 peserta</strong> · Peta interaktif OpenStreetMap & rute OSRM gratis.
                </p>
              </div>
            </div>

            {/* Kolom Kanan: Ilustrasi Peta Editorial Asimetris */}
            <div className="lg:col-span-6 lg:pl-4">
              <HeroMapIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 3. INTERACTIVE PLANNER & LIVE MAP EXPERIENCE                       */}
      {/* ================================================================== */}
      <section id="planner" ref={plannerRef} className="py-14 sm:py-20 px-4 sm:px-8 max-w-7xl mx-auto">
        {/* Header seksi */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F0FF] border-[1.5px] border-[#14161D] font-mono text-[11px] font-bold uppercase tracking-wider text-[#2563EB] mb-3">
              <Route className="w-3.5 h-3.5" /> Interactive Map Studio
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-[1.02] text-[#14161D]">
              Masukkan titik awal kalian<span className="text-[#FF4D5A]">.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#4F5462] mt-2 max-w-xl">
              Ketik nama tempat, pakai lokasi saat ini, atau klik tombol bidik lalu ketuk peta langsung. Pin di peta juga bisa digeser!
            </p>
          </div>

          {/* Preset cepat 1 klik */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mr-1">
              Coba contoh:
            </span>
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset)}
                className="px-3 py-1.5 rounded-full bg-white hover:bg-[#FFD43B] border-[1.5px] border-[#14161D] text-xs font-bold text-[#14161D] shadow-[2px_2px_0_#14161D] transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Banner notifikasi / keterbatasan API ramah pengguna */}
        {banner && (
          <div
            className={`mb-6 rounded-2xl border-2 border-[#14161D] px-4 py-3 flex items-start justify-between gap-3 text-sm font-medium ${
              banner.type === 'error'
                ? 'bg-[#FFE9EC] text-[#7A1020]'
                : banner.type === 'success'
                ? 'bg-[#E3F8F0] text-[#0D4F38]'
                : 'bg-[#FFF6CC] text-[#4E3C00]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{banner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="p-1 rounded-lg hover:bg-black/5"
              aria-label="Tutup pesan"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Layout Editorial Terbuka (bukan sidebar dashboard!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolom Peserta & Kontrol */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Bar jumlah peserta + moda perjalanan */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
              <div className="inline-flex items-center gap-2 font-display font-extrabold text-base text-[#14161D]">
                <Users className="w-4 h-4 text-[#2563EB]" />
                <span>Peserta</span>
                <span className="px-2 py-0.5 rounded-full bg-[#14161D] text-[#FFD43B] font-mono text-xs">
                  {participants.length}/10
                </span>
              </div>

              <div className="inline-flex items-center rounded-full border-[1.5px] border-[#14161D] bg-white p-0.5">
                {Object.values(TRAVEL_MODES).map((m) => {
                  const Icon = m.icon;
                  const active = travelMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setTravelMode(m.id)}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 transition-colors ${
                        active ? 'bg-[#14161D] text-white' : 'text-[#4F5462] hover:text-[#14161D]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Daftar Peserta */}
            <div className="flex flex-col gap-3 max-h-[540px] overflow-y-auto pr-1">
              {participants.map((p, idx) => (
                <ParticipantRow
                  key={p.id}
                  participant={p}
                  index={idx}
                  canRemove={participants.length > 2}
                  isPickActive={pickModeId === p.id}
                  isLocating={locatingId === p.id}
                  onUpdate={handleUpdateParticipant}
                  onRemove={handleRemoveParticipant}
                  onStartPickOnMap={(id) =>
                    setPickModeId((curr) => (curr === id ? null : id))
                  }
                  onUseCurrentLocation={handleUseCurrentLocation}
                />
              ))}
            </div>

            {/* Tombol Tambah Peserta */}
            <button
              type="button"
              onClick={handleAddParticipant}
              disabled={participants.length >= 10}
              className="w-full py-2.5 rounded-2xl border-2 border-dashed border-[#14161D]/40 hover:border-[#14161D] hover:bg-white text-sm font-display font-bold text-[#14161D] flex items-center justify-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              <span>
                {participants.length >= 10 ? 'Maksimal 10 peserta tercapai' : 'Tambah peserta'}
              </span>
            </button>

            {/* Tombol Eksekusi Pencarian Utama */}
            <button
              type="button"
              onClick={handleFindMeetingPoint}
              disabled={isSearching || validCount < 2}
              className="mp-btn-playful w-full py-4 rounded-2xl bg-[#FFD43B] border-[2.5px] border-[#14161D] shadow-[5px_5px_0_#14161D] font-display font-extrabold text-lg text-[#14161D] flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSearching ? (
                <>
                  <div className="w-5 h-5 border-[3px] border-[#14161D]/25 border-t-[#14161D] rounded-full animate-spin" />
                  <span>Menghitung titik adil...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 fill-[#FF4D5A] text-[#14161D]" />
                  <span>Cari Meeting Point Paling Adil</span>
                </>
              )}
            </button>

            {plannerRevealed && validCount < 2 && (
              <p className="text-center text-xs font-mono text-[#6B7280]">
                Pilih lokasi minimal untuk 2 peserta ({validCount}/2 siap)
              </p>
            )}
          </div>

          {/* Kolom Kanan: Peta Utama Terintegrasi */}
          <div className="lg:col-span-7">
            <div className="rounded-[28px] border-[2.5px] border-[#14161D] bg-white p-2.5 shadow-[8px_8px_0_#14161D]">
              {/* Toolbar editorial minimalis di atas peta */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2.5 pt-1">
                <div className="inline-flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#14161D]" />
                  <div className="inline-flex rounded-full border border-[#14161D]/25 bg-[#FAF8F4] p-0.5">
                    {Object.values(MAP_THEMES).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setMapTheme(t.id)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                          mapTheme === t.id
                            ? 'bg-[#14161D] text-[#FFD43B]'
                            : 'text-[#5B606E] hover:text-[#14161D]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {activeSpot && (
                  <button
                    type="button"
                    onClick={() => setShowCentroid((v) => !v)}
                    className={`px-2.5 py-1 rounded-full border text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                      showCentroid
                        ? 'bg-[#F3F4F6] border-[#14161D] text-[#14161D]'
                        : 'bg-white border-[#14161D]/25 text-[#6B7280]'
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>{showCentroid ? 'Sembunyikan' : 'Tampilkan'} titik tengah biasa</span>
                  </button>
                )}
              </div>

              <div className="h-[420px] sm:h-[520px] lg:h-[570px] w-full">
                <InteractiveLeafletMap
                  participants={participants}
                  activeSpot={activeSpot}
                  alternativeSpots={resultBundle?.alternatives || []}
                  centroid={resultBundle?.centroid || null}
                  showCentroid={showCentroid}
                  mapTheme={mapTheme}
                  leafletReady={leafletReady}
                  leafletFailed={leafletFailed}
                  pickModeId={pickModeId}
                  isSearching={isSearching}
                  celebrateKey={celebrateKey}
                  onMapPick={handleMapPick}
                  onParticipantDragEnd={handleParticipantDragEnd}
                  onSelectSpot={handleSelectSpot}
                />
              </div>

              {/* Legend ringkas di bawah peta */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-2.5 pb-1 text-[11px] font-mono text-[#5B606E]">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFD43B] border border-[#14161D]" /> Meeting Point
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF4D5A] border border-[#14161D]" /> Peserta (bisa digeser)
                  </span>
                </div>
                <span>© OpenStreetMap</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 4. RESULT EXPERIENCE ("YOU'VE GOT A MEETING POINT!")               */}
      {/* ================================================================== */}
      {resultBundle && activeSpot && (
        <section
          ref={resultRef}
          className="mp-fade-up border-y-2 border-[#14161D] bg-[#FFFDF7] mp-dot-grid py-14 sm:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8">
            {/* Headline Kemenangan Editorial */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#10B981] text-white border-2 border-[#14161D] shadow-[3px_3px_0_#14161D] mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
                    {activeSpot.id === resultBundle.winner.id
                      ? 'Top Fair Match'
                      : 'Alternative Match'}
                  </span>
                </div>
                <h2
                  className="font-display font-extrabold tracking-[-0.035em] leading-[0.95] text-[#14161D]"
                  style={{ fontSize: 'clamp(2.4rem, 6.2vw, 4.6rem)' }}
                >
                  YOU’VE GOT A
                  <br />
                  <span className="inline-block relative">
                    <span className="relative z-10">MEETING POINT!</span>
                    <span className="absolute bottom-1 left-0 right-0 h-3 sm:h-5 bg-[#FFD43B] -z-0" />
                  </span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="mp-btn-playful px-5 py-3 rounded-full bg-[#2563EB] text-white border-2 border-[#14161D] shadow-[4px_4px_0_#14161D] font-display font-bold text-sm inline-flex items-center gap-2"
                >
                  <Copy className="w-4 h-4" />
                  <span>Salin untuk Grup</span>
                </button>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${activeSpot.lat}&mlon=${activeSpot.lng}#map=16/${activeSpot.lat}/${activeSpot.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mp-btn-playful px-5 py-3 rounded-full bg-white text-[#14161D] border-2 border-[#14161D] shadow-[4px_4px_0_#14161D] font-display font-bold text-sm inline-flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Buka di OSM</span>
                </a>
              </div>
            </div>

            {/* Kartu Spot Pemenang Utama */}
            <div className="rounded-[28px] border-[2.5px] border-[#14161D] bg-[#FFD43B] p-5 sm:p-7 shadow-[8px_8px_0_#14161D] mb-8">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14161D] text-[#FFD43B] font-mono text-[11px] font-bold uppercase mb-3">
                    <VenueIcon kind={activeSpot.kind} className="w-3.5 h-3.5" />
                    <span>{activeSpot.category}</span>
                    <span>·</span>
                    <span>
                      {resultBundle.routingMode === 'osrm'
                        ? 'Rute Jalan OSRM'
                        : 'Estimasi Garis Lurus'}
                    </span>
                  </div>
                  <h3 className="font-display font-extrabold text-3xl sm:text-4xl text-[#14161D] leading-tight">
                    {activeSpot.name}
                  </h3>
                  <p className="text-sm sm:text-base font-semibold text-[#14161D]/80 mt-1.5 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 shrink-0" />
                    {activeSpot.area}
                  </p>
                </div>

                <div className="md:col-span-4 flex flex-wrap md:justify-end gap-3">
                  <div className="px-5 py-3 rounded-2xl bg-white border-2 border-[#14161D] shadow-[3px_3px_0_#14161D] text-center min-w-[115px]">
                    <div className="font-mono text-[10px] font-bold uppercase text-[#6B7280]">
                      Fairness
                    </div>
                    <div className="font-display font-extrabold text-3xl text-[#10B981] leading-none mt-1">
                      {activeSpot.fairnessScore}
                      <span className="text-sm text-[#14161D]">/100</span>
                    </div>
                  </div>
                  <div className="px-5 py-3 rounded-2xl bg-[#14161D] text-white border-2 border-[#14161D] text-center min-w-[115px]">
                    <div className="font-mono text-[10px] font-bold uppercase text-[#FFD43B]">
                      Selisih Maks
                    </div>
                    <div className="font-display font-extrabold text-3xl leading-none mt-1">
                      {activeSpot.spreadMin}
                      <span className="text-sm font-semibold ml-0.5">mnt</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Perbandingan singkat vs Titik Tengah Geografis */}
              {resultBundle.naiveSpreadMin > activeSpot.spreadMin && (
                <div className="mt-5 pt-4 border-t-2 border-[#14161D]/15 flex flex-wrap items-center gap-2 text-sm font-bold text-[#14161D]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#10B981] text-white text-xs font-mono">
                    +{resultBundle.naiveSpreadMin - activeSpot.spreadMin} mnt lebih adil
                  </span>
                  <span>
                    dibanding titik tengah geografis biasa (selisih {resultBundle.naiveSpreadMin} mnt).
                  </span>
                </div>
              )}
            </div>

            {/* Grid Editorial: Beban Perjalanan Peserta + Perbandingan Visual */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
              {/* Daftar Perjalanan Setiap Peserta (Bukan tabel administratif!) */}
              <div className="lg:col-span-6 rounded-[24px] border-2 border-[#14161D] bg-white p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-display font-extrabold text-xl text-[#14161D]">
                    Estimasi tiap peserta
                  </h4>
                  <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FAF7F0] border border-[#14161D]/20 text-[#4F5462]">
                    {TRAVEL_MODES[resultBundle.modeKey]?.label}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {resultBundle.participantSnapshot.map((p) => {
                    const leg = activeSpot.legs.find((l) => l.participantId === p.id);
                    const isClosest = leg?.durationMin === activeSpot.minMin && activeSpot.spreadMin > 0;
                    const isFarthest = leg?.durationMin === activeSpot.maxMin && activeSpot.spreadMin > 0;

                    return (
                      <div
                        key={p.id}
                        className="rounded-2xl border-[1.5px] border-[#14161D] p-3.5 flex items-center justify-between gap-3"
                        style={{ backgroundColor: p.color.soft }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-xl border-2 border-[#14161D] text-white font-display font-extrabold text-base flex items-center justify-center shrink-0"
                            style={{ backgroundColor: p.color.hex }}
                          >
                            {p.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-display font-extrabold text-base text-[#14161D]">
                                {p.name}
                              </span>
                              {isClosest && (
                                <span className="px-2 py-0.5 rounded-full bg-white border border-[#14161D]/30 font-mono text-[9px] font-bold uppercase text-[#059669]">
                                  Terdekat
                                </span>
                              )}
                              {isFarthest && (
                                <span className="px-2 py-0.5 rounded-full bg-white border border-[#14161D]/30 font-mono text-[9px] font-bold uppercase text-[#D97706]">
                                  Terjauh
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#4F5462] truncate max-w-[210px] sm:max-w-[260px]">
                              {p.address}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-display font-extrabold text-lg text-[#14161D] leading-none">
                            {formatMin(leg?.durationMin)}
                          </div>
                          <div className="font-mono text-[11px] font-bold text-[#4F5462] mt-1">
                            {formatKm(leg?.distanceKm)}
                            {leg?.isEstimated ? '*' : ''}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {resultBundle.routingMode === 'haversine' && (
                  <p className="mt-4 text-[11px] font-mono text-[#6B7280] leading-relaxed">
                    * Data rute jalan OSRM tidak tersedia saat ini. Jarak & waktu merupakan estimasi garis lurus Haversine dikali faktor kelokan jalan kota.
                  </p>
                )}
              </div>

              {/* Perbandingan Visual Beban Perjalanan */}
              <div className="lg:col-span-6 rounded-[24px] border-2 border-[#14161D] bg-white p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-display font-extrabold text-xl text-[#14161D]">
                      Perbandingan beban perjalanan
                    </h4>
                    <Clock className="w-5 h-5 text-[#2563EB]" />
                  </div>
                  <p className="text-xs sm:text-sm text-[#5B606E] mb-6">
                    Semakin sejajar panjang bar warna di bawah, semakin adil perjalanan untuk seluruh peserta.
                  </p>

                  {/* Spectrum Bars */}
                  <div className="flex flex-col gap-4 relative">
                    {(() => {
                      const maxRef = Math.max(activeSpot.maxMin, 10) * 1.1;
                      const avgPct = (activeSpot.avgMin / maxRef) * 100;
                      return (
                        <>
                          {resultBundle.participantSnapshot.map((p) => {
                            const leg = activeSpot.legs.find((l) => l.participantId === p.id);
                            const pct = Math.max(8, ((leg?.durationMin || 0) / maxRef) * 100);
                            return (
                              <div key={p.id} className="space-y-1">
                                <div className="flex justify-between text-xs font-bold">
                                  <span className="text-[#14161D]">{p.name}</span>
                                  <span className="font-mono text-[#4F5462]">
                                    {formatMin(leg?.durationMin)}
                                  </span>
                                </div>
                                <div className="relative h-6 rounded-full bg-[#F4F1EA] border-[1.5px] border-[#14161D] overflow-hidden">
                                  <div
                                    className="h-full rounded-full border-r-2 border-[#14161D] transition-all duration-700"
                                    style={{
                                      width: `${pct}%`,
                                      backgroundColor: p.color.hex,
                                    }}
                                  />
                                  {/* Garis rata-rata grup */}
                                  <div
                                    className="absolute top-0 bottom-0 w-0.5 bg-[#14161D]/60 border-l border-dashed border-white"
                                    style={{ left: `${avgPct}%` }}
                                    title={`Rata-rata ${Math.round(activeSpot.avgMin)} menit`}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </>
                      );
                    })()}
                  </div>
                </div>

                {/* Ringkasan angka editorial di bawah grafik */}
                <div className="grid grid-cols-3 gap-2.5 mt-7 pt-5 border-t border-[#14161D]/15">
                  <div className="p-3 rounded-2xl bg-[#FAF7F0] text-center">
                    <div className="font-mono text-[10px] font-bold uppercase text-[#6B7280]">Tercepat</div>
                    <div className="font-display font-extrabold text-xl text-[#10B981]">
                      {activeSpot.minMin}m
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#FAF7F0] text-center">
                    <div className="font-mono text-[10px] font-bold uppercase text-[#6B7280]">Rata-rata</div>
                    <div className="font-display font-extrabold text-xl text-[#14161D]">
                      {Math.round(activeSpot.avgMin)}m
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#FAF7F0] text-center">
                    <div className="font-mono text-[10px] font-bold uppercase text-[#6B7280]">Terlama</div>
                    <div className="font-display font-extrabold text-xl text-[#FF7A1A]">
                      {activeSpot.maxMin}m
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Alternatif Lokasi (Maksimal 3) */}
            {resultBundle.alternatives.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-display font-extrabold text-2xl text-[#14161D]">
                    Alternatif lokasi adil lainnya
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleSelectSpot(resultBundle.winner.id)}
                    className={`px-3.5 py-1.5 rounded-full border-[1.5px] border-[#14161D] text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                      selectedSpotId === resultBundle.winner.id
                        ? 'bg-[#14161D] text-[#FFD43B]'
                        : 'bg-white text-[#14161D] hover:bg-[#FFD43B]'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Kembali ke #1 Terbaik</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {resultBundle.alternatives.map((alt, idx) => {
                    const isSelected = selectedSpotId === alt.id;
                    const badgeBg = ['#E8F0FF', '#FFE9EC', '#F1EAFF'][idx % 3];
                    return (
                      <button
                        key={alt.id}
                        type="button"
                        onClick={() => {
                          handleSelectSpot(alt.id);
                          plannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        className={`text-left rounded-[22px] border-2 border-[#14161D] p-5 transition-all ${
                          isSelected
                            ? 'bg-[#FFD43B] shadow-[5px_5px_0_#14161D] -translate-y-0.5'
                            : 'bg-white hover:shadow-[4px_4px_0_#14161D] hover:-translate-y-0.5'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className="px-2.5 py-1 rounded-full border border-[#14161D] font-mono text-[10px] font-bold uppercase text-[#14161D]"
                            style={{ backgroundColor: isSelected ? '#FFFFFF' : badgeBg }}
                          >
                            Alt 0{idx + 1} · {alt.category}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#14161D]">
                            {alt.fairnessScore}/100
                          </span>
                        </div>
                        <div className="font-display font-extrabold text-lg text-[#14161D] leading-snug">
                          {alt.name}
                        </div>
                        <div className="text-xs text-[#4F5462] mt-1 truncate">{alt.area}</div>
                        <div className="mt-4 pt-3 border-t border-[#14161D]/15 flex items-center justify-between text-xs font-mono font-bold text-[#14161D]">
                          <span>Selisih {alt.spreadMin} mnt</span>
                          <span className="inline-flex items-center gap-1 text-[#2563EB]">
                            {isSelected ? 'Sedang dilihat' : 'Lihat di peta'}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ================================================================== */}
      {/* 5. METRIC STATEMENT BAND (SIGNATURE CITYSOLVED CONTRAST!)          */}
      {/* ================================================================== */}
      <section className="bg-[#14161D] text-white border-y-2 border-[#14161D] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#FFD43B] mb-8">
            Built for friends across the city
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="font-display font-extrabold text-4xl sm:text-5xl text-[#FFD43B] leading-none">
                2–10
              </div>
              <div className="text-sm text-white/75 mt-2 font-medium">
                peserta dengan warna & rute terpisah
              </div>
            </div>
            <div>
              <div className="font-display font-extrabold text-4xl sm:text-5xl text-[#FF4D5A] leading-none">
                OSM
              </div>
              <div className="text-sm text-white/75 mt-2 font-medium">
                peta jalan nyata & pencarian Nominatim
              </div>
            </div>
            <div>
              <div className="font-display font-extrabold text-4xl sm:text-5xl text-[#10B981] leading-none">
                OSRM
              </div>
              <div className="text-sm text-white/75 mt-2 font-medium">
                estimasi rute & fallback garis lurus
              </div>
            </div>
            <div>
              <div className="font-display font-extrabold text-4xl sm:text-5xl text-white leading-none">
                1
              </div>
              <div className="text-sm text-white/75 mt-2 font-medium">
                titik temu adil untuk seluruh grup
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 6. HOW IT WORKS SECTION (01 / 02 / 03 ALA CITYSOLVED)              */}
      {/* ================================================================== */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-24">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFE9EC] border-[1.5px] border-[#14161D] font-mono text-[11px] font-bold uppercase tracking-wider text-[#FF4D5A] mb-3">
            Cara Kerja
          </div>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-[1.02] text-[#14161D]">
            Settled in seconds, fairly, on real streets.
          </h2>
          <p className="text-base text-[#4F5462] mt-3">
            Tanpa debat panjang di chat grup. Tiga langkah simpel untuk menemukan titik nongkrong yang paling adil.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              num: '01',
              bg: '#E8F0FF',
              accent: '#2563EB',
              title: 'Semua taruh titik awal.',
              desc: 'Ketik alamat, pilih dari saran otomatis, pakai GPS, atau langsung klik peta. Setiap teman punya warna rute unik.',
              icon: MapPin,
            },
            {
              num: '02',
              bg: '#FFF6CC',
              accent: '#D97706',
              title: 'Zona paling adil dicari.',
              desc: 'Algoritma minimax kami mengecek tempat nyata sekitar zona seimbang dan menilai selisih perjalanan menggunakan data OSRM.',
              icon: Compass,
            },
            {
              num: '03',
              bg: '#E3F8F0',
              accent: '#10B981',
              title: 'Satu titik, adil buat semua.',
              desc: 'Lihat pemenang utama, 3 alternatif lokasi, perbandingan waktu tempuh tiap orang, lalu bagikan hasilnya langsung ke grup!',
              icon: Navigation,
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="rounded-[26px] border-2 border-[#14161D] p-6 sm:p-7 flex flex-col justify-between shadow-[5px_5px_0_#14161D]"
                style={{ backgroundColor: step.bg }}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-4xl font-bold text-[#14161D]/85">
                      {step.num}
                    </span>
                    <div
                      className="w-12 h-12 rounded-2xl border-2 border-[#14161D] flex items-center justify-center text-white"
                      style={{ backgroundColor: step.accent }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>
                  <h3 className="font-display font-extrabold text-2xl text-[#14161D] leading-tight">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#353944] mt-3 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================== */}
      {/* 7. EDITORIAL COMPARISON: KENAPA BUKAN TITIK TENGAH BIASA?          */}
      {/* ================================================================== */}
      <section id="why-fair" className="max-w-7xl mx-auto px-4 sm:px-8 pb-16 sm:pb-24">
        <div className="rounded-[32px] border-2 border-[#14161D] bg-[#F2EFE8] p-6 sm:p-10">
          <div className="max-w-2xl mb-8">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
              Fairness Math · Transparan
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#14161D] mt-2">
              Bukan sekadar membagi dua koordinat.
            </h2>
          </div>
          <ComparisonIllustration />
        </div>
      </section>

      {/* ================================================================== */}
      {/* 8. BOTTOM CALL TO ACTION                                           */}
      {/* ================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-20">
        <div className="relative overflow-hidden rounded-[32px] border-[2.5px] border-[#14161D] bg-[#FF4D5A] text-white p-8 sm:p-14 shadow-[8px_8px_0_#14161D]">
          {/* Lingkaran & garis dekoratif */}
          <div className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full border-[18px] border-[#FFD43B]/40" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 w-48 h-48 rounded-full bg-[#14161D]/15" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#14161D] text-[#FFD43B] font-mono text-[10px] font-bold uppercase tracking-wider mb-4">
                100% Gratis · Tanpa Akun
              </div>
              <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-[0.98]">
                Sudah siap ketemu tanpa ada yang ngeluh kejauhan?
              </h2>
            </div>

            <button
              type="button"
              onClick={openPlanner}
              className="mp-btn-playful px-9 py-4 rounded-full bg-[#FFD43B] text-[#14161D] border-[2.5px] border-[#14161D] shadow-[5px_5px_0_#14161D] font-display font-extrabold text-xl shrink-0 inline-flex items-center justify-center gap-2.5"
            >
              <MapPin className="w-5 h-5" />
              <span>Find our spot</span>
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 9. MINIMALIST FOOTER                                               */}
      {/* ================================================================== */}
      <footer className="border-t-2 border-[#14161D] bg-[#FAF7F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <MeetPointLogo size="md" />
            <p className="text-xs sm:text-sm text-[#5B606E] mt-2">
              Find a spot that’s fair for everyone.
            </p>
          </div>
          <div className="text-xs font-mono text-[#5B606E] space-y-1 sm:text-right">
            <div>© 2026 MeetPoint · Crafted with editorial map spirit</div>
            <div>Map data © OpenStreetMap contributors · Geocoding Nominatim · Routing OSRM</div>
          </div>
        </div>
      </footer>

      {/* Floating Toast Notification (menggantikan alert) */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[900] px-5 py-3 rounded-full bg-[#14161D] text-[#FFD43B] border-2 border-[#FFD43B] shadow-2xl font-display font-bold text-sm flex items-center gap-2 mp-fade-up">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}