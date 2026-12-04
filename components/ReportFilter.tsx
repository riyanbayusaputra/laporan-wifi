"use client";

import { useRouter } from "next/navigation";

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const DAFTAR_TAHUN = [2024, 2025, 2026, 2027, 2028];

export default function ReportFilter({
  bulan,
  tahun,
}: {
  bulan: number;
  tahun: number;
}) {
  const router = useRouter();

  function ubah(b: number, t: number) {
    router.push(`/laporan?bulan=${b}&tahun=${t}`);
  }

  return (
    <div className="row">
      <select
        value={bulan}
        onChange={(e) => ubah(Number(e.target.value), tahun)}
        className="select"
      >
        {NAMA_BULAN.map((nama, i) => (
          <option key={nama} value={i + 1}>
            {nama}
          </option>
        ))}
      </select>

      <select
        value={tahun}
        onChange={(e) => ubah(bulan, Number(e.target.value))}
        className="select"
      >
        {DAFTAR_TAHUN.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </div>
  );
}