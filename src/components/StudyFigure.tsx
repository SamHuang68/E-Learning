import { useId, useState } from 'react'
import { createPortal } from 'react-dom'
import type { LangId } from '../utils/storage'
import { useI18n } from '../i18n/i18n'
import './studyFigure.css'

const topics = {
  math: ['單位圓的投影', 'Unit circle projections', ['30°','45°','60°','90°'], 1],
  calculus: ['切線與斜率', 'Tangent slopes', ['x = −1','x = 0','x = 1','x = 2'], 2],
  physics: ['拋射角與射程', 'Launch angle and range', ['15°','30°','45°','60°','75°'], 2],
  chemistry: ['分子形狀與鍵角', 'Molecular geometry', ['CO₂','BF₃','H₂O'], 2],
  cs: ['二進位的位值', 'Binary place values', ['0011','0101','1010','1101'], 3],
  ja: ['日語的拍子', 'Japanese morae', ['きて','きって','きいて'], 1],
  en: ['動作與時間', 'Actions in time', ['sent','am sending','will send'], 1],
  zh: ['四聲的高低變化', 'Mandarin tones', ['mā','má','mǎ','mà'], 2],
} as const

const warm = '#b04e29'
const ink = '#25463f'
const steps = [0,1,2,3]
const point = (x:number,y:number) => <circle cx={x} cy={y} r="6" stroke="white" strokeWidth="2" fill={warm}/>
const axis = (d:string) => <path d={d} fill="none" stroke={ink} strokeWidth="1.5" opacity=".65"/>
const line = (d:string, color='currentColor') => <path d={d} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"/>

