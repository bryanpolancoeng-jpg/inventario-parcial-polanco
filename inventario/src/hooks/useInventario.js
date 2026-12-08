import { useState, useEffect } from 'react'

const API = import.meta.env.VITE_API_URL

// Convierte {"nombre": ["mensaje"]} en un texto legible
function textoDeErrores(datos) {
  return Object.values(datos).flat().join(' ')
}

export function useInventario() {
  const [items, setItems] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function cargar() {
      try {
        const res = await fetch(`${API}/api/productos/`)
        if (!res.ok) throw new Error(`Error ${res.status}`)
        setItems(await res.json())
      } catch {
        setError('No se pudo cargar el inventario. Revise que el servidor esté en marcha.')
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [])


  async function agregar(nombre, cantidad) {
    try {
      const res = await fetch(`${API}/api/productos/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, cantidad }),
      })
      const datos = await res.json()
      if (!res.ok) {
        // 400: fetch no lanza error, hay que revisar res.ok
        return { ok: false, mensaje: textoDeErrores(datos) }
      }
      
      setItems((prev) => [...prev, datos])
      return { ok: true }
    } catch {
      return { ok: false, mensaje: 'No se pudo conectar con el servidor.' }
    }
  }


  function cambiar(id, delta) {
    setItems((prev) => prev.map((i) =>
      i.id === id ? { ...i, cantidad: Math.max(0, i.cantidad + delta) } : i
    ))
  }

  const vaciar = () => setItems([])
  const total = items.reduce((suma, i) => suma + i.cantidad, 0)

  return { items, cargando, error, agregar, cambiar, vaciar, total }
}