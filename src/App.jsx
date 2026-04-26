import { useState, useEffect, useRef, useCallback } from 'react'
import { PRESETS, STREAM_GEN, parseInput, calcStats, applyColormap, newId, ts } from './utils.js'
import { INITIAL_DEVICES, STATUS_COLOR, STATUS_LABEL } from './iotData.js'
import { Minimap } from './components/Minimap.jsx'
import { Histogram } from './components/Histogram.jsx'
import { PixelGrid } from './components/PixelGrid.jsx'
import { Timeline } from './components/Timeline.jsx'
import { DeviceMonitor } from './components/DeviceMonitor.jsx'
import { Row, TBtn, TwkItem, btnS, lbl } from './components/shared.jsx'

// ─── SIDEBAR LEFT ──────────────────────────────────────────────────────────
function SidebarLeft({ activeTab, setActiveTab, colormap, activePreset, loadPreset, rawInput, setRawInput, inputError, parseInfo, handleParse, data, editMode, setEditMode, editValue, setEditValue, setData }) {
  return (
    <aside style={{width:230,flexShrink:0,borderRight:'1.5px solid var(--ink-300)',background:'rgba(250,245,236,.7)',display:'flex',flexDirection:'column',overflowY:'auto'}}>
      <div style={{display:'flex',borderBottom:'1.5px solid var(--ink-300)'}}>
        {[['presets','Presets'],['input','Datos'],['edit','Editar']].map(([k,l]) => (
          <button key={k} onClick={()=>setActiveTab(k)} style={{flex:1,padding:'9px 4px',fontFamily:'var(--mono)',fontSize:'.56rem',letterSpacing:'.1em',textTransform:'uppercase',border:'none',cursor:'pointer',background:activeTab===k?'var(--o3)':'transparent',color:activeTab===k?'#fff':'var(--ink-500)',borderRight:k!=='edit'?'1px solid var(--ink-300)':'none',transition:'all .15s'}}>
            {l}
          </button>
        ))}
      </div>
      <div style={{flex:1,overflowY:'auto',padding:14}}>
        {activeTab==='presets' && (
          <div style={{display:'flex',flexDirection:'column',gap:5}}>
            <p style={{fontFamily:'var(--mono)',fontSize:'.56rem',color:'var(--ink-500)',letterSpacing:'.08em',marginBottom:4}}>PATRONES DE PRUEBA</p>
            {Object.keys(PRESETS).map(key => (
              <button key={key} onClick={()=>loadPreset(key)} style={{textAlign:'left',padding:'7px 10px',fontFamily:'var(--mono)',fontSize:'.62rem',border:'1.5px solid',cursor:'pointer',borderRadius:2,borderColor:activePreset===key?'var(--o3)':'var(--ink-300)',background:activePreset===key?'rgba(232,84,26,.08)':'transparent',color:activePreset===key?'var(--o3)':'var(--ink-700)',transition:'all .15s',display:'flex',alignItems:'center',gap:10}}>
                <div style={{border:'1px solid var(--ink-200)',borderRadius:1,overflow:'hidden',flexShrink:0}}><Minimap data={PRESETS[key]()} colormap={colormap} size={40}/></div>
                <span>{key.replace(/_/g,' ')}</span>
              </button>
            ))}
          </div>
        )}
        {activeTab==='input' && (
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            <p style={{fontFamily:'var(--mono)',fontSize:'.56rem',color:'var(--ink-500)',letterSpacing:'.08em'}}>ARRAY DE DATOS</p>
            <p style={{fontSize:'.68rem',color:'var(--ink-500)',lineHeight:1.5}}>256 valores (0–255 o cualquier escala). Separados por coma, espacio o salto de línea.</p>
            <textarea value={rawInput} onChange={e=>setRawInput(e.target.value)} placeholder="[0, 128, 255, ...]"
              style={{fontFamily:'var(--mono)',fontSize:'.62rem',padding:9,border:'1.5px solid var(--ink-300)',background:'var(--paper)',color:'var(--ink-900)',borderRadius:2,resize:'vertical',minHeight:110,outline:'none',lineHeight:1.6}}
              onFocus={e=>e.target.style.borderColor='var(--o3)'} onBlur={e=>e.target.style.borderColor='var(--ink-300)'}/>
            {inputError && <p style={{fontFamily:'var(--mono)',fontSize:'.58rem',color:'var(--o2)'}}>{inputError}</p>}
            {parseInfo && (
              <div style={{fontFamily:'var(--mono)',fontSize:'.58rem',color:'var(--ink-500)',lineHeight:1.8}}>
                <div>Detectados: <span style={{color:'var(--o3)'}}>{parseInfo.original_len}</span></div>
                <div>Rango: <span style={{color:'var(--o3)'}}>{parseInfo.min} – {parseInfo.max}</span></div>
              </div>
            )}
            <button onClick={handleParse} style={{padding:'8px',fontFamily:'var(--mono)',fontSize:'.62rem',letterSpacing:'.08em',border:'2px solid var(--ink-900)',background:'var(--o3)',color:'#fff',cursor:'pointer',borderRadius:2,fontWeight:500}}>
              CARGAR →
            </button>
            <div style={{borderTop:'1px solid var(--ink-200)',paddingTop:10}}>
              <p style={{fontFamily:'var(--mono)',fontSize:'.55rem',color:'var(--ink-500)',marginBottom:6,letterSpacing:'.08em'}}>EXPORTAR</p>
              <button onClick={()=>navigator.clipboard.writeText('['+data.join(', ')+']')} style={{width:'100%',padding:'6px',fontFamily:'var(--mono)',fontSize:'.58rem',border:'1.5px solid var(--ink-300)',background:'transparent',color:'var(--ink-700)',cursor:'pointer',borderRadius:2}}>
                COPIAR ARRAY
              </button>
            </div>
          </div>
        )}
        {activeTab==='edit' && (
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            <p style={{fontFamily:'var(--mono)',fontSize:'.56rem',color:'var(--ink-500)',letterSpacing:'.08em'}}>EDITOR DE PÍXELES</p>
            <p style={{fontSize:'.68rem',color:'var(--ink-500)',lineHeight:1.5}}>Hacé clic (o arrastrá) sobre la grilla para pintar con el valor elegido.</p>
            <div>
              <p style={{fontFamily:'var(--mono)',fontSize:'.58rem',color:'var(--ink-500)',marginBottom:6}}>VALOR: <span style={{color:'var(--o3)'}}>{editValue}</span></p>
              <input type="range" min={0} max={255} value={editValue} onChange={e=>setEditValue(+e.target.value)} style={{width:'100%',accentColor:'var(--o3)'}}/>
              <div style={{height:10,background:applyColormap(editValue,colormap),borderRadius:2,marginTop:6,border:'1px solid var(--ink-200)'}}/>
            </div>
            <div style={{display:'flex',gap:3}}>
              {[0,64,128,192,255].map(v => (
                <button key={v} onClick={()=>setEditValue(v)} style={{flex:1,padding:'5px 0',fontFamily:'var(--mono)',fontSize:'.56rem',border:'1.5px solid',cursor:'pointer',borderRadius:2,borderColor:editValue===v?'var(--o3)':'var(--ink-300)',background:editValue===v?'var(--o3)':'transparent',color:editValue===v?'#fff':'var(--ink-700)'}}>
                  {v}
                </button>
              ))}
            </div>
            <button onClick={()=>setEditMode(m=>!m)} style={{padding:'8px',fontFamily:'var(--mono)',fontSize:'.62rem',letterSpacing:'.08em',border:'2px solid var(--ink-900)',background:editMode?'var(--ink-900)':'transparent',color:editMode?'var(--o5)':'var(--ink-900)',cursor:'pointer',borderRadius:2,fontWeight:500}}>
              {editMode ? '✏ PINCEL ACTIVO' : 'ACTIVAR PINCEL'}
            </button>
            <button onClick={()=>setData(Array(256).fill(0))} style={{padding:'6px',fontFamily:'var(--mono)',fontSize:'.58rem',border:'1.5px solid var(--ink-300)',background:'transparent',color:'var(--ink-500)',cursor:'pointer',borderRadius:2}}>
              LIMPIAR
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}

// ─── SIDEBAR RIGHT ─────────────────────────────────────────────────────────
function SidebarRight({ hoveredPixel, data, colormap, frames, currentIdx, setFrames, setCurrentIdx }) {
  const hoveredRow = hoveredPixel!==null ? Math.floor(hoveredPixel/16) : null
  const hoveredCol = hoveredPixel!==null ? hoveredPixel%16 : null
  const hoveredVal = hoveredPixel!==null ? data[hoveredPixel] : null
  const stats = calcStats(data)

  return (
    <aside style={{width:210,flexShrink:0,borderLeft:'1.5px solid var(--ink-300)',background:'rgba(250,245,236,.7)',display:'flex',flexDirection:'column',overflowY:'auto',padding:18,gap:18}}>
      <div>
        <p style={lbl}>INSPECTOR</p>
        {hoveredPixel!==null ? (
          <div style={{display:'flex',flexDirection:'column',gap:5,marginTop:8}}>
            <div style={{width:'100%',height:44,background:applyColormap(hoveredVal,colormap),border:'1.5px solid var(--ink-300)',borderRadius:2}}/>
            <Row label="Índice" val={hoveredPixel}/>
            <Row label="Fila" val={hoveredRow}/>
            <Row label="Col" val={hoveredCol}/>
            <Row label="Valor" val={hoveredVal} accent/>
            <Row label="Hex" val={`#${hoveredVal.toString(16).padStart(2,'0').repeat(3).toUpperCase()}`}/>
            <Row label="%" val={`${(hoveredVal/255*100).toFixed(1)}%`}/>
          </div>
        ) : (
          <p style={{fontFamily:'var(--mono)',fontSize:'.62rem',color:'var(--ink-300)',marginTop:8}}>Pasá el cursor sobre un píxel</p>
        )}
      </div>
      <div style={{height:1,background:'var(--ink-200)'}}/>
      <div>
        <p style={lbl}>ESTADÍSTICAS</p>
        <div style={{display:'flex',flexDirection:'column',gap:4,marginTop:8}}>
          <Row label="Media" val={stats.mean} accent/>
          <Row label="Mediana" val={stats.median}/>
          <Row label="Desv. std" val={stats.std}/>
          <Row label="Mín" val={stats.min}/>
          <Row label="Máx" val={stats.max}/>
        </div>
      </div>
      <div style={{height:1,background:'var(--ink-200)'}}/>
      <div>
        <p style={lbl}>DISTRIBUCIÓN</p>
        <div style={{marginTop:9}}><Histogram data={data}/></div>
      </div>
      <div style={{height:1,background:'var(--ink-200)'}}/>
      <div>
        <p style={lbl}>MAPA DE COLOR</p>
        <div style={{marginTop:8,height:11,borderRadius:2,overflow:'hidden',border:'1px solid var(--ink-200)'}}>
          <div style={{height:'100%',background:colormap==='flamara'?'linear-gradient(90deg,#1A1208,#BF3500,#E8541A,#F07030,#F5A030,#FAC860,#FDE8A8)':colormap==='grayscale'?'linear-gradient(90deg,#000,#fff)':colormap==='heatmap'?'linear-gradient(90deg,#00008B,#00C8C8,#00B400,#FFDC00,#DC0000)':'linear-gradient(90deg,#1A1208 50%,#FAF5EC 50%)'}}/>
        </div>
        <div style={{display:'flex',justifyContent:'space-between',marginTop:2}}>
          <span style={{fontFamily:'var(--mono)',fontSize:'.48rem',color:'var(--ink-300)'}}>0</span>
          <span style={{fontFamily:'var(--mono)',fontSize:'.48rem',color:'var(--ink-300)'}}>255</span>
        </div>
      </div>
      {frames.length>0 && <>
        <div style={{height:1,background:'var(--ink-200)'}}/>
        <div>
          <p style={lbl}>FRAMES</p>
          <div style={{marginTop:8,display:'flex',flexDirection:'column',gap:4}}>
            <Row label="Total" val={frames.length} accent/>
            <Row label="Actual" val={currentIdx+1}/>
          </div>
          <button onClick={()=>{setFrames([]);setCurrentIdx(0)}} style={{marginTop:10,width:'100%',padding:'5px',fontFamily:'var(--mono)',fontSize:'.56rem',border:'1.5px solid var(--ink-300)',background:'transparent',color:'var(--ink-500)',cursor:'pointer',borderRadius:2}}>
            VACIAR TIMELINE
          </button>
        </div>
      </>}
    </aside>
  )
}

// ─── TWEAKS PANEL ──────────────────────────────────────────────────────────
function TweaksPanel({ zoom, setZoom, colormap, setColormap, showGrid, setShowGrid, activePreset, loadPreset, onClose }) {
  return (
    <div style={{position:'fixed',bottom:20,right:20,background:'var(--paper)',border:'2px solid var(--ink-900)',boxShadow:'4px 4px 0 var(--o3)',borderRadius:4,padding:18,width:230,zIndex:200}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
        <span style={{fontFamily:'var(--mono)',fontSize:'.62rem',letterSpacing:'.1em',fontWeight:500}}>TWEAKS</span>
        <button onClick={onClose} style={{border:'none',background:'none',cursor:'pointer',color:'var(--ink-500)',fontSize:13}}>✕</button>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:12}}>
        <TwkItem label="ZOOM">
          <input type="range" min={8} max={44} step={4} value={zoom} onChange={e=>setZoom(+e.target.value)} style={{width:'100%',accentColor:'var(--o3)'}}/>
          <span style={{fontFamily:'var(--mono)',fontSize:'.58rem',color:'var(--o3)'}}>{zoom}px</span>
        </TwkItem>
        <TwkItem label="COLORMAP">
          <div style={{display:'flex',gap:3,flexWrap:'wrap'}}>
            {['flamara','grayscale','heatmap','bw'].map(cm => (
              <button key={cm} onClick={()=>setColormap(cm)} style={{padding:'2px 6px',fontFamily:'var(--mono)',fontSize:'.52rem',border:'1.5px solid',cursor:'pointer',borderRadius:1,borderColor:colormap===cm?'var(--o3)':'var(--ink-300)',background:colormap===cm?'var(--o3)':'transparent',color:colormap===cm?'#fff':'var(--ink-700)'}}>
                {cm}
              </button>
            ))}
          </div>
        </TwkItem>
        <TwkItem label="GRILLA">
          <TBtn active={showGrid} onToggle={()=>setShowGrid(g=>!g)} label={showGrid?'ON':'OFF'}/>
        </TwkItem>
        <TwkItem label="PRESET">
          <select value={activePreset||''} onChange={e=>loadPreset(e.target.value)} style={{fontFamily:'var(--mono)',fontSize:'.58rem',width:'100%',padding:'4px',border:'1.5px solid var(--ink-300)',background:'var(--paper)',color:'var(--ink-900)'}}>
            {Object.keys(PRESETS).map(k=><option key={k} value={k}>{k}</option>)}
          </select>
        </TwkItem>
      </div>
    </div>
  )
}

// ─── APP ───────────────────────────────────────────────────────────────────
export default function App() {
  const [data, setData] = useState(() => PRESETS.gradient_h())
  const [colormap, setColormap] = useState('flamara')
  const [zoom, setZoom] = useState(22)
  const [showGrid, setShowGrid] = useState(true)
  const [showCoords, setShowCoords] = useState(false)
  const [hoveredPixel, setHoveredPixel] = useState(null)
  const [rawInput, setRawInput] = useState('')
  const [inputError, setInputError] = useState(null)
  const [parseInfo, setParseInfo] = useState(null)
  const [activePreset, setActivePreset] = useState('gradient_h')
  const [editMode, setEditMode] = useState(false)
  const [editValue, setEditValue] = useState(255)
  const [activeTab, setActiveTab] = useState('presets')
  const [tweaksVisible, setTweaksVisible] = useState(false)
  const [view, setView] = useState('visualizador')

  // IoT
  const [devices, setDevices] = useState(INITIAL_DEVICES)
  const [iotEvents, setIotEvents] = useState([])
  const iotEvtRef = useRef([])

  const pushEvent = useCallback((type, device, msg) => {
    const ev = { type, device, msg, time: ts() }
    iotEvtRef.current = [...iotEvtRef.current.slice(-49), ev]
    setIotEvents([...iotEvtRef.current])
  }, [])

  useEffect(() => {
    INITIAL_DEVICES.forEach(d => {
      if (d.status==='online')        pushEvent('connect',    d.id, `Dispositivo conectado · ${d.ip}`)
      else if (d.status==='warning')  pushEvent('warning',    d.id, `Señal débil detectada (${d.rssi} dBm)`)
      else                            pushEvent('disconnect', d.id, `Sin respuesta desde ${d.lastSeen}`)
    })
    const iv = setInterval(() => {
      setDevices(prev => prev.map(d => {
        if (d.status==='offline') {
          if (Math.random()<0.04) {
            pushEvent('connect', d.id, `Reconexión exitosa`)
            return { ...d, status:'warning', rssi:-79, latency:200, fps:0.3, loss:18, rssiHistory:[...d.rssiHistory.slice(-19),-79], latHistory:[...d.latHistory.slice(-19),200], lastSeen:ts() }
          }
          return d
        }
        const newRssi  = Math.max(-90,Math.min(-40,d.rssi+Math.round((Math.random()-.5)*4)))
        const newLat   = Math.max(5,Math.min(300,d.latency+Math.round((Math.random()-.5)*20)))
        const newLoss  = Math.max(0,Math.min(100,d.loss+(Math.random()-.5)*2))
        const newFps   = Math.max(0,Math.min(10,d.fps+(Math.random()-.5)*.3))
        const newStatus = newRssi<-80?'warning':newRssi<-85?'offline':'online'
        const newBat   = d.battery!==null ? Math.max(0,d.battery-(Math.random()<.1?.1:0)) : null
        if (newStatus!==d.status) {
          if (newStatus==='warning')      pushEvent('warning', d.id, `Señal degradada (${newRssi} dBm)`)
          else if (newStatus==='offline') pushEvent('error',   d.id, `Conexión perdida`)
          else if (d.status!=='online')   pushEvent('connect', d.id, `Señal recuperada (${newRssi} dBm)`)
        } else if (Math.random()<.15) {
          if (newLoss>10) pushEvent('warning', d.id, `Pérdida de paquetes: ${newLoss.toFixed(0)}%`)
          else            pushEvent('data',    d.id, `Frame recibido · ${newFps.toFixed(1)} fps · ${newLat}ms`)
        }
        return {
          ...d, rssi:newRssi, latency:newLat, fps:newFps, loss:parseFloat(newLoss.toFixed(1)),
          status:newStatus,
          rssiHistory:[...d.rssiHistory.slice(-19),newRssi],
          latHistory: [...d.latHistory.slice(-19),newLat],
          battery: newBat!==null?parseFloat(newBat.toFixed(1)):null,
          totalFrames: d.totalFrames+(d.status!=='offline'&&Math.random()<.5?1:0),
          lastSeen: ts(),
          lastFrame: Math.random()<.2 ? PRESETS[Object.keys(PRESETS)[Math.floor(Math.random()*Object.keys(PRESETS).length)]]() : d.lastFrame,
        }
      }))
    }, 2000)
    return () => clearInterval(iv)
  }, [pushEvent])

  // Timeline
  const [frames, setFrames] = useState([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [fps, setFps] = useState(2)
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamMode, setStreamMode] = useState('wave')
  const streamT = useRef(0)
  const playInterval = useRef(null)
  const streamInterval = useRef(null)

  useEffect(() => {
    setRawInput('[' + PRESETS.gradient_h().join(', ') + ']')
  }, [])

  useEffect(() => {
    clearInterval(playInterval.current)
    if (isPlaying && frames.length>1) {
      playInterval.current = setInterval(()=>{
        setCurrentIdx(i => (i+1)%frames.length)
      }, 1000/fps)
    }
    return () => clearInterval(playInterval.current)
  }, [isPlaying, fps, frames.length])

  useEffect(() => {
    if (frames.length>0 && frames[currentIdx]) setData(frames[currentIdx].data)
  }, [currentIdx, frames])

  useEffect(() => {
    clearInterval(streamInterval.current)
    if (isStreaming) {
      streamInterval.current = setInterval(()=>{
        streamT.current += 1
        const newData = STREAM_GEN[streamMode](streamT.current)
        const frame = { id:newId(), data:newData, ts:ts(), label:'stream' }
        setFrames(prev => { const next=[...prev,frame]; setCurrentIdx(next.length-1); return next })
        setData(newData)
      }, 400)
    }
    return () => clearInterval(streamInterval.current)
  }, [isStreaming, streamMode])

  const loadPreset = (key) => {
    const d = PRESETS[key]()
    setData(d); setActivePreset(key)
    setRawInput('['+d.join(', ')+']')
    setInputError(null); setParseInfo(null)
  }

  const handleParse = () => {
    const result = parseInput(rawInput)
    if (!result) { setInputError('No se pudo interpretar los datos.'); return }
    setInputError(null); setData(result.data); setParseInfo(result); setActivePreset(null)
  }

  const handleEdit = (idx) => setData(prev => { const d=[...prev]; d[idx]=editValue; return d })

  const addFrame = () => {
    const frame = { id:newId(), data:[...data], ts:ts(), label:'frame' }
    setFrames(prev => { const next=[...prev,frame]; setCurrentIdx(next.length-1); return next })
  }

  const deleteFrame = (i) => {
    setFrames(prev => { const next=prev.filter((_,j)=>j!==i); setCurrentIdx(ci=>Math.min(ci,Math.max(0,next.length-1))); return next })
  }

  const selectFrame = (i) => { setCurrentIdx(i); if (frames[i]) setData(frames[i].data) }

  const toggleStream = () => {
    if (isStreaming) setIsStreaming(false)
    else { streamT.current=0; setIsStreaming(true); setIsPlaying(false) }
  }

  const handleLoadDeviceFrame = (frameData) => { setData(frameData); setView('visualizador') }

  const warningCount = devices.filter(d=>d.status!=='online').length

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh',overflow:'hidden'}}>
      {/* NAV */}
      <nav style={{background:'rgba(250,245,236,.94)',backdropFilter:'blur(8px)',borderBottom:'2px solid var(--ink-900)',boxShadow:'0 2px 0 var(--o3)',padding:'8px 24px',display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0,zIndex:50}}>
        <div style={{display:'flex',alignItems:'center',gap:14}}>
          <span style={{fontFamily:'var(--mono)',fontSize:'.75rem',fontWeight:500,letterSpacing:'.08em'}}>FLAMARA<span style={{color:'var(--o3)'}}>.</span>PIX</span>
          <div style={{width:1,height:14,background:'var(--ink-300)'}}/>
          <span style={{fontFamily:'var(--mono)',fontSize:'.58rem',color:'var(--ink-500)',letterSpacing:'.1em'}}>PIXEL DASHBOARD — 16×16</span>
          {isStreaming && (
            <div style={{display:'flex',alignItems:'center',gap:5}}>
              <div style={{width:6,height:6,borderRadius:'50%',background:'var(--o3)',animation:'pulse 1s infinite'}}/>
              <span style={{fontFamily:'var(--mono)',fontSize:'.55rem',color:'var(--o3)',letterSpacing:'.08em'}}>LIVE</span>
            </div>
          )}
          <div style={{display:'flex',alignItems:'center',gap:6,padding:'3px 10px',border:'1px solid var(--ink-200)',borderRadius:20,background:'rgba(250,245,236,.6)'}}>
            {devices.map(d => (
              <div key={d.id} title={`${d.id} — ${STATUS_LABEL[d.status]}`} style={{width:7,height:7,borderRadius:'50%',background:STATUS_COLOR[d.status],boxShadow:d.status!=='offline'?`0 0 4px ${STATUS_COLOR[d.status]}`:'none',animation:d.status==='online'?'pulse 3s infinite':'none',cursor:'default'}}/>
            ))}
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <div style={{display:'flex',border:'1.5px solid var(--ink-900)',borderRadius:3,overflow:'hidden'}}>
            {[['visualizador','VISUALIZADOR'],['dispositivos','DISPOSITIVOS']].map(([k,l]) => (
              <button key={k} onClick={()=>setView(k)} style={{fontFamily:'var(--mono)',fontSize:'.58rem',letterSpacing:'.08em',padding:'4px 12px',border:'none',cursor:'pointer',background:view===k?'var(--ink-900)':'transparent',color:view===k?'var(--o5)':'var(--ink-700)',transition:'all .15s',borderRight:k==='visualizador'?'1px solid var(--ink-900)':'none'}}>
                {l}
                {k==='dispositivos' && warningCount>0 && (
                  <span style={{marginLeft:5,display:'inline-flex',alignItems:'center',justifyContent:'center',width:14,height:14,borderRadius:'50%',background:'var(--o3)',color:'#fff',fontSize:'.5rem',fontWeight:700,verticalAlign:'middle'}}>
                    {warningCount}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div style={{width:1,height:14,background:'var(--ink-300)'}}/>
          {['flamara','grayscale','heatmap','bw'].map(cm => (
            <button key={cm} onClick={()=>setColormap(cm)} style={{fontFamily:'var(--mono)',fontSize:'.58rem',letterSpacing:'.08em',textTransform:'uppercase',padding:'3px 9px',border:'1.5px solid',cursor:'pointer',borderColor:colormap===cm?'var(--o3)':'var(--ink-300)',background:colormap===cm?'var(--o3)':'transparent',color:colormap===cm?'#fff':'var(--ink-500)',borderRadius:2,transition:'all .15s'}}>
              {cm}
            </button>
          ))}
        </div>
      </nav>

      {/* BODY */}
      <div style={{display:'flex',flex:1,overflow:'hidden',minHeight:0}}>
        {view==='dispositivos' ? (
          <DeviceMonitor devices={devices} colormap={colormap} onLoadFrame={handleLoadDeviceFrame} events={iotEvents}/>
        ) : (<>
          <SidebarLeft
            activeTab={activeTab} setActiveTab={setActiveTab}
            colormap={colormap} activePreset={activePreset} loadPreset={loadPreset}
            rawInput={rawInput} setRawInput={setRawInput}
            inputError={inputError} parseInfo={parseInfo} handleParse={handleParse}
            data={data} editMode={editMode} setEditMode={setEditMode}
            editValue={editValue} setEditValue={setEditValue} setData={setData}
          />

          <main style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',overflow:'auto',gap:16,padding:20}}>
            <PixelGrid data={data} colormap={colormap} zoom={zoom} showGrid={showGrid} showCoords={showCoords} onHover={setHoveredPixel} hoveredPixel={hoveredPixel} onEdit={handleEdit} editMode={editMode}/>
            <div style={{display:'flex',gap:14,alignItems:'center'}}>
              <div style={{display:'flex',alignItems:'center',gap:7}}>
                <span style={{fontFamily:'var(--mono)',fontSize:'.58rem',color:'var(--ink-500)',letterSpacing:'.08em'}}>ZOOM</span>
                <button onClick={()=>setZoom(z=>Math.max(8,z-4))} style={btnS}>−</button>
                <span style={{fontFamily:'var(--mono)',fontSize:'.68rem',color:'var(--ink-900)',minWidth:38,textAlign:'center'}}>{zoom}px</span>
                <button onClick={()=>setZoom(z=>Math.min(44,z+4))} style={btnS}>+</button>
              </div>
              <div style={{width:1,height:14,background:'var(--ink-300)'}}/>
              <TBtn active={showGrid}   onToggle={()=>setShowGrid(g=>!g)}   label="GRILLA"/>
              <TBtn active={showCoords} onToggle={()=>{ setShowCoords(c=>!c); setZoom(z=>z<28?28:z) }} label="VALORES"/>
            </div>
          </main>

          <SidebarRight
            hoveredPixel={hoveredPixel} data={data} colormap={colormap}
            frames={frames} currentIdx={currentIdx}
            setFrames={setFrames} setCurrentIdx={setCurrentIdx}
          />
        </>)}
      </div>

      {/* TIMELINE */}
      <Timeline
        frames={frames} currentIdx={currentIdx}
        onSelect={selectFrame} onDelete={deleteFrame}
        colormap={colormap}
        isPlaying={isPlaying} onPlay={()=>setIsPlaying(true)} onPause={()=>setIsPlaying(false)}
        fps={fps} onFpsChange={setFps}
        onAddFrame={addFrame}
        isStreaming={isStreaming} onToggleStream={toggleStream}
        streamMode={streamMode} onStreamModeChange={setStreamMode}
      />

      {tweaksVisible && (
        <TweaksPanel
          zoom={zoom} setZoom={setZoom}
          colormap={colormap} setColormap={setColormap}
          showGrid={showGrid} setShowGrid={setShowGrid}
          activePreset={activePreset} loadPreset={loadPreset}
          onClose={()=>setTweaksVisible(false)}
        />
      )}
    </div>
  )
}
