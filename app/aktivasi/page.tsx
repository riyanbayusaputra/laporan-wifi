import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import FilterBar from "@/components/FilterBar";
import ActivationForm from "@/components/ActivationForm";
import ActivationTable from "@/components/ActivationTable";
import { rentangPeriode, periodeDefault } from "@/lib/periode";

type Props = {
  searchParams: Promise<{ bulan?: string; tahun?: string; site?: string }>;
};

export default async function AktivasiPage({ searchParams }: Props) {
  const params = await searchParams;

  // Tanggal hari ini (WIB)
  const hariIni = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });

  const def = periodeDefault(hariIni);
  const bulan = Number(params.bulan) || def.bulan;
  const tahun = Number(params.tahun) || def.tahun;
  const siteId = params.site || "";

  // Rentang periode (tanggal 20 bulan lalu sampai 21 bulan ini)
  const {
    awal,
    akhirEks: akhir,
    label: labelPeriode,
  } = rentangPeriode(tahun, bulan);

  const supabase = await createClient();

  const { data: sites } = await supabase
    .from("sites")
    .select("id, name, is_active")
    .order("name");

  let query = supabase
    .from("activations")
    .select("id, customer_name, activation_date, site_id")
    .is("deleted_at", null)
    .gte("activation_date", awal)
    .lt("activation_date", akhir)
    .order("activation_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (siteId) query = query.eq("site_id", siteId);

  const { data: rows, error } = await query;

  const semuaSite = sites ?? [];
  const siteAktif = semuaSite.filter((s) => s.is_active);

  return (
    <div>
      <Header />

      <main className="container stack">
        <div>
          <h1 className="page-title">Aktivasi Pelanggan</h1>
          <p className="page-sub">
            Periode {labelPeriode}. Input dan kelola data aktivasi.
          </p>
        </div>

        <ActivationForm sites={siteAktif} />

        <div className="row-between" style={{ alignItems: "center" }}>
          <FilterBar
            bulan={bulan}
            tahun={tahun}
            siteId={siteId}
            sites={semuaSite}
          />
          <div className="total-pill">
            Total <b>{rows?.length ?? 0}</b> aktivasi
          </div>
        </div>

        {error ? (
          <p className="alert alert-error" style={{ marginTop: 0 }}>
            Gagal membaca data: {error.message}
          </p>
        ) : (
          <ActivationTable rows={rows ?? []} sites={semuaSite} />
        )}
      </main>
    </div>
  );
}