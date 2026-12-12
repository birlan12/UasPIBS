import { useEffect, useRef } from 'react'
import { io } from 'socket.io-client'

// Panggil `load` saat pertama dibuka, setiap ada event pesanan dari server (socket), dan berkala sebagai cadangan.
export default function useLive(load, interval = 5000, onNew) {
  const loadRef = useRef(load)
  const newRef = useRef(onNew)
  loadRef.current = load
  newRef.current = onNew
  useEffect(() => {
    const run = () => loadRef.current()
    run()
    const socket = io('/', { path: '/socket.io' })
    socket.on('order:new', o => { newRef.current?.(o); run() })
    socket.on('order:updated', run)
    const timer = setInterval(run, interval)
    return () => { socket.disconnect(); clearInterval(timer) }
  }, [interval])
}
