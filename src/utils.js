let frameIdCounter = 0
export const newId = () => ++frameIdCounter

export function ts() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}.${String(d.getMilliseconds()).padStart(3,'0')}`
}

export const PRESETS = {
  gradient_h:   () => Array.from({length:256}, (_,i) => Math.round((i%16)/15*255)),
  gradient_v:   () => Array.from({length:256}, (_,i) => Math.round(Math.floor(i/16)/15*255)),
  checkerboard: () => Array.from({length:256}, (_,i) => { const r=Math.floor(i/16),c=i%16; return (r+c)%2===0?255:0 }),
  diagonal:     () => Array.from({length:256}, (_,i) => { const r=Math.floor(i/16),c=i%16; return Math.round((r+c)/30*255) }),
  circle:       () => Array.from({length:256}, (_,i) => { const r=Math.floor(i/16)-7.5,c=(i%16)-7.5; return Math.max(0,Math.round((1-Math.sqrt(r*r+c*c)/11)*255)) }),
  cross:        () => Array.from({length:256}, (_,i) => { const r=Math.floor(i/16),c=i%16; return (r===7||r===8||c===7||c===8)?255:0 }),
  sine:         () => Array.from({length:256}, (_,i) => { const r=Math.floor(i/16),c=i%16; return Math.round((Math.sin(c/15*Math.PI*2+r/15*Math.PI)*.5+.5)*255) }),
  noise:        () => Array.from({length:256}, () => Math.floor(Math.random()*256)),
}

export const STREAM_GEN = {
  wave:   (t) => Array.from({length:256}, (_,i) => { const r=Math.floor(i/16),c=i%16; return Math.round((Math.sin(c/15*Math.PI*2-t*0.6+r*0.3)*0.5+0.5)*255) }),
  ripple: (t) => Array.from({length:256}, (_,i) => { const r=Math.floor(i/16)-7.5,c=(i%16)-7.5,d=Math.sqrt(r*r+c*c); return Math.round((Math.sin(d*1.2-t*0.8)*0.5+0.5)*255) }),
  rotate: (t) => Array.from({length:256}, (_,i) => { const r=(Math.floor(i/16)-7.5)/7.5,c=((i%16)-7.5)/7.5,ang=Math.atan2(r,c)+t*0.4; return Math.round((Math.sin(ang*3)*0.5+0.5)*255) }),
  scan:   (t) => Array.from({length:256}, (_,i) => { const row=Math.floor(i/16),sl=Math.floor(t*2)%16,dist=Math.min(Math.abs(row-sl),16-Math.abs(row-sl)); return Math.max(0,Math.round((1-dist/8)*255)) }),
  plasma: (t) => Array.from({length:256}, (_,i) => { const r=Math.floor(i/16)/15,c=(i%16)/15,v=Math.sin(r*6+t)+Math.sin(c*6+t)+Math.sin((r+c)*4+t); return Math.round((v/3+1)*0.5*255) }),
}

export function parseInput(text) {
  try {
    const cleaned = text.replace(/[\[\]]/g,'').split(/[\s,;]+/).filter(Boolean)
    const nums = cleaned.map(Number).filter(n => !isNaN(n))
    if (nums.length === 0) return null
    const max = Math.max(...nums), min = Math.min(...nums), range = max-min||1
    const normalized = nums.map(n => Math.round((n-min)/range*255))
    const out = Array.from({length:256}, (_,i) => normalized[i]??0)
    return { data:out, min, max, original_len:nums.length }
  } catch { return null }
}

export function calcStats(data) {
  const vals = data.slice(0,256)
  const mean = vals.reduce((a,b)=>a+b,0)/256
  const sorted = [...vals].sort((a,b)=>a-b)
  const median = (sorted[127]+sorted[128])/2
  const std = Math.sqrt(vals.reduce((a,b)=>a+(b-mean)**2,0)/256)
  return { mean:mean.toFixed(1), median:median.toFixed(1), std:std.toFixed(1), min:Math.min(...vals), max:Math.max(...vals) }
}

export function applyColormap(v, mode) {
  const t = v/255
  if (mode==='grayscale') return `rgb(${v},${v},${v})`
  if (mode==='bw') return v>127?'#FAF5EC':'#1A1208'
  if (mode==='heatmap') {
    const stops=[[0,0,139],[0,200,200],[0,180,0],[255,220,0],[220,0,0]]
    const seg=t*(stops.length-1),i=Math.min(Math.floor(seg),stops.length-2),f=seg-i
    const a=stops[i],b=stops[i+1]
    return `rgb(${Math.round(a[0]+(b[0]-a[0])*f)},${Math.round(a[1]+(b[1]-a[1])*f)},${Math.round(a[2]+(b[2]-a[2])*f)})`
  }
  const stops=[[26,18,8],[122,30,0],[191,53,0],[232,84,26],[240,112,48],[245,160,48],[250,200,96],[253,232,168]]
  const seg=t*(stops.length-1),i=Math.min(Math.floor(seg),stops.length-2),f=seg-i
  const a=stops[i],b=stops[i+1]
  return `rgb(${Math.round(a[0]+(b[0]-a[0])*f)},${Math.round(a[1]+(b[1]-a[1])*f)},${Math.round(a[2]+(b[2]-a[2])*f)})`
}
