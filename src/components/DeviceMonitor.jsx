import { useState, useEffect, useRef } from 'react'
import { DEVICE_TYPES, STATUS_COLOR, STATUS_LABEL, rssiQuality } from '../iotData.js'
import { Sparkline } from './Sparkline.jsx'
import { SignalBars } from './SignalBars.jsx'
import { BatteryBar } from './BatteryBar.jsx'
import { Minimap } from './Minimap.jsx'

function MetricCell({ label, val, warn, err }) {
  const color = err ? 'var(--o2)' : warn ? 'var(--o4)' : 'var(--ink-900)'
  return (
    <div style={{background:'var(--paper)',border:'1px solid var(--ink-200)',borderRadius:2,padding:'5px 7px',textAlign:'center'}}>
      <div style={{fontFamily:'var(--mono)',fontSize:'.44rem',color:'var(--ink-400)',letterSpacing:'.08em',marginBottom:2}}>{label}</div>
      <div style={{fontFamily:'var(--mono)',fontSize:'.68rem',fontWeight:500,color}}>{val}</div>
    </div>
  )
}

function DeviceCard({ device, colormap, onSelect, isSelected }) {
  const type = DEVICE_TYPES[device.typeKey]
  const statusColor = STATUS_COLOR[device.status]
  return (
    <div className="dev-card" onClick={()=>onSelect(device.id)}
      style={{border:`1.5px solid ${isSelected?'var(--o3)':'var(--ink-200)'}`,borderRadius:3,background:'rgba(250,245,236,.9)',padding:14,cursor:'pointer',boxShadow:isSelected?'3px 3px 0 var(--o3)':'2px 2px 0 var(--ink-200)'}}>

      {/* Header */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10}}>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <div style={{width:8,height:8,borderRadius:'50%',background:statusColor,boxShadow:device.status!=='offline'?`0 0 6px ${statusColor}`:'none',animation:device.status!=='offline'?'pulse 2s infinite':'none'}}/>
          <div>
            <div style={{fontFamily:'var(--mono)',fontSize:'.68rem',fontWeight:500,color:'var(--ink-900)',letterSpacing:'.04em'}}>{device.id}</div>
            <div style={{fontFamily:'var(--mono)',fontSize:'.52rem',color:'var(--ink-500)'}}>{type.label} · {device.ip}</div>
          </div>
        </div>
        <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:2}}>
          <span style={{fontFamily:'var(--mono)',fontSize:'.5rem',padding:'2px 6px',border:`1px solid ${statusColor}`,color:statusColor,borderRadius:2,letterSpacing:'.08em'}}>{STATUS_LABEL[device.status]}</span>
          <BatteryBar level={device.battery}/>
        </div>
      </div>

      {/* Signal row */}
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10,padding:'8px 10px',background:'var(--paper-2)',borderRadius:2}}>
        {device.status!=='offline' ? <>
          <SignalBars rssi={device.rssi}/>
          <span style={{fontFamily:'var(--mono)',fontSize:'.6rem',color:'var(--ink-700)',minWidth:60}}>{device.rssi} dBm</span>
          <Sparkline values={device.rssiHistory} color={rssiQuality(device.rssi)>=3?'#4a9e6a':rssiQuality(device.rssi)===2?'var(--o5)':'var(--o2)'} w={80} h={20}/>
        </> : (
          <span style={{fontFamily:'var(--mono)',fontSize:'.6rem',color:'var(--ink-300)',letterSpacing:'.06em'}}>SIN CONEXIÓN — último contacto {device.lastSeen}</span>
        )}
      </div>

      {/* Metrics */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:6,marginBottom:10}}>
        <MetricCell label="LATENCIA" val={device.status!=='offline'?`${device.latency}ms`:'—'} warn={device.latency>100}/>
        <MetricCell label="FPS RX" val={device.status!=='offline'?`${device.fps.toFixed(1)}`:'—'}/>
        <MetricCell label="PÉRDIDA" val={`${device.loss}%`} warn={device.loss>5} err={device.loss>20}/>
      </div>

      {/* Footer */}
      <div style={{display:'flex',alignItems:'center',gap:10}}>
        <div style={{border:'1px solid var(--ink-200)',borderRadius:1,overflow:'hidden',flexShrink:0}}>
          <Minimap data={device.lastFrame} colormap={colormap} size={32}/>
        </div>
        <div style={{flex:1,display:'flex',flexDirection:'column',gap:2}}>
          <div style={{display:'flex',justifyContent:'space-between'}}>
            <span style={{fontFamily:'var(--mono)',fontSize:'.5rem',color:'var(--ink-400)'}}>ÚLTIMO FRAME</span>
            <span style={{fontFamily:'var(--mono)',fontSize:'.5rem',color:'var(--ink-300)'}}>{device.lastSeen}</span>
          </div>
          <div style={{display:'flex',justifyContent:'space-between'}}>
            <span style={{fontFamily:'var(--mono)',fontSize:'.5rem',color:'var(--ink-400)'}}>TOTAL RX</span>
            <span style={{fontFamily:'var(--mono)',fontSize:'.52rem',color:'var(--o3)',fontWeight:500}}>{device.totalFrames.toLocaleString()}</span>
          </div>
          {device.status!=='offline' && <Sparkline values={device.latHistory} color='var(--o5)' w={120} h={14}/>}
        </div>
      </div>
    </div>
  )
}

