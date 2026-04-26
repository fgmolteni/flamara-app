import { useEffect, useRef, useState } from 'react'
import { STREAM_GEN } from '../utils.js'
import { Minimap } from './Minimap.jsx'

function TransBtn({ onClick, children, accent, disabled, title }) {
  return (
    <button onClick={onClick} disabled={disabled} title={title} style={{
      width:28,height:24,display:'flex',alignItems:'center',justifyContent:'center',
      fontFamily:'var(--mono)',fontSize:'.65rem',border:'1.5px solid',cursor:disabled?'default':'pointer',borderRadius:2,transition:'all .15s',
      borderColor:accent?'var(--o3)':'var(--ink-300)',
      background:accent?'var(--o3)':'transparent',
      color:accent?'#fff':disabled?'var(--ink-200)':'var(--ink-700)',
      opacity:disabled?.5:1,
    }}>
      {children}
    </button>
  )
}

export function Timeline({ frames, currentIdx, onSelect, onDelete, colormap, isPlaying, onPlay, onPause, fps, onFpsChange, onAddFrame, isStreaming, onToggleStream, streamMode, onStreamModeChange }) {
  const stripRef = useRef()
  const total = frames.length
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    if (collapsed || !stripRef.current) return
    const el = stripRef.current.querySelector(`[data-fidx="${currentIdx}"]`)
    if (el) el.scrollIntoView({ block:'nearest', inline:'center', behavior:'smooth' })
  }, [currentIdx, collapsed])

  return (
    <div style={{flexShrink:0,borderTop:'2px solid var(--ink-900)',background:'rgba(250,245,236,.97)',backdropFilter:'blur(8px)',display:'flex',flexDirection:'column'}}>
      {/* Top bar */}
      <div style={{display:'flex',alignItems:'center',gap:0,borderBottom:'1px solid var(--ink-200)',padding:'0 16px',height:36}}>
        <span style={{fontFamily:'var(--mono)',fontSize:'.58rem',letterSpacing:'.14em',color:'var(--o3)',marginRight:16}}>LÍNEA DE TIEMPO</span>

        {/* Transport */}
        <div style={{display:'flex',alignItems:'center',gap:6,marginRight:16}}>
          <TransBtn onClick={()=>onSelect(0)} title="Inicio" disabled={total===0}>⏮</TransBtn>
          <TransBtn onClick={()=>onSelect(Math.max(0,currentIdx-1))} title="Anterior" disabled={total===0}>◀</TransBtn>
          {isPlaying
            ? <TransBtn onClick={onPause} accent>⏸</TransBtn>
            : <TransBtn onClick={onPlay} accent disabled={total<2}>▶</TransBtn>
          }
          <TransBtn onClick={()=>onSelect(Math.min(total-1,currentIdx+1))} title="Siguiente" disabled={total===0}>▶</TransBtn>
          <TransBtn onClick={()=>onSelect(total-1)} title="Final" disabled={total===0}>⏭</TransBtn>
        </div>

        <div style={{width:1,height:18,background:'var(--ink-200)',marginRight:16}}/>

        {/* FPS */}
        <div style={{display:'flex',alignItems:'center',gap:6,marginRight:16}}>
          <span style={{fontFamily:'var(--mono)',fontSize:'.58rem',color:'var(--ink-500)'}}>FPS</span>
          {[1,2,5,10].map(f=>(
            <button key={f} onClick={()=>onFpsChange(f)} style={{fontFamily:'var(--mono)',fontSize:'.58rem',padding:'2px 7px',border:'1.5px solid',cursor:'pointer',borderRadius:2,borderColor:fps===f?'var(--o3)':'var(--ink-300)',background:fps===f?'var(--o3)':'transparent',color:fps===f?'#fff':'var(--ink-500)'}}>
              {f}
            </button>
          ))}
        </div>

        <div style={{width:1,height:18,background:'var(--ink-200)',marginRight:16}}/>

        {/* Capture */}
        <button onClick={onAddFrame}
          style={{fontFamily:'var(--mono)',fontSize:'.58rem',letterSpacing:'.08em',padding:'4px 12px',border:'1.5px solid var(--ink-900)',background:'transparent',color:'var(--ink-900)',cursor:'pointer',borderRadius:2,marginRight:8,transition:'all .15s'}}
          onMouseEnter={e=>{e.target.style.background='var(--ink-900)';e.target.style.color='var(--o5)'}}
          onMouseLeave={e=>{e.target.style.background='transparent';e.target.style.color='var(--ink-900)'}}>
          + CAPTURAR
        </button>

        {/* Stream */}
        <div style={{display:'flex',alignItems:'center',gap:6}}>
          <select value={streamMode} onChange={e=>onStreamModeChange(e.target.value)} style={{fontFamily:'var(--mono)',fontSize:'.58rem',padding:'3px 6px',border:'1.5px solid var(--ink-300)',background:'var(--paper)',color:'var(--ink-700)',cursor:'pointer',borderRadius:2}}>
            {Object.keys(STREAM_GEN).map(k=><option key={k} value={k}>{k}</option>)}
          </select>
          <button onClick={onToggleStream} style={{fontFamily:'var(--mono)',fontSize:'.58rem',letterSpacing:'.08em',padding:'4px 12px',border:'1.5px solid',cursor:'pointer',borderRadius:2,transition:'all .15s',borderColor:isStreaming?'var(--o3)':'var(--ink-300)',background:isStreaming?'var(--o3)':'transparent',color:isStreaming?'#fff':'var(--ink-500)'}}>
            {isStreaming ? '⬛ STOP STREAM' : '⬤ SIMULAR STREAM'}
          </button>
        </div>

        <div style={{flex:1}}/>
        <span style={{fontFamily:'var(--mono)',fontSize:'.65rem',color:'var(--ink-500)',marginRight:10}}>
          {total===0 ? '—' : `${currentIdx+1} / ${total}`}
        </span>
        <button
          onClick={()=>setCollapsed(c=>!c)}
          title={collapsed?'Expandir línea de tiempo':'Minimizar línea de tiempo'}
          style={{width:24,height:22,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'var(--mono)',fontSize:'.7rem',border:'1.5px solid var(--ink-300)',background:'transparent',color:'var(--ink-700)',cursor:'pointer',borderRadius:2,lineHeight:1,transition:'all .15s'}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--o3)';e.currentTarget.style.color='var(--o3)'}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--ink-300)';e.currentTarget.style.color='var(--ink-700)'}}
        >
          {collapsed?'▴':'▾'}
        </button>
      </div>

      {/* Frame strip */}
      {!collapsed && <div ref={stripRef} style={{display:'flex',alignItems:'center',gap:8,overflowX:'auto',padding:'10px 16px',height:100,minHeight:100}}>
        {total===0 && (
          <div style={{display:'flex',alignItems:'center',gap:10,color:'var(--ink-300)',fontFamily:'var(--mono)',fontSize:'.65rem'}}>
            <span style={{fontSize:20,opacity:.4}}>⬜</span>
            Capturá un frame o iniciá el stream para comenzar
          </div>
        )}
        {frames.map((fr,i) => {
          const isActive = i===currentIdx
          return (
            <div key={fr.id} data-fidx={i} className="frame-thumb"
              style={{flexShrink:0,display:'flex',flexDirection:'column',alignItems:'center',gap:3,cursor:'pointer',animation:'slideUp .2s ease'}}
              onClick={()=>onSelect(i)}
            >
              <div style={{position:'relative',border:`2px solid ${isActive?'var(--o3)':'var(--ink-300)'}`,borderRadius:2,overflow:'hidden',boxShadow:isActive?'0 0 0 2px rgba(232,84,26,.3)':'none',transition:'border-color .15s'}}>
                <Minimap data={fr.data} colormap={colormap} size={48}/>
                {isActive && <div style={{position:'absolute',inset:0,outline:'2px solid var(--o3)',outlineOffset:-1,pointerEvents:'none'}}/>}
                <button
                  onClick={e=>{e.stopPropagation();onDelete(i)}}
                  style={{position:'absolute',top:-1,right:-1,width:14,height:14,display:'flex',alignItems:'center',justifyContent:'center',background:'var(--o2)',border:'none',cursor:'pointer',color:'#fff',fontSize:8,lineHeight:1,opacity:0,transition:'opacity .15s',borderRadius:'0 0 0 2px'}}
                  onMouseEnter={e=>e.currentTarget.style.opacity=1}
                  onMouseLeave={e=>e.currentTarget.style.opacity=0}
                  title="Eliminar">✕</button>
              </div>
              <span style={{fontFamily:'var(--mono)',fontSize:'.48rem',color:isActive?'var(--o3)':'var(--ink-400)',letterSpacing:'.04em',lineHeight:1}}>{String(i+1).padStart(3,'0')}</span>
              <span style={{fontFamily:'var(--mono)',fontSize:'.44rem',color:'var(--ink-300)',letterSpacing:'.02em',lineHeight:1}}>{fr.ts}</span>
            </div>
          )
        })}
      </div>}

      {/* Scrubber */}
      {!collapsed && total>1 && (
        <div style={{padding:'4px 16px 8px',display:'flex',alignItems:'center',gap:10}}>
          <span style={{fontFamily:'var(--mono)',fontSize:'.5rem',color:'var(--ink-300)'}}>0</span>
          <div style={{flex:1,position:'relative',height:8}}>
            <div style={{position:'absolute',inset:'3px 0',background:'var(--ink-200)',borderRadius:4}}/>
            <div style={{position:'absolute',top:'3px',left:0,width:`${currentIdx/(total-1)*100}%`,background:'linear-gradient(90deg,var(--o2),var(--o3),var(--o5))',height:2,borderRadius:4,transition:'width .1s'}}/>
            <input type="range" min={0} max={total-1} value={currentIdx}
              onChange={e=>onSelect(+e.target.value)}
              style={{position:'absolute',inset:0,width:'100%',opacity:0,cursor:'pointer',height:'100%'}}/>
            {frames.map((_,i) => (
              <div key={i} style={{position:'absolute',top:'50%',left:`${i/(total-1)*100}%`,transform:'translate(-50%,-50%)',width:i===currentIdx?8:4,height:i===currentIdx?8:4,borderRadius:'50%',background:i===currentIdx?'var(--o3)':'var(--ink-300)',transition:'all .15s',pointerEvents:'none'}}/>
            ))}
          </div>
          <span style={{fontFamily:'var(--mono)',fontSize:'.5rem',color:'var(--ink-300)'}}>{total-1}</span>
        </div>
      )}
    </div>
  )
}
