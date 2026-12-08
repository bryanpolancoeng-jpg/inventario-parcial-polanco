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

  // R4: crear con POST. Devuelve { ok, mensaje } para que la interfaz muestre el error.
  async function agregar(nombre, cantidad) {
    setError(null)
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
      // 201: se agrega el producto que devuelve la API, con su id real
      setItems((prev) => [...prev, datos])
      return { ok: true }
    } catch {
      return { ok: false, mensaje: 'No se pudo conectar con el servidor.' }
    }
  }

  // R5: actualizar con PATCH. La cantidad nunca baja de 0 y la lista usa la respuesta de la API.
  async function cambiar(id, delta) {
    const actual = items.find((i) => i.id === id)
    if (!actual) return
    const nuevaCantidad = Math.max(0, actual.cantidad + delta)
    if (nuevaCantidad === actual.cantidad) return
    setError(null)
    try {
      const res = await fetch(`${API}/api/productos/${id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cantidad: nuevaCantidad }),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const actualizado = await res.json()
      setItems((prev) => prev.map((i) => (i.id === id ? actualizado : i)))
    } catch {
      setError('No se pudo actualizar el producto.')
    }
  }

  // R6: eliminar con DELETE. La API responde 204 sin cuerpo, por eso no se llama a res.json().
  async function eliminar(id) {
    setError(null)
    try {
      const res = await fetch(`${API}/api/productos/${id}/`, { method: 'DELETE' })
      if (res.status !== 204) throw new Error(`Error ${res.status}`)
      setItems((prev) => prev.filter((i) => i.id !== id))
    } catch {
      setError('No se pudo eliminar el producto.')
    }
  }

  const total = items.reduce((suma, i) => suma + i.cantidad, 0)

  return { items, cargando, error, agregar, cambiar, eliminar, total }
}