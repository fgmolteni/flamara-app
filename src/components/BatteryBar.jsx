export function BatteryBar({ level }) {
  if (level===null) return <span style={{fontFamily:'var(--mono)',fontSize:'.55rem',color:'var(--ink-300)'}}>AC</span>
  const color = level>50 ? '#4a9e6a' : level>20 ? 'var(--o5)' : 'var(--o2)'
  return (
    <div style={{display:'flex',alignItems:'center',gap:4}}>
      <div style={{width:24,height:9,border:'1.5px solid var(--ink-300)',borderRadius:2,padding:'1px',position:'relative'}}>
        <div style={{width:`${level}%`,height:'100%',background:color,borderRadius:1,transition:'width .5s'}}/>
        <div style={{position:'absolute',right:-4,top:'50%',transform:'translateY(-50%)',width:3,height:5,background:'var(--ink-300)',borderRadius:'0 1px 1px 0'}}/>
      </div>
      <span style={{fontFamily:'var(--mono)',fontSize:'.52rem',color}}>{level}%</span>
    </div>
  )
}