function EventLog({ events }) {
  const logRef = useRef()
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [events])
  const ECOLOR = { data:'var(--ink-500)', warning:'var(--o4)', error:'var(--o2)', connect:'#4a9e6a', disconnect:'var(--o2)' }
  const EICON  = { data:'→', warning:'⚠', error:'✕', connect:'↑', disconnect:'↓' }
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <div style={{padding:'10px 14px',borderBottom:'1px solid var(--ink-200)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <span style={{fontFamily:'var(--mono)',fontSize:'.55rem',letterSpacing:'.12em',color:'var(--o3)'}}>LOG DE EVENTOS</span>
        <span style={{fontFamily:'var(--mono)',fontSize:'.52rem',color:'var(--ink-300)'}}>{events.length}</span>
      </div>
      <div ref={logRef} style={{flex:1,overflowY:'auto',padding:'6px 0'}}>
        {events.length===0 && <p style={{fontFamily:'var(--mono)',fontSize:'.6rem',color:'var(--ink-300)',padding:'12px 14px'}}>Sin eventos aún…</p>}
        {events.map((ev,i) => (
          <div key={i} style={{display:'flex',gap:8,padding:'5px 14px',borderBottom:'1px solid rgba(0,0,0,.04)',animation:'fadeIn .2s ease'}}>
            <span style={{fontFamily:'var(--mono)',fontSize:'.62rem',color:ECOLOR[ev.type],flexShrink:0,minWidth:10}}>{EICON[ev.type]}</span>
            <div style={{flex:1,minWidth:0}}>
              <div style={{display:'flex',justifyContent:'space-between',gap:6}}>
                <span style={{fontFamily:'var(--mono)',fontSize:'.56rem',color:'var(--ink-700)',fontWeight:500,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{ev.device}</span>
                <span style={{fontFamily:'var(--mono)',fontSize:'.5rem',color:'var(--ink-300)',flexShrink:0}}>{ev.time}</span>
              </div>
              <span style={{fontFamily:'var(--mono)',fontSize:'.55rem',color:'var(--ink-500)',lineHeight:1.3}}>{ev.msg}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function DeviceMonitor({ devices, colormap, onLoadFrame, events }) {
  const [selected, setSelected] = useState(null)
  const online  = devices.filter(d=>d.status==='online').length
  const warning = devices.filter(d=>d.status==='warning').length
  const offline = devices.filter(d=>d.status==='offline').length
  const totalFrames = devices.reduce((a,d)=>a+d.totalFrames,0)

  return (
    <div style={{display:'flex',flex:1,overflow:'hidden',minHeight:0}}>
      <div style={{flex:1,overflowY:'auto',padding:20,display:'flex',flexDirection:'column',gap:16}}>
        {/* Summary */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:10}}>
          {[
            ['DISPOSITIVOS', devices.length, 'var(--ink-900)'],
            ['EN LÍNEA', online, '#4a9e6a'],
            ['ADVERTENCIA', warning, 'var(--o4)'],
            ['SIN SEÑAL', offline, 'var(--o2)'],
            ['FRAMES RX', totalFrames.toLocaleString(), 'var(--o3)'],
          ].map(([l,v,c]) => (
            <div key={l} style={{padding:'12px 14px',border:'1.5px solid var(--ink-200)',borderRadius:3,background:'rgba(250,245,236,.9)'}}>
              <div style={{fontFamily:'var(--mono)',fontSize:'.5rem',letterSpacing:'.1em',color:'var(--ink-400)',marginBottom:4}}>{l}</div>
              <div style={{fontFamily:'var(--serif)',fontSize:'1.6rem',color:c,lineHeight:1}}>{v}</div>
            </div>
          ))}
        </div>

        {/* Device cards */}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          {devices.map(d => (
            <div key={d.id} style={{display:'flex',flexDirection:'column',gap:6}}>
              <DeviceCard device={d} colormap={colormap} onSelect={setSelected} isSelected={selected===d.id}/>
              {selected===d.id && (
                <button onClick={()=>onLoadFrame(d.lastFrame)} style={{fontFamily:'var(--mono)',fontSize:'.58rem',letterSpacing:'.08em',padding:'6px',border:'1.5px solid var(--o3)',background:'rgba(232,84,26,.08)',color:'var(--o3)',cursor:'pointer',borderRadius:2,transition:'all .15s'}}>
                  CARGAR ÚLTIMO FRAME EN VISUALIZADOR →
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Event log */}
      <div style={{width:280,flexShrink:0,borderLeft:'1.5px solid var(--ink-300)',background:'rgba(250,245,236,.7)',display:'flex',flexDirection:'column',overflowY:'hidden'}}>
        <EventLog events={events||[]}/>
      </div>
    </div>
  )
}
