export function Sparkline({ values, color='var(--o3)', w=80, h=24 }) {
  if (!values || values.length < 2) return <svg width={w} height={h}></svg>
  const mn=Math.min(...values), mx=Math.max(...values), rng=mx-mn||1
  const pts = values.map((v,i)=>`${(i/(values.length-1))*w},${h-((v-mn)/rng)*(h-2)-1}`).join(' ')
  const lx = (values.length-1)/(values.length-1)*w
  const ly = h-((values[values.length-1]-mn)/rng)*(h-2)-1
  return (
    <svg width={w} height={h} style={{display:'block',overflow:'visible'}}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" opacity=".8"/>
      <circle cx={lx} cy={ly} r="2.5" fill={color}/>
    </svg>
  )
}
