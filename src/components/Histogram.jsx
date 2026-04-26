export function Histogram({ data }) {
  const bins = Array(16).fill(0)
  data.forEach(v => { bins[Math.min(15,Math.floor(v/16))]++ })
  const maxBin = Math.max(...bins,1)
  return (
    <div style={{display:'flex',alignItems:'flex-end',gap:2,height:48}}>
      {bins.map((b,i) => (
        <div key={i} style={{flex:1,height:'100%',display:'flex',alignItems:'flex-end'}}>
          <div style={{width:'100%',height:`${(b/maxBin)*44}px`,background:'linear-gradient(to top,var(--o3),var(--o5))',borderRadius:'1px 1px 0 0',minHeight:b>0?2:0,transition:'height .3s'}}/>
        </div>
      ))}
    </div>
  )
}
