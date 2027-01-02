import { useState } from 'react'
import { useI18n } from '../i18n/i18n'
import './readingFigure.css'

type Label = [string,string]
function useLabel() {
  const en = useI18n().locale === 'en'
  return (label:Label) => label[en ? 1 : 0]
}

export function Measure({name,rows,unit=''}:{name:string|Label;rows:[string|Label,number][];unit?:string}) {
  const label = useLabel()
  const peak = Math.max(...rows.map(([,n])=>Math.abs(n)),1e-9)
  if (!Number.isFinite(peak)) return null
  return <figure className="reading-figure">
    <figcaption>{typeof name==='string'?name:label(name)} {unit && '('+unit+')'}</figcaption>
    {rows.map(([key,n],i)=><div className="measure" key={i}>
      <span>{typeof key==='string'?key:label(key)}</span>
      <i><b style={{width:100*Math.abs(n)/peak+'%',background:n<0?'#ba5734':undefined}}/></i>
      <strong>{Number(n.toPrecision(4))}</strong>
    </div>)}
  </figure>
}

export function Orbit({bp,lp}:{bp:number;lp:number}) {
  const [angle,setAngle] = useState(90)
  const label = useLabel()
  const n = bp+lp
  if (n<2 || n>6) return null
  const ring = (count:number) => Array.from({length:count},(_,j)=>[Math.cos(j*2*Math.PI/count),Math.sin(j*2*Math.PI/count),0])
  // 三角雙錐先保留赤道孤電子對，八面體的兩個孤電子對相對。
  const coords = n===4 ? [[1,1,1],[-1,-1,1],[1,-1,-1],[-1,1,-1]].map(v=>v.map(c=>c/Math.sqrt(3)))
    : n===5 ? [[0,0,1],[0,0,-1],...ring(3)]
    : n===6 ? [...ring(4),[0,0,1],[0,0,-1]] : ring(n)
  const a = angle*Math.PI/180
  const atoms = coords.map(([x,y,z],i)=>{
    const u=x*Math.cos(a)-z*Math.sin(a), v=x*Math.sin(a)+z*Math.cos(a)
    return {x:170+107*u,y:125-107*(.94*y-Math.sqrt(1-.94**2)*v),z:Math.sqrt(1-.94**2)*y+.94*v,lone:i>=bp}
  }).sort((p,q)=>p.z-q.z)
  const caption = label(['電子域立體投影 · 綠色為鍵結，橘色雙點為孤電子對','Electron domains · green bonds, orange lone pairs'])
  return <figure className="reading-figure">
    <figcaption>{caption}</figcaption>
    <svg viewBox="0 0 340 250" role="img" aria-label={caption+' AX'+bp+'E'+lp}>
      {atoms.map(({x,y,lone},i)=><line key={i} x1="170" y1="125" x2={x} y2={y} stroke={lone?'#be622a':'#488174'} strokeDasharray={lone?'4 5':undefined} strokeWidth={lone?2:5}/>)}
      {[...atoms,{x:170,y:125,z:0,lone:false,center:true}].sort((p,q)=>p.z-q.z).map((p,i)=>
        <g transform={'translate('+p.x+' '+p.y+') scale('+(1+.24*p.z)+')'} key={i}>
          {p.lone ? <g fill="#b55729"><circle cx="-7" r="6"/><circle cx="7" r="6"/></g> :
          <><circle r={'center' in p?20:14} fill={'center' in p?'#344565':'#287968'}/><ellipse cx="-4" cy="-6" rx="6" ry="3" fill="#ffffff66"/></>}
        </g>)}
    </svg>
    <label>{label(['旋轉理想電子域模型','Rotate ideal domain model'])} · {angle}°
      <input type="range" min="0" max="360" value={angle} onChange={e=>setAngle(Number(e.target.value))}/>
    </label>
  </figure>
}

export function Reaction() {
  const label = useLabel()
  const [end,setEnd]=useState(40)
  const [cat,setCat]=useState(false)
  const barrier=cat?65:100
  return <figure className="reading-figure">
    <figcaption>{label(['反應能量示意 · 催化劑改變活化能，不改變反應熱','Reaction profile · a catalyst changes the barrier but not ΔH'])}</figcaption>
    <svg viewBox="0 0 340 210" aria-label={'ΔH = '+end} role="img">
      <path d="M20 12V183H325" fill="none" stroke="currentColor"/>
      {[100,barrier].map((b,i)=><path key={i} d={'M28 130C110 130 96 '+(130-b)+' 170 '+(130-b)+'S240 '+(130-end)+' 313 '+(130-end)}
        fill="none" stroke={i?'#348578':'#b75f33'} strokeDasharray={i?undefined:'5 5'} strokeWidth={i?4:2}/>)}
      <text x="170" y={119-barrier} textAnchor="middle" fill="currentColor">Eₐ = {barrier}</text>
      <text x="220" y="204" fill="currentColor">{label(['反應進程','Reaction progress'])}</text>
    </svg>
    <label>ΔH = {end} kJ/mol<input type="range" min="-40" max="40" step="5" value={end} onChange={e=>setEnd(Number(e.target.value))}/></label>
    <label><input type="checkbox" checked={cat} onChange={e=>setCat(e.target.checked)}/> {label(['加入催化劑','Add catalyst'])}</label>
  </figure>
}

