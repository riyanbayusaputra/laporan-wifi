"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Row = {
  id: string;
  customer_name: string;
  activation_date: string;
  site_id: string;
};
type Site = { id: string; name: string };

function formatTanggal(s: string) {
  const [y, m, d] = s.split("-");
  return `${d}/${m}/${y}`;
}

export default function ActivationTable({
  rows,
  sites,
}: {
  rows: Row[];
  sites: Site[];
}) {
  const router = useRouter();
  const namaSite = Object.fromEntries(sites.map((s) => [s.id, s.name]));

  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editSite, setEditSite] = useState("");
  const [error, setError] = useState("");

  function mulaiEdit(r: Row) {
    setEditId(r.id);
    setEditName(r.customer_name);
    setEditDate(r.activation_date);
    setEditSite(r.site_id);
    setError("");
  }

  async function simpanEdit() {
    if (!editName.trim()) return setError("Nama tidak boleh kosong.");
    const supabase = createClient();
    const { error } = await supabase
      .from("activations")
      .update({
        customer_name: editName.trim(),
        activation_date: editDate,
        site_id: editSite,
      })
      .eq("id", editId!);

    if (error) return setError("Gagal menyimpan: " + error.message);
    setEditId(null);
    router.refresh();
  }

  async function hapus(r: Row) {
    if (!window.confirm(`Hapus data ${r.customer_name}?`)) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("activations")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", r.id);

    if (error) return setError("Gagal menghapus: " + error.message);
    router.refresh();
  }

  return (
    <div>
      {error && (
        <p className="alert alert-error" style={{ marginTop: 0, marginBottom: 12 }}>
          {error}
        </p>
      )}

      <div className="table-card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th className="col-no">No</th>
                <th>Nama Pelanggan</th>
                <th>Tanggal</th>
                <th>Site</th>
                <th className="right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty">
                    <strong>Belum ada data</strong>
                    Tidak ada aktivasi untuk filter ini.
                  </td>
                </tr>
              )}

              {rows.map((r, i) =>
                editId === r.id ? (
                  <tr key={r.id} className="editing">
                    <td className="muted">{i + 1}</td>
                    <td>
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="input input-sm"
                      />
                    </td>
                    <td>
                      <input
                        type="date"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="input input-sm"
                      />
                    </td>
                    <td>
                      <select
                        value={editSite}
                        onChange={(e) => setEditSite(e.target.value)}
                        className="input input-sm"
                      >
                        {sites.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="right nowrap">
                      <button
                        onClick={simpanEdit}
                        className="btn btn-green btn-xs"
                        style={{ marginRight: 8 }}
                      >
                        Simpan
                      </button>
                      <button
                        onClick={() => setEditId(null)}
                        className="btn btn-outline btn-xs"
                      >
                        Batal
                      </button>
                    </td>
                  </tr>
                ) : (
                  <tr key={r.id}>
                    <td className="muted">{i + 1}</td>
                    <td style={{ fontWeight: 500 }}>{r.customer_name}</td>
                    <td className="muted">{formatTanggal(r.activation_date)}</td>
                    <td>
                      <span className="badge">{namaSite[r.site_id] ?? "-"}</span>
                    </td>
                    <td className="right nowrap">
                      <button onClick={() => mulaiEdit(r)} className="btn-link">
                        Edit
                      </button>
                      <button onClick={() => hapus(r)} className="btn-link danger">
                        Hapus
                      </button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}