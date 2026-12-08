import { useState, useEffect } from 'react'

const API = import.meta.env.VITE_API_URL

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

  // Temporal: se reemplazan en R4, R5 y R6
  function agregar(nombre, cantidad) {
    const nuevo = { id: Date.now(), nombre, cantidad, fecha_registro: new Date().toISOString() }
    setItems((prev) => [...prev, nuevo])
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