export function Surface() {
  const label=useLabel()
  const [spin,setSpin]=useState(25)
  const a=spin*Math.PI/180
  function project(x:number,y:number) {
    return [180+62*(x*Math.cos(a)-y*Math.sin(a)),157+29*(x*Math.sin(a)+y*Math.cos(a))-29*(x*x+2*y*y)].join(',')
  }
  const samples=Array.from({length:21},(_,i)=>(i-10)/8)
  return <figure className="reading-figure">
    <figcaption>z = x² + 2y² · ∇z = (2x, 4y)</figcaption>
    <svg viewBox="0 0 360 184" role="img" aria-label={label(['橢圓拋物面，中心最低','Elliptic paraboloid with minimum at its centre'])}>
      {samples.map(t=><g key={t} fill="none" strokeWidth="1.3"><polyline stroke="#357767" points={samples.map(x=>project(x,t)).join(' ')}/><polyline stroke="#af653d" points={samples.map(y=>project(t,y)).join(' ')}/></g>)}
      <circle cx="180" cy="157" r="5" fill="#bd4726"/>
    </svg>
    <label>{label(['旋轉曲面，觀察哪個方向上升較快','Rotate the surface and compare the two slopes'])} · {spin}°
      <input type="range" min="0" max="360" value={spin} onChange={e=>setSpin(Number(e.target.value))}/>
    </label>
  </figure>
}

export function Sampling({f,x,h,area,b,n}:{f:(x:number)=>number;x:number;h:number;area:boolean;b:number;n:number}) {
  const label=useLabel()
  const rows:[string,number][]=[]
  for (const scale of [1,2,4]) {
    if (area) {
      const count=Math.min(2048,n*scale), width=(b-x)/count
      let sum=0
      for (let j=0;j<count;j++) sum+=width*f(x+(j+.5)*width)
      rows.push(['n = '+count,sum])
    } else {
      const delta=h/scale
      if (!delta) return null
      rows.push(['h = '+Number(delta.toPrecision(4)),(f(x+delta)-f(x))/delta])
    }
  }
  return <Measure name={area?labelPairArea:labelPairSlope} rows={rows} unit={label(['長條為絕對值','absolute bar lengths'])}/>
}
const labelPairArea:Label=['中點和 · 加倍切片','Midpoint sums · double the slices']
const labelPairSlope:Label=['割線斜率 · 縮小水平間距','Secant slopes · halve the interval']

export function Interference() {
  const label=useLabel()
  const [phase,setPhase]=useState(90)
  const offset=phase*Math.PI/180
  const samples=Array.from({length:201},(_,i)=>i*Math.PI/50)
  return <figure className="reading-figure">
    <figcaption>{label(['兩個等幅正弦波 · 粗線為疊加結果','Equal sine waves · bold line is their sum'])}</figcaption>
    <svg viewBox="0 0 340 156" aria-label={'A = '+(2*Math.abs(Math.cos(offset/2))).toFixed(2)} role="img">
      <path d="M10 78H330" stroke="currentColor" opacity=".4"/>
      {[0,1,2].map(j=><polyline key={j} points={samples.map((x,i)=>{
        const u=Math.sin(x),v=Math.sin(x+offset)
        return (10+i*1.6)+','+(78-34*[u,v,u+v][j])
      }).join(' ')} fill="none" stroke={['#bd6741','#5679a2','#348678'][j]} strokeWidth={j===2?4:2} strokeDasharray={j===1?'4 3':undefined}/>)}
    </svg>
    <label>Δφ = {phase}° · A = {(2*Math.abs(Math.cos(offset/2))).toFixed(2)}
      <input type="range" min="0" max="360" step="15" value={phase} onChange={e=>setPhase(Number(e.target.value))}/>
    </label>
  </figure>
}

export function Attention({tokens,weights,at}:{tokens:string[];weights:number[];at:number}) {
  const label=useLabel()
  return <figure className="reading-figure">
    <figcaption>{tokens[at]} · {label(['注意力分布，線寬代表權重','Attention distribution · width encodes weight'])}</figcaption>
    <svg viewBox="0 0 360 154" aria-label={tokens.map((t,i)=>t+' '+weights[i]).join(', ')} role="img" textAnchor="middle" fill="currentColor" fontSize="15">
      <text x="180" y="17">{tokens[at]}</text>
      {tokens.map((token,i)=><g key={i}>
        <path d={'M180 27C180 76 '+(36+72*i)+' 50 '+(36+72*i)+' 106'} stroke="#398371" strokeWidth={weights[i]*25} fill="none"/>
        <text x={36+72*i} y="124">{token}</text>
        <text x={36+72*i} y="146">{Math.round(100*weights[i])}%</text>
      </g>)}
    </svg>
  </figure>
}
