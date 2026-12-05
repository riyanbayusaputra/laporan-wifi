import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import ReportFilter from "@/components/ReportFilter";
import ExportButtons from "@/components/ExportButtons";
import { rentangPeriode, periodeDefault, geserBulan } from "@/lib/periode";

type Props = {
  searchParams: Promise<{ bulan?: string; tahun?: string }>;
};

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function formatTanggal(s: string) {
  const [y, m, d] = s.split("-");
  return `${d}/${m}/${y}`;
}

function Selisih({ sekarang, lalu }: { sekarang: number; lalu: number }) {
  const d = sekarang - lalu;
  if (d > 0) return <span className="badge badge-up">+{d}</span>;
  if (d < 0) return <span className="badge badge-down">{d}</span>;
  return <span className="badge badge-zero">0</span>;
}

export default async function LaporanPage({ searchParams }: Props) {
  const params = await searchParams;

  // Tanggal hari ini (WIB)
  const hariIni = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });

  const def = periodeDefault(hariIni);
  const bulan = Number(params.bulan) || def.bulan;
  const tahun = Number(params.tahun) || def.tahun;

  // Periode ini
  const {
    awal,
    akhirEks: akhir,
    label: labelPeriode,
  } = rentangPeriode(tahun, bulan);

  // Periode sebelumnya
  const lalu = geserBulan(tahun, bulan, -1);
  const bulanLalu = lalu.bulan;
  const tahunLalu = lalu.tahun;
  const { awal: awalLalu, akhirEks: akhirLalu } = rentangPeriode(
    tahunLalu,
    bulanLalu
  );

  const supabase = await createClient();

  const { data: sites } = await supabase
    .from("sites")
    .select("id, name, is_active")
    .order("name");

  const { data: rows, error } = await supabase
    .from("activations")
    .select("id, customer_name, activation_date, site_id")
    .is("deleted_at", null)
    .gte("activation_date", awal)
    .lt("activation_date", akhir)
    .order("activation_date", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(5000);

  const { data: rowsLalu } = await supabase
    .from("activations")
    .select("site_id")
    .is("deleted_at", null)
    .gte("activation_date", awalLalu)
    .lt("activation_date", akhirLalu)
    .limit(5000);

  const dataBulanIni = rows ?? [];
  const dataBulanLalu = rowsLalu ?? [];

  // Hitung total per site
  const totalIni: Record<string, number> = {};
  for (const r of dataBulanIni) {
    totalIni[r.site_id] = (totalIni[r.site_id] ?? 0) + 1;
  }
  const totalLalu: Record<string, number> = {};
  for (const r of dataBulanLalu) {
    totalLalu[r.site_id] = (totalLalu[r.site_id] ?? 0) + 1;
  }

  // Site aktif, plus site nonaktif yang masih punya data periode ini
  const daftarSite = (sites ?? []).filter(
    (s) => s.is_active || (totalIni[s.id] ?? 0) > 0
  );

  const totalSemua = dataBulanIni.length;
  const totalSemuaLalu = dataBulanLalu.length;
  const maksimum = Math.max(1, ...daftarSite.map((s) => totalIni[s.id] ?? 0));

  // Site terbanyak
  let siteTerbanyak = "-";
  let jumlahTerbanyak = 0;
  for (const s of daftarSite) {
    const n = totalIni[s.id] ?? 0;
    if (n > jumlahTerbanyak) {
      jumlahTerbanyak = n;
      siteTerbanyak = s.name;
    }
  }

  // Data untuk ekspor
  const namaSite: Record<string, string> = Object.fromEntries(
    (sites ?? []).map((s) => [s.id, s.name])
  );
  const rekapEkspor = daftarSite.map((s) => ({
    site: s.name,
    total: totalIni[s.id] ?? 0,
    lalu: totalLalu[s.id] ?? 0,
  }));
  const detailEkspor = dataBulanIni.map((r) => ({
    site: namaSite[r.site_id] ?? "-",
    nama: r.customer_name,
    tanggal: formatTanggal(r.activation_date),
  }));
  const judulLaporan = `Laporan Aktivasi ${NAMA_BULAN[bulan - 1]} ${tahun} (${labelPeriode})`;
  const namaFile = `laporan-aktivasi-${tahun}-${String(bulan).padStart(2, "0")}`;

  const selisihTotal = totalSemua - totalSemuaLalu;

  return (
    <div>
      <Header />

      <main className="container stack">
        {/* Judul + filter */}
        <div className="row-between">
          <div>
            <h1 className="page-title">
              Laporan Aktivasi {NAMA_BULAN[bulan - 1]} {tahun}
            </h1>
            <p className="page-sub">
              Periode {labelPeriode}. Rekap total aktivasi per site dan daftar
              pelanggan.
            </p>
          </div>
          <div className="row no-print">
            <ReportFilter bulan={bulan} tahun={tahun} />
            <ExportButtons
              judul={judulLaporan}
              namaFile={namaFile}
              rekap={rekapEkspor}
              detail={detailEkspor}
            />
          </div>
        </div>

        {error && (
          <p className="alert alert-error" style={{ marginTop: 0 }}>
            Gagal membaca data: {error.message}
          </p>
        )}

        {/* Kartu ringkasan */}
        <section className="grid-3">
          <div className="card">
            <p className="stat-label">Total aktivasi periode ini</p>
            <p className="stat-value primary">{totalSemua}</p>
          </div>
          <div className="card">
            <p className="stat-label">
              Dibanding periode {NAMA_BULAN[bulanLalu - 1]}
            </p>
            <div className="stat-inline">
              <p className="stat-value">{totalSemuaLalu}</p>
              <Selisih sekarang={totalSemua} lalu={totalSemuaLalu} />
            </div>
            <p className="stat-note">
              {selisihTotal === 0
                ? "Sama dengan periode lalu"
                : selisihTotal > 0
                ? "Naik dari periode lalu"
                : "Turun dari periode lalu"}
            </p>
          </div>
          <div className="card">
            <p className="stat-label">Site terbanyak</p>
            <p className="stat-value medium">{siteTerbanyak}</p>
            <p className="stat-note">{jumlahTerbanyak} aktivasi</p>
          </div>
        </section>

        {/* Rekap per site */}
        <section>
          <h2 className="section-title">Rekap per Site</h2>
          <div className="table-card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Site</th>
                    <th>Proporsi</th>
                    <th className="right">Total</th>
                    <th className="right">{NAMA_BULAN[bulanLalu - 1]}</th>
                    <th className="right">Selisih</th>
                  </tr>
                </thead>
                <tbody>
                  {daftarSite.map((s) => {
                    const n = totalIni[s.id] ?? 0;
                    return (
                      <tr key={s.id}>
                        <td style={{ fontWeight: 500 }}>{s.name}</td>
                        <td style={{ width: "33%" }}>
                          <div className="bar">
                            <div
                              className="bar-fill"
                              style={{ width: `${(n / maksimum) * 100}%` }}
                            />
                          </div>
                        </td>
                        <td
                          className="right"
                          style={{ fontWeight: 700, fontSize: 15 }}
                        >
                          {n}
                        </td>
                        <td className="right muted">{totalLalu[s.id] ?? 0}</td>
                        <td className="right">
                          <Selisih sekarang={n} lalu={totalLalu[s.id] ?? 0} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td>Total Keseluruhan</td>
                    <td />
                    <td
                      className="right"
                      style={{ color: "var(--primary)", fontSize: 15 }}
                    >
                      {totalSemua}
                    </td>
                    <td className="right">{totalSemuaLalu}</td>
                    <td className="right">
                      <Selisih sekarang={totalSemua} lalu={totalSemuaLalu} />
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </section>

        {/* Detail per site */}
        <section>
          <h2 className="section-title">Detail per Site</h2>

          {daftarSite.map((s) => {
            const barisSite = dataBulanIni.filter((r) => r.site_id === s.id);

            return (
              <div key={s.id} className="table-card site-card">
                <div className="site-head">
                  <span>{s.name}</span>
                  <span className="badge">{barisSite.length} aktivasi</span>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th className="col-no">No</th>
                        <th>Nama Pelanggan</th>
                        <th style={{ width: 130 }}>Tanggal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {barisSite.length === 0 && (
                        <tr>
                          <td colSpan={3} className="empty">
                            Belum ada aktivasi di periode ini.
                          </td>
                        </tr>
                      )}
                      {barisSite.map((r, i) => (
                        <tr key={r.id}>
                          <td className="muted">{i + 1}</td>
                          <td>{r.customer_name}</td>
                          <td className="muted">
                            {formatTanggal(r.activation_date)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={2}>Total {s.name} periode ini</td>
                        <td>{barisSite.length}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}