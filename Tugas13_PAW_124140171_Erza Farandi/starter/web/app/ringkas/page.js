"use client";
// TODO 3: textarea, tombol Ringkas (mati saat memuat), teks status dengan perkiraan waktu,
//         tombol Batalkan (AbortController), hasil berlabel "Dibuat AI" yang bisa diedit, pesan galat untuk 502
import { useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const [poinTeks, setPoinTeks] = useState("");
  const [kategori, setKategori] = useState("");
  const [adaHasil, setAdaHasil] = useState(false);
  const kendali = useRef(null);

  async function kirim(e) {
    e.preventDefault();
    setGalat("");
    setAdaHasil(false);
    kendali.current = new AbortController();
    setMemuat(true);

    try {
      const r = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: kendali.current.signal,
      });

      if (r.status === 502 || r.status === 503) {
        setGalat("Layanan AI gagal membalas dengan format yang valid (502). Silakan coba lagi.");
        return;
      }

      if (!r.ok) {
        const data = await r.json().catch(() => null);
        setGalat(data?.detail?.[0]?.msg || data?.detail || `Permintaan gagal (${r.status}).`);
        return;
      }

      const hasil = await r.json();
      setPoinTeks(hasil.poin.join("\n"));
      setKategori(hasil.kategori);
      setAdaHasil(true);
    } catch (err) {
      if (err.name !== "AbortError") {
        setGalat("Tidak dapat terhubung ke server FastAPI. Coba lagi nanti.");
      }
    } finally {
      setMemuat(false);
    }
  }

  function batalkan() {
    kendali.current?.abort();
    setMemuat(false);
    setGalat("Permintaan ringkasan dibatalkan.");
  }

  return (
    <main style={{ maxWidth: 680, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Ringkas pengumuman</h1>
      <form onSubmit={kirim}>
        <label htmlFor="teks-pengumuman">Teks pengumuman (minimal 50 karakter)</label>
        <textarea
          id="teks-pengumuman"
          rows={6}
          style={{ width: "100%", marginTop: 6, marginBottom: 10 }}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel isi pengumuman kampus di sini..."
        />
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={memuat}>
            {memuat ? "Meringkas..." : "Ringkas"}
          </button>
          {memuat && (
            <button type="button" onClick={batalkan}>
              Batalkan
            </button>
          )}
        </div>
      </form>

      {memuat && (
        <p role="status" style={{ marginTop: 12 }}>
          Meringkas pengumuman, biasanya memakan waktu 5 sampai 15 detik...
        </p>
      )}

      {galat && (
        <p role="alert" style={{ color: "crimson", marginTop: 12 }}>
          {galat}
        </p>
      )}

      {adaHasil && (
        <section style={{ marginTop: 18, padding: 14, border: "1px solid #cbd5e1", borderRadius: 8 }}>
          <p style={{ fontWeight: 600, marginBottom: 8 }}>Dibuat AI, periksa sebelum dipakai</p>
          <label htmlFor="kategori-ai">Kategori</label>
          <select
            id="kategori-ai"
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            style={{ display: "block", marginTop: 4, marginBottom: 10 }}
          >
            <option value="akademik">akademik</option>
            <option value="kegiatan">kegiatan</option>
            <option value="beasiswa">beasiswa</option>
            <option value="lainnya">lainnya</option>
          </select>
          <label htmlFor="hasil-ai">Poin ringkasan (dapat diedit)</label>
          <textarea
            id="hasil-ai"
            rows={4}
            style={{ width: "100%", marginTop: 4 }}
            value={poinTeks}
            onChange={(e) => setPoinTeks(e.target.value)}
          />
        </section>
      )}
    </main>
  );
}
