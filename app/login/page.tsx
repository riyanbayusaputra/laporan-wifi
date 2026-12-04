"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function WifiIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M5 12.5a10 10 0 0 1 14 0" />
      <path d="M8.5 16a5 5 0 0 1 7 0" />
      <path d="M12 19.5h.01" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tampil, setTampil] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Email atau password salah.");
      setLoading(false);
      return;
    }

    router.push("/aktivasi");
    router.refresh();
  }

  return (
    <main className="auth">
      {/* Panel kiri */}
      <section className="auth-side">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <WifiIcon />
          </div>
          Aktivasi WiFi
        </div>

        <div className="auth-hero">
          <h2>Pantau aktivasi pemasangan WiFi tiap site dalam satu tempat.</h2>
          <p>
            Catat pelanggan baru, lihat total bulanan per site, dan unduh
            laporan tanpa hitung manual.
          </p>
          <ul className="auth-points">
            <li>
              <span>✓</span> Input aktivasi cepat dan seragam
            </li>
            <li>
              <span>✓</span> Rekap bulanan otomatis per site
            </li>
            <li>
              <span>✓</span> Ekspor ke Excel dan PDF
            </li>
          </ul>
        </div>

        <div className="auth-foot">Pulosari · Randongkal · Siwarak · Purwokerto</div>
      </section>

      {/* Form kanan */}
      <section className="auth-main">
        <div className="auth-box">
          <div className="auth-mobile-brand">
            <div className="logo">
              <WifiIcon />
            </div>
            Aktivasi WiFi
          </div>

          <h1 className="auth-title">Selamat datang</h1>
          <p className="auth-sub">Masuk sebagai admin untuk melanjutkan.</p>

          <form onSubmit={handleLogin} className="auth-form">
            <div className="field">
              <label className="label">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@email.com"
                className="input"
                autoComplete="email"
              />
            </div>

            <div className="field">
              <label className="label">Password</label>
              <div className="pw-wrap">
                <input
                  type={tampil ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="input"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="pw-toggle"
                  onClick={() => setTampil(!tampil)}
                >
                  {tampil ? "Sembunyi" : "Lihat"}
                </button>
              </div>
            </div>

            {error && (
              <p className="alert alert-error" style={{ marginTop: 0, marginBottom: 16 }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-block auth-submit"
            >
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <p className="auth-note">Akses khusus admin.</p>
        </div>
      </section>
    </main>
  );
}