function lesson(id: LangId, i: number, en: boolean) {
  const pick = (zh:string, english:string) => en ? english : zh
  const option = topics[id][2][i]
  switch(id) {
    case 'math': {
      const a = parseInt(option)*Math.PI/180
      const c = Math.cos(a), s = Math.sin(a)
      const x = 114+80*c, y = 110-80*s
      return {
        art: <>
          <circle cx="114" cy="110" r="80" fill="currentColor" fillOpacity=".06" stroke="currentColor" strokeWidth="2"/>
          {axis('M18 110H212 M114 12V208')}
          <path d={`M114 110L${x} ${y}V110Z`} fill="currentColor" opacity=".17"/>
          {line(`M114 110L${x} ${y}`)}
          {line(`M114 110H${x}`,ink)}
          {line(`M${x} 110V${y}`,warm)}
          {point(x,y)}
          <text x="285" y="66" fontSize="28">{option}</text>
          <text x="285" y="111">cos θ = {c.toFixed(2)}</text>
          <text x="285" y="147" fill={warm}>sin θ = {s.toFixed(2)}</text>
        </>,
        note: pick(`半徑為 1。角度轉到 ${option} 時，水平投影為 ${c.toFixed(2)}，垂直投影為 ${s.toFixed(2)}。試著比較 30° 和 60°，兩個值會互換。`,`At ${option}, the horizontal projection is ${c.toFixed(2)} and the vertical one is ${s.toFixed(2)}. Compare 30° and 60° to see them swap.`)
      }
    }
    case 'calculus': {
      // 每一單位在水平軸為 60、垂直軸為 30，螢幕上的切線斜率為 −x。
      const x=i-1, u=180+60*x, v=180-30*x*x
      return {
        art: <>
          {axis('M20 180H348 M180 16V204')}
          {line('M48 34.8Q180 325.2 312 34.8')}
          <path d={`M${u} 180V${v}H180`} stroke={ink} fill="none" strokeDasharray="4 4"/>
          {line(`M${u-78} ${v+78*x}l156 ${-156*x}`,warm)}
          {point(u,v)}
          <text x="111" y="27">y = x²</text>
          <text x="116" y="63" fill={warm}>m = {2*x}</text>
          <text x={u} y="203">{x}</text>
        </>,
        note: pick(`在 x = ${x}，切線斜率 2x = ${2*x}。沿曲線由左向右移，切線會從向下傾斜，經過水平，再轉為向上傾斜。`,`At x = ${x}, the tangent slope is 2x = ${2*x}. Moving right, the tangent changes from falling to horizontal to rising.`)
      }
    }
    case 'physics': {
      const rad=(i+1)*Math.PI/12
      // 固定初速 20 m/s，每公尺對應 7 個繪圖單位。
      const range=400*Math.sin(2*rad)/9.8, height=200*Math.sin(rad)**2/9.8
      const w=7*range, h=7*height
      const d=`M34 178q${w/2} ${-2*h} ${w} 0`
      return {
        art: <>
          {axis('M16 178H346')}
          <path d={d+'Z'} fill="currentColor" opacity=".09"/>
          <path d={`M${34+w/2} 178v${-h}`} stroke={ink} strokeDasharray="4 4"/>
          {line(d)}
          {point(34+w/2,178-h)}
          {point(34+w,178)}
          <text x="274" y="43" fill={warm}>{height.toFixed(1)} m ↑</text>
          <text x={34+w/2} y="203">{range.toFixed(1)} m</text>
          <text x="38" y="35">{option}</text>
        </>,
        note:pick(`初速 20 m/s，等高起落，忽略空氣阻力（g = 9.8 m/s²）。射程 ${range.toFixed(1)} 公尺，最高點 ${height.toFixed(1)} 公尺。比較 30° 和 60°，哪一球飛得更高？`,`At 20 m/s with level ground, no drag and g = 9.8 m/s², range is ${range.toFixed(1)} m and peak height is ${height.toFixed(1)} m. Which goes higher, 30° or 60°?`)
      }
    }
    case 'chemistry': {
      // SVG 的 y 軸向下，角度從正 x 軸順時針量起。
      const angles=[[0,180],[-90,30,150],[37.75,142.25]][i]
      const y=[116,132,78][i]
      const atom=(x:number,y:number,r:number,name:string,color:string)=><g>
        <circle cx={x} cy={y} r={r} fill={color}/>
        <ellipse cx={x-r*.28} cy={y-r*.5} rx={r*.42} ry={r*.2} fill="white" opacity=".2"/>
        <text x={x} y={y+7} fill="white">{name}</text>
      </g>
      const angle=['180°','120°','104.5°'][i]
      return {
        art:<>
          {angles.map(a=>{
            const x=180+100*Math.cos(a*Math.PI/180), v=y+100*Math.sin(a*Math.PI/180)
            return <g key={a}>
              <path d={`M180 ${y}L${x} ${v}`} stroke={ink} strokeWidth="9"/>
              {i===0 && <path d={`M180 ${y}H${x}`} stroke="white" strokeWidth="3"/>}
              {atom(x,v,i===2?19:24,['O','F','H'][i],[warm,'currentColor',ink][i])}
            </g>
          })}
          {atom(180,y,29,['C','B','O'][i],i===2?warm:ink)}
          <path d={['M136 116a44 44 0 0 1 88 0','M216.37 153a42 42 0 0 1 -72.74 0','M213.2 103.7a42 42 0 0 1 -66.4 0'][i]}
            fill="none" stroke={warm} strokeWidth="2.5"/>
          <text x="180" y={[59,201,149][i]}>{angle}</text>
          <text x="50" y="35">{option}</text>
        </>,
        note:pick(['二氧化碳的碳原子周圍有兩個電子域，兩側的氧呈一直線，鍵角為 180°。','三氟化硼有三個成鍵電子域，呈平面三角形，鍵角為 120°。','水的氧原子有兩對孤電子對，分子呈折線形，氫氧鍵之間的夾角約為 104.5°。'][i],['Two electron domains around carbon give CO₂ a linear shape with a 180° angle.','Three bonding domains give BF₃ a trigonal planar shape with 120° angles.','Two lone pairs on oxygen give water a bent shape with a bond angle of about 104.5°.'][i])
      }
    }
    case 'cs': {
      const sum=steps.filter(j=>option[j]==='1').map(j=>8>>j).join(' + ')+' = '+parseInt(option,2)
      return {
        art:<>
          {steps.map(j=><g key={j} transform={`translate(${57+82*j},0)`}>
            <text y="44">2{['³','²','¹','⁰'][j]}</text>
            <rect x="-33" y="58" width="66" height="70" rx="12" fill="currentColor" opacity={Number(option[j])||.1}/>
            <text y="104" fontSize="32" fill={option[j]==='1'?'white':ink}>{option[j]}</text>
            <text y="154">{8>>j}</text>
          </g>)}
          <text x="180" y="199" fill={warm}>{sum}</text>
        </>,
        note:pick(`從右到左，位值依序是 1、2、4、8。只加總亮起的位元，${sum}。`,`Place values double from right to left. Add the places marked 1 only. ${sum}.`)
      }
    }
    case 'ja': {
      const meaning=pick(['來','郵票','聽'][i],['come','stamp','listen'][i])
      return {
        art:<>
          {axis('M42 115H318')}
          {[...option].map((kana,j)=><g key={j} transform={`translate(${180+(j-(option.length-1)/2)*96},115)`}>
            <circle r="37" fill={j===1&&i?warm:'currentColor'}/>
            <text y="11" fill="white" fontSize="32" lang="ja">{kana}</text>
            <text y="71">{j+1}</text>
          </g>)}
          <text x="180" y="40">{meaning}</text>
        </>,
        note:pick([`「きて」有兩拍，き、て 各一拍。`,'「きって」有三拍。小寫的「っ」占一拍，停一拍再發出「て」。','「きいて」有三拍。把「き」的母音延長一拍，再念「て」。'][i],['Two morae. Give each kana one beat.','Three morae. Hold the consonant closure for a beat before te.','Three morae. Extend the vowel of ki for one more beat before te.'][i])
      }
    }
    case 'en': {
      const x=66+114*i
      return {
        art:<>
          <text x="180" y="53">I <tspan fill={warm}>{option}</tspan> the file.</text>
          {axis('M25 118H335l-8 -6m8 6l-8 6 M180 82V140')}
          {i===1 && line('M138 118H222',warm)}
          {['Past','Now','Future'].map((word,j)=><g key={word}>
            <circle cx={66+114*j} cy="118" r="4" fill={ink}/>
            <text x={66+114*j} y="172" fill={i===j?warm:ink}>{word}</text>
          </g>)}
          {point(x,118)}
        </>,
        note:pick(['檔案已經寄出。用過去式 sent 描述過去發生的動作。','檔案正在傳送。am sending 表示說話當下仍在進行。','檔案稍後才會寄出。will 後面接原形動詞 send。'][i],['The action happened in the past. Sent is the past tense of send.','The transfer is in progress as you speak.','The transfer will happen later. Use the base form send after will.'][i])
      }
    }
    case 'zh': {
      const tones=['M58 34H220','M58 106Q130 126 220 34','M58 142Q110 240 220 70','M58 34L220 178']
      const label=['媽','麻','馬','罵'][i]
      return {
        art:<>
          {[5,4,3,2,1].map((n,j)=><g key={n}>
            <text x="29" y={41+j*36}>{n}</text>
            <path d={`M49 ${34+j*36}h181`} stroke={ink} opacity=".25"/>
          </g>)}
          {line(tones[i])}
          {point(220,[34,34,70,178][i])}
          <text x="291" y="104" fontSize="46">{label}</text>
          <text x="291" y="146" fill={warm} fontSize="27">{option}</text>
        </>,
        note:pick(`由左往右讀，5 最高、1 最低。「${label}」的單字調是${['第一聲，維持高音','第二聲，從中音往上揚','第三聲，先降再升，連讀時常只念低音','第四聲，從高音快速下降'][i]}。`,`Read left to right, from 1 (low) to 5 (high). ${option}: ${['high and level','rising','dipping then rising in isolation, often low in speech','falling sharply'][i]}.`)
      }
    }
  }
}

