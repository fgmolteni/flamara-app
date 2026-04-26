import { useEffect, useRef } from 'react'
import { applyColormap } from '../utils.js'

export function Minimap({ data, colormap, size=64 }) {
  const canvasRef = useRef()
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const cell = size/16
    data.slice(0,256).forEach((v,i) => {
      ctx.fillStyle = applyColormap(v, colormap)
      ctx.fillRect((i%16)*cell, Math.floor(i/16)*cell, cell, cell)
    })
  }, [data, colormap, size])
  return <canvas ref={canvasRef} width={size} height={size} style={{display:'block',imageRendering:'pixelated'}}/>
}
