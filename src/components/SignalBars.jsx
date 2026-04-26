import { rssiQuality } from '../iotData.js'

export function SignalBars({ rssi }) {
  const q = rssiQuality(rssi)
  const barColor = q>=3 ? '#4a9e6a' : q===2 ? 'var(--o5)' : 'var(--o2)'
  return (
    <div style={{display:'flex',alignItems:'flex-end',gap:2,height:14}}>
      {[1,2,3,4].map(lvl => (
        <div key={lvl} style={{
          width:4, height:3+lvl*2.5,
          borderRadius:1,
          background: lvl<=q ? barColor : 'var(--ink-200)',
          transition:'background .3s',
        }}/>
      ))}
    </div>
  )
}
