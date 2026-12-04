"use client";

import { useRouter } from "next/navigation";

type Site = { id: string; name: string };

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const DAFTAR_TAHUN = [2024, 2025, 2026, 2027, 2028];

export default function FilterBar({
  bulan,
  tahun,
  siteId,
  sites,
}: {
  bulan: number;
  tahun: number;
  siteId: string;
  sites: Site[];
}) {
  const router = useRouter();

  function ubah(b: number, t: number, s: string) {
    const p = new URLSearchParams();
    p.set("bulan", String(b));
    p.set("tahun", String(t));
    if (s) p.set("site", s);
    router.push(`/aktivasi?${p.toString()}`);
  }

  return (
    <div className="row">
      <select
        value={bulan}
        onChange={(e) => ubah(Number(e.target.value), tahun, siteId)}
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
        onChange={(e) => ubah(bulan, Number(e.target.value), siteId)}
        className="select"
      >
        {DAFTAR_TAHUN.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>

      <select
        value={siteId}
        onChange={(e) => ubah(bulan, tahun, e.target.value)}
        className="select"
      >
        <option value="">Semua site</option>
        {sites.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </div>
  );
}