function showFigure(dialog: HTMLDialogElement|null) {
  if (dialog && !dialog.open) dialog.showModal()
}

type Props = { id: LangId; preview?: boolean }

export function StudyFigure({id,preview}:Props) {
  const {locale}=useI18n()
  const en=locale==='en'
  const [zh,title,options,start]=topics[id]
  const name=en?title:zh
  const [open,setOpen]=useState(false)
  const heading=useId()
  const [selection,setSelection]=useState<number>(start)
  const {art,note}=lesson(id,open?selection:start,en)
  const label=en?'Explore':'互動圖解'
  const drawing=(content:React.ReactNode)=><svg viewBox="0 0 360 220" aria-hidden="true" textAnchor="middle" fontSize="20" fontWeight="650" fill={ink}>{content}</svg>
  return <>
    <button type="button" aria-haspopup="dialog" className={preview?'figure-cover':'figure-open'}
      aria-label={label+' · '+name} onClick={()=>setOpen(true)}>
      {preview && drawing(art)}
      <span>{label}{preview && ' · '+name} <span aria-hidden="true">↗</span></span>
    </button>
    {open && typeof document !== 'undefined' && createPortal(
      <dialog ref={showFigure} onClose={()=>setOpen(false)} data-subject={id} className="study-figure" aria-labelledby={heading}>
        <header>
          <h2 id={heading}>{name}</h2>
          <button type="button" aria-label={en?'Close':'關閉'} onClick={event=>event.currentTarget.closest('dialog')?.close()}>×</button>
        </header>
        <figure>
          <div className="figure-plate">{drawing(art)}</div>
          <div className="figure-options" role="group" aria-label={name}>
            {options.map((option,j)=><button type="button" key={option} aria-pressed={selection===j}
              onClick={()=>setSelection(j)}>{option}</button>)}
          </div>
          <figcaption aria-live="polite">{note}</figcaption>
        </figure>
      </dialog>,document.body)}
  </>
}
