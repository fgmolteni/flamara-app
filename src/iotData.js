import { ts, PRESETS } from './utils.js'

export const DEVICE_TYPES = {
  'PIR':     { label:'PIR Sensor', icon:'◉' },
  'CAM':     { label:'Cámara',     icon:'⬛' },
  'THERMAL': { label:'Térmica',    icon:'◈' },
  'MOTION':  { label:'Movimiento', icon:'◎' },
}

export const STATUS_COLOR = { online:'#4a9e6a', warning:'var(--o4)', offline:'var(--o2)' }
export const STATUS_LABEL = { online:'EN LÍNEA', warning:'DÉBIL', offline:'SIN SEÑAL' }

export function rssiQuality(v) {
  if (v===null) return 0
  if (v>=-55) return 4
  if (v>=-65) return 3
  if (v>=-75) return 2
  return 1
}

function makeDevice(id, typeKey, ip, status, rssi, latency, fps, loss, battery, presetKey) {
  return {
    id, typeKey, ip, status,
    rssi: rssi ?? null,
    latency: latency ?? null,
    fps, loss, battery,
    rssiHistory: rssi ? Array.from({length:20},()=>rssi+Math.round((Math.random()-.5)*6)) : [],
    latHistory:  latency ? Array.from({length:20},()=>latency+Math.round((Math.random()-.5)*20)) : [],
    lastFrame: PRESETS[presetKey](),
    lastSeen: ts(),
    totalFrames: Math.floor(Math.random()*800)+100,
    alerts: [],
  }
}

export const INITIAL_DEVICES = [
  makeDevice('FLM-PIR-001','PIR',    '192.168.1.101','online', -52,  23, 2.4,  0, 87, 'circle'),
  makeDevice('FLM-PIR-002','PIR',    '192.168.1.102','warning',-78, 148, 0.8, 14, 31, 'noise'),
  makeDevice('FLM-CAM-003','CAM',    '192.168.1.103','online', -61,  38, 5.0,  1,null,'sine'),
  makeDevice('FLM-THM-004','THERMAL','192.168.1.104','offline',null,null, 0, 100, 12, 'gradient_v'),
  makeDevice('FLM-MOT-005','MOTION', '192.168.1.105','online', -55,  31, 3.1,  2, 73, 'diagonal'),
]
