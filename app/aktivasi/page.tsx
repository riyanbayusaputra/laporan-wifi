import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import FilterBar from "@/components/FilterBar";
import ActivationForm from "@/components/ActivationForm";
import ActivationTable from "@/components/ActivationTable";

type Props = {
  searchParams: Promise<{ bulan?: string; tahun?: string; site?: string }>;
};

export default async function AktivasiPage({ searchParams }: Props) {
  const params = await searchParams;

  // Default: bulan dan tahun sekarang (WIB)
  const hariIni = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });
  const bulan = Number(params.bulan) || Number(hariIni.slice(5, 7));
  const tahun = Number(params.tahun) || Number(hariIni.slice(0, 4));
  const siteId = params.site || "";

  // Rentang tanggal: tanggal 1 bulan ini sampai tanggal 1 bulan depan
  const awal = `${tahun}-${String(bulan).padStart(2, "0")}-01`;
  const bulanDepan = bulan === 12 ? 1 : bulan + 1;
  const tahunDepan = bulan === 12 ? tahun + 1 : tahun;
  const akhir = `${tahunDepan}-${String(bulanDepan).padStart(2, "0")}-01`;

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
            Input dan kelola data aktivasi pemasangan WiFi.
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