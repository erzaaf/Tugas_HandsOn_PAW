import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const API_URL = 'http://localhost:8000'
const AWAL = { judul: '', kategori: 'Lauk pauk', daerahAsal: '', waktuMasak: '', tingkatKesulitan: 'mudah' }

export default function Tambah() {
  const { tambah } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [deskripsi, setDeskripsi] = useState('')
  const [galat, setGalat] = useState('')
  const [memuatAi, setMemuatAi] = useState(false)
  const [galatAi, setGalatAi] = useState('')
  const [saranAi, setSaranAi] = useState(null)
  const [alasanEdit, setAlasanEdit] = useState('')
  const kendaliAi = useRef(null)

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function mintaSaranAi() {
    setGalatAi('')
    if (form.judul.trim().length < 3 || deskripsi.trim().length < 10) {
      setGalatAi('Isi judul minimal 3 karakter dan bahan/deskripsi minimal 10 karakter terlebih dahulu.')
      return
    }
    kendaliAi.current = new AbortController()
    setMemuatAi(true)

    try {
      const r = await fetch(`${API_URL}/resep/saran-kategori`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judul: form.judul.trim(), deskripsi: deskripsi.trim() }),
        signal: kendaliAi.current.signal,
      })

      if (r.status === 502 || r.status === 503) {
        setGalatAi('Layanan AI sedang gagal atau jawabannya tidak valid (502). Silakan pilih kategori secara manual.')
        return
      }

      if (!r.ok) {
        const data = await r.json().catch(() => null)
        setGalatAi(data?.detail?.[0]?.msg || data?.detail || `Permintaan saran AI gagal (${r.status}).`)
        return
      }

      const hasil = await r.json()
      setSaranAi(hasil)
      setAlasanEdit(hasil.alasan)
      if (hasil.keyakinan !== 'rendah') {
        setForm((prev) => ({ ...prev, kategori: hasil.kategori }))
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setGalatAi('Tidak dapat terhubung ke server AI. Pastikan FastAPI berjalan lalu coba lagi.')
      }
    } finally {
      setMemuatAi(false)
    }
  }

  function batalAi() {
    kendaliAi.current?.abort()
    setMemuatAi(false)
    setGalatAi('Permintaan saran kategori AI dibatalkan.')
  }

  const simpan = (e) => {
    e.preventDefault()
    if (form.judul.trim().length < 3) {
      setGalat('Judul wajib diisi, minimal 3 karakter.')
      return
    }
    tambah({ ...form, judul: form.judul.trim() })
    navigate('/koleksi')
  }

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Resep</h1>

      <label htmlFor="judul">Judul Resep</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} placeholder="Contoh: Soto Betawi" />
      {galat && <p role="alert">{galat}</p>}

      <label htmlFor="deskripsi">Bahan / Deskripsi Singkat (opsional untuk Saran AI)</label>
      <textarea
        id="deskripsi"
        rows={3}
        value={deskripsi}
        onChange={(e) => setDeskripsi(e.target.value)}
        placeholder="Contoh: Daging sapi, santan, serai, daun jeruk, kuah gurih hangat"
      />

      <div className="aksi-ai">
        <button type="button" className="tombol-ai" onClick={mintaSaranAi} disabled={memuatAi}>
          {memuatAi ? 'Menganalisis...' : 'Saran Kategori AI'}
        </button>
        {memuatAi && (
          <button type="button" className="tombol-batal" onClick={batalAi}>
            Batal
          </button>
        )}
      </div>

      {memuatAi && (
        <p role="status" className="status-ai">
          Menganalisis resep, perkiraan 2 sampai 5 detik...
        </p>
      )}

      {galatAi && <p role="alert">{galatAi}</p>}

      {saranAi && (
        <div className="kotak-ai">
          <span className="label-ai">Dibuat AI — periksa sebelum dipakai</span>
          <p className="info-ai">
            Saran kategori: <strong>{saranAi.kategori}</strong> (keyakinan: {saranAi.keyakinan})
          </p>
          {saranAi.keyakinan === 'rendah' && (
            <p className="peringatan-ai">
              Keyakinan model rendah. Silakan pilih kategori secara manual di bawah.
            </p>
          )}
          <label htmlFor="alasan-ai">Catatan alasan AI (dapat diedit)</label>
          <textarea
            id="alasan-ai"
            rows={2}
            value={alasanEdit}
            onChange={(e) => setAlasanEdit(e.target.value)}
          />
        </div>
      )}

      <label htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
        <option>Lauk pauk</option>
        <option>Makanan kering</option>
        <option>Makanan berkuah</option>
        <option>Sayuran</option>
        <option>Kue</option>
      </select>

      <label htmlFor="daerahAsal">Daerah Asal</label>
      <input id="daerahAsal" name="daerahAsal" value={form.daerahAsal} onChange={ubah} placeholder="Contoh: Lampung" />

      <label htmlFor="waktuMasak">Waktu Masak</label>
      <input id="waktuMasak" name="waktuMasak" value={form.waktuMasak} onChange={ubah} placeholder="Contoh: 30 menit" />

      <label htmlFor="tingkatKesulitan">Tingkat Kesulitan</label>
      <select id="tingkatKesulitan" name="tingkatKesulitan" value={form.tingkatKesulitan} onChange={ubah}>
        <option value="mudah">Mudah</option>
        <option value="sedang">Sedang</option>
        <option value="sulit">Sulit</option>
      </select>

      <button type="submit">Simpan</button>
    </form>
  )
}
