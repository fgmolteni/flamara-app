export function Row({ label, val, accent }) {
  return (
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}>
      <span style={{fontFamily:'var(--mono)',fontSize:'.58rem',color:'var(--ink-500)'}}>{label}</span>
      <span style={{fontFamily:'var(--mono)',fontSize:'.62rem',color:accent?'var(--o3)':'var(--ink-900)',fontWeight:accent?500:400}}>{val}</span>
    </div>
  )
}

export function TBtn({ active, onToggle, label }) {
  return (
    <button onClick={onToggle} style={{padding:'3px 9px',fontFamily:'var(--mono)',fontSize:'.58rem',letterSpacing:'.08em',border:'1.5px solid',cursor:'pointer',borderRadius:2,borderColor:active?'var(--o3)':'var(--ink-300)',background:active?'rgba(232,84,26,.1)':'transparent',color:active?'var(--o3)':'var(--ink-500)',transition:'all .15s'}}>
      {label}
    </button>
  )
}

export function TwkItem({ label, children }) {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:4}}>
      <span style={{fontFamily:'var(--mono)',fontSize:'.52rem',color:'var(--ink-500)',letterSpacing:'.1em'}}>{label}</span>
      {children}
    </div>
  )
}

export const btnS = {width:26,height:26,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'var(--mono)',fontSize:'.8rem',border:'1.5px solid var(--ink-300)',background:'transparent',color:'var(--ink-700)',cursor:'pointer',borderRadius:2}
export const lbl = {fontFamily:'var(--mono)',fontSize:'.55rem',letterSpacing:'.12em',textTransform:'uppercase',color:'var(--o3)'}
