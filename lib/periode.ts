// Atur tanggal pembatas periode di sini
export const HARI_MULAI = 21; // mulai tanggal 20 bulan sebelumnya
export const HARI_AKHIR = 20; // sampai tanggal 21 bulan ini (termasuk)

const BLN = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function tgl(tahun: number, bulan: number, hari: number) {
  return `${tahun}-${pad(bulan)}-${pad(hari)}`;
}

function format(s: string) {
  const [y, m, d] = s.split("-");
  return `${Number(d)} ${BLN[Number(m) - 1]} ${y}`;
}

// Geser bulan maju/mundur, contoh: (2026, 1, -1) -> Desember 2025
export function geserBulan(tahun: number, bulan: number, delta: number) {
  const idx = tahun * 12 + (bulan - 1) + delta;
  return { tahun: Math.floor(idx / 12), bulan: (idx % 12) + 1 };
}

// Rentang tanggal sebuah periode.
// Periode diberi nama sesuai bulan akhirnya.
// Contoh: Desember 2026 = 20 Nov 2026 s/d 21 Des 2026
export function rentangPeriode(tahun: number, bulan: number) {
  const sebelumnya = geserBulan(tahun, bulan, -1);
  const awal = tgl(sebelumnya.tahun, sebelumnya.bulan, HARI_MULAI);
  const akhir = tgl(tahun, bulan, HARI_AKHIR);

  // Batas atas untuk query (hari setelah tanggal akhir)
  const akhirEks = new Date(Date.UTC(tahun, bulan - 1, HARI_AKHIR + 1))
    .toISOString()
    .slice(0, 10);

  return {
    awal,
    akhirEks,
    label: `${format(awal)} – ${format(akhir)}`,
  };
}

// Periode yang dibuka secara default berdasarkan tanggal hari ini
export function periodeDefault(hariIni: string) {
  const tahun = Number(hariIni.slice(0, 4));
  const bulan = Number(hariIni.slice(5, 7));
  const hari = Number(hariIni.slice(8, 10));

  // Lewat tanggal akhir, berarti sudah masuk periode bulan berikutnya
  if (hari > HARI_AKHIR) return geserBulan(tahun, bulan, 1);
  return { tahun, bulan };
}