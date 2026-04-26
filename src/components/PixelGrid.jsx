import { useRef } from 'react'
import { applyColormap } from '../utils.js'

export function PixelGrid({ data, colormap, zoom, showGrid, showCoords, onHover, hoveredPixel, onEdit, editMode }) {
  const isDragging = useRef(false)
  return (
    <div
      style={{display:'inline-block',border:'2px solid var(--ink-900)',boxShadow:'4px 4px 0 var(--ink-700)',cursor:editMode?'crosshair':'default',imageRendering:'pixelated',userSelect:'none'}}
      onMouseLeave={()=>{ onHover(null); isDragging.current=false }}
      onMouseUp={()=>{ isDragging.current=false }}
    >
      {Array.from({length:16},(_,row) => (
        <div key={row} style={{display:'flex'}}>
          {Array.from({length:16},(_,col) => {
            const idx = row*16+col
            const v = data[idx]??0
            const bg = applyColormap(v,colormap)
            const isHov = hoveredPixel===idx
            return (
              <div
                key={col}
                style={{width:zoom,height:zoom,background:bg,outline:isHov?'2px solid var(--o3)':showGrid?'0.5px solid rgba(0,0,0,0.12)':'none',outlineOffset:'-1px',zIndex:isHov?2:1,position:'relative',transition:'outline .05s'}}
                onMouseEnter={()=>{ onHover(idx); if(isDragging.current&&editMode) onEdit(idx) }}
                onMouseDown={()=>{ if(editMode){ isDragging.current=true; onEdit(idx) }}}
              >
                {showCoords && zoom>=28 && (
                  <span style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'var(--mono)',fontSize:'8px',color:v>128?'rgba(0,0,0,0.55)':'rgba(255,255,255,0.55)',pointerEvents:'none',lineHeight:1}}>
                    {v}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
