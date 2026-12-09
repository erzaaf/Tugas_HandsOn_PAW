import { useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const API_URL = 'http://localhost:8000/resep'

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function muat() {
      try {
        const res = await fetch(API_URL)
        if (!res.ok) throw new Error(`Gagal memuat data (status ${res.status})`)
        setItems(await res.json())
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    muat()
  }, [])

  const tambah = async (item) => {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    })
    if (!res.ok) throw new Error(`Gagal menyimpan (status ${res.status})`)
    const baru = await res.json()
    setItems((lama) => [...lama, baru])
    return baru
  }

  const ubah = async (id, item) => {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    })
    if (!res.ok) throw new Error(`Gagal mengubah (status ${res.status})`)
    const hasil = await res.json()
    setItems((lama) => lama.map((x) => (String(x.id) === String(id) ? hasil : x)))
    return hasil
  }

  const hapus = async (id) => {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(`Gagal menghapus (status ${res.status})`)
    setItems((lama) => lama.filter((x) => String(x.id) !== String(id)))
  }

  return (
    <KoleksiContext.Provider value={{ items, loading, error, tambah, ubah, hapus }}>
      {children}
    </KoleksiContext.Provider>
  )
}
