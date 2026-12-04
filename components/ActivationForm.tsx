"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Site = { id: string; name: string };

export default function ActivationForm({ sites }: { sites: Site[] }) {
  const router = useRouter();
  const hariIni = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });

  const [name, setName] = useState("");
  const [date, setDate] = useState(hariIni);
  const [siteId, setSiteId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    const nama = name.trim();
    if (!nama) return setError("Nama pelanggan wajib diisi.");
    if (!siteId) return setError("Pilih site dulu.");
    if (date > hariIni) return setError("Tanggal tidak boleh di masa depan.");

    setLoading(true);
    const supabase = createClient();

    // Cek data kembar (nama + site + tanggal sama)
    const { data: kembar } = await supabase
      .from("activations")
      .select("id")
      .is("deleted_at", null)
      .eq("site_id", siteId)
      .eq("activation_date", date)
      .ilike("customer_name", nama)
      .limit(1);

    if (
      kembar &&
      kembar.length > 0 &&
      !window.confirm(
        "Nama yang sama sudah tercatat di site dan tanggal ini. Tetap simpan?"
      )
    ) {
      setLoading(false);
      return;
    }

    const { error: errInsert } = await supabase.from("activations").insert({
      customer_name: nama,
      activation_date: date,
      site_id: siteId,
    });

    if (errInsert) {
      setError("Gagal menyimpan: " + errInsert.message);
      setLoading(false);
      return;
    }

    setName("");
    setMessage("Aktivasi berhasil disimpan.");
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <h2 className="card-title">Tambah Aktivasi</h2>
      <p className="card-sub">Catat pelanggan yang baru diaktifkan.</p>

      <div className="form-grid">
        <div>
          <label className="label">Nama Pelanggan</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
            placeholder="Contoh: Budi Santoso"
          />
        </div>

        <div>
          <label className="label">Tanggal Aktivasi</label>
          <input
            type="date"
            value={date}
            max={hariIni}
            onChange={(e) => setDate(e.target.value)}
            className="input"
          />
        </div>

        <div>
          <label className="label">Site</label>
          <select
            value={siteId}
            onChange={(e) => setSiteId(e.target.value)}
            className="input"
          >
            <option value="">Pilih site</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {message && <p className="alert alert-success">{message}</p>}

      <button
        type="submit"
        disabled={loading}
        className="btn btn-primary"
        style={{ marginTop: 16 }}
      >
        {loading ? "Menyimpan..." : "Simpan Aktivasi"}
      </button>
    </form>
  );
}