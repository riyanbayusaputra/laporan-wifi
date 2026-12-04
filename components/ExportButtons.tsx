"use client";

type RekapRow = { site: string; total: number; lalu: number };
type DetailRow = { site: string; nama: string; tanggal: string };

export default function ExportButtons({
  judul,
  namaFile,
  rekap,
  detail,
}: {
  judul: string;
  namaFile: string;
  rekap: RekapRow[];
  detail: DetailRow[];
}) {
  async function unduhExcel() {
    const ExcelJS = (await import("exceljs")).default;
    const wb = new ExcelJS.Workbook();

    // Sheet 1: Rekap
    const ws1 = wb.addWorksheet("Rekap");
    ws1.addRow([judul]).font = { bold: true, size: 14 };
    ws1.addRow([]);
    const h1 = ws1.addRow(["Site", "Total Aktivasi", "Bulan Lalu", "Selisih"]);
    h1.font = { bold: true };
    for (const r of rekap) {
      ws1.addRow([r.site, r.total, r.lalu, r.total - r.lalu]);
    }
    const totalIni = rekap.reduce((a, r) => a + r.total, 0);
    const totalLalu = rekap.reduce((a, r) => a + r.lalu, 0);
    const baris = ws1.addRow([
      "Total Keseluruhan",
      totalIni,
      totalLalu,
      totalIni - totalLalu,
    ]);
    baris.font = { bold: true };
    ws1.columns = [{ width: 28 }, { width: 16 }, { width: 14 }, { width: 12 }];

    // Sheet 2: Detail
    const ws2 = wb.addWorksheet("Detail");
    ws2.addRow([judul]).font = { bold: true, size: 14 };
    ws2.addRow([]);
    for (const r of rekap) {
      ws2.addRow([r.site]).font = { bold: true };
      ws2.addRow(["No", "Nama Pelanggan", "Tanggal"]).font = { bold: true };
      const barisSite = detail.filter((d) => d.site === r.site);
      barisSite.forEach((d, i) => ws2.addRow([i + 1, d.nama, d.tanggal]));
      ws2.addRow(["", `Total ${r.site}`, barisSite.length]).font = {
        bold: true,
      };
      ws2.addRow([]);
    }
    ws2.columns = [{ width: 8 }, { width: 32 }, { width: 14 }];

    // Unduh
    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${namaFile}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="row">
      <button onClick={unduhExcel} className="btn btn-green">
        Unduh Excel
      </button>
      <button onClick={() => window.print()} className="btn btn-outline">
        Cetak / PDF
      </button>
    </div>
  );
}