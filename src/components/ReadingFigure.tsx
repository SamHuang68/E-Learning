import { useState } from 'react'
import { useI18n } from '../i18n/i18n'
import './readingFigure.css'

type Turn = { zh: string; pinyin?: string; speakerJa?: string }
type Props = { text: string; focus?: string; turns?: Turn[]; script?: boolean }

function segments(text: string) {
  return text.match(/[^。！？.!?\n]+[。！？.!?]*|[。！？.!?]+/gu)?.map(s => s.trim()).filter(Boolean) ?? []
}

export function ReadingFigure({ text, focus, turns, script }: Props) {
  const { locale } = useI18n()
  const en = locale === 'en'
  const [cursor, setCursor] = useState(0)
  const lines = turns?.map(t => t.zh) ?? (script ? segments(text) : [text])
  if (!lines.length || !lines[0]) return null
  const longest = Math.max(1,...lines.map(l => l.length))
  const at = Math.min(cursor, lines.length - 1)
  const sentence = lines[at]
  const key = focus?.trim() ?? ''
  const hit = key ? sentence.toLowerCase().indexOf(key.toLowerCase()) : -1
  const parts = hit >= 0
    ? [sentence.slice(0, hit), sentence.slice(hit, hit + key.length), sentence.slice(hit + key.length)]
    : sentence.match(/[A-Za-zÀ-ž0-9’'-]+|[ぁ-んァ-ヶ][ゃゅょャュョァィゥェォ]?|[^\s]/gu) ?? []
  return <figure className="reading-figure">
    <figcaption>{turns ? (en ? 'Dialogue turns' : '對話輪次') : script ? (en ? 'Transcript map' : '逐句拆讀') : en ? 'Sentence structure' : '例句拆讀'}</figcaption>
    {(turns || script) && <Scene office={!!script} travel={/車票|高鐵|捷運|火車|飛機|旅客|車站|flight|airport|train station/i.test(lines.join(' '))}/>}
    {lines.length > 1 && <div className="turns">
      {lines.map((line, i) => <button key={i} type="button" aria-pressed={i === at} onClick={() => setCursor(i)}>
        {i + 1} {turns?.[i]?.speakerJa}
        <i style={{ width: Math.max(8, 100 * line.length / longest) + '%' }} />
      </button>)}
    </div>}
    <div aria-live="polite">
      <div className="word-parts">{parts.map((part, i) => part && <span className={hit >= 0 && i === 1 ? 'focus-word' : ''} key={i}>{part}</span>)}</div>
      {turns?.[at]?.pinyin && <p>{turns[at].pinyin}</p>}
    </div>
  </figure>
}

export function AnswerPair({ given, answer }: { given?: string | null; answer: string }) {
  const en = useI18n().locale === 'en'
  return <div className="answer-pair">
    <div><small>{en ? 'Your answer' : '你的作答'}</small>{given || '—'}</div>
    <div><small>{en ? 'Reference answer' : '參考答案'}</small>{answer}</div>
  </div>
}

export function MouthFigure() {
  const en = useI18n().locale === 'en'
  const [index, setIndex] = useState(0)
  const vowels = ['i','a','u']
  const labels = en ? ['High front · spread lips','Low · open jaw','High back · rounded lips'] : ['舌位高而靠前，嘴角展開','舌位低，下顎打開','舌位高而靠後，雙唇收圓']
  return <figure className="reading-figure">
    <figcaption>{en ? 'Cardinal vowels · schematic side view' : '基本母音示意圖 · 側面舌位'}</figcaption>
    <svg role="img" aria-label={labels[index]} viewBox="0 0 310 148">
      <path d="M85 9L59 46Q56 52 79 55L76 67Q150 19 189 62L210 135M76 89Q80 124 138 122L142 140" stroke="#715b49" strokeWidth="4" fill="none"/>
      <path d={['M80 87Q94 35 151 65Q169 73 180 131','M80 94Q124 109 160 85L180 131','M80 89Q124 92 150 54Q180 46 180 131'][index]+'L144 118Q93 115 80 94Z'} fill="#cf7660"/>
      <path d={['M60 72L84 68M60 80L84 83','M65 66L83 68M63 99L84 96','M53 70Q68 66 83 70M53 80Q66 85 83 83'][index]} stroke="#a44837" strokeLinecap="round" strokeWidth="6" fill="none"/>
      <text x="236" y="87" fontSize="34" fill="currentColor">[{vowels[index]}]</text>
    </svg>
    <div className="turns">{vowels.map((v,i)=><button key={v} type="button" aria-pressed={index===i} onClick={()=>setIndex(i)}>{v}</button>)}</div>
    <p aria-live="polite">{labels[index]}</p>
  </figure>
}

function Scene({office,travel}:{office:boolean;travel:boolean}) {
  return <svg aria-hidden="true" viewBox="0 0 440 110">
    <rect width="440" height="110" rx="12" fill={office?'#e3ecec':'#f3e5cd'}/>
    <circle cx="346" cy="28" r="19" fill="#e3a657"/>
    {[22,68,116,160,216,266,311,370].map((x,i)=><g key={x} fill="#71958c" opacity=".45">
      <rect x={x} y={25+i*19%49} width="42" height="84"/>
      <path d={'M'+(x+9)+' '+(34+i*19%49)+'h22'} stroke="#fff" strokeDasharray="4 4" strokeWidth="5"/>
    </g>)}
    <rect y="92" width="440" height="18" fill="#59776e"/>
    {travel ? <g>
      <path d="M30 92V43H310Q338 43 396 84L398 92Z" fill="#fffaf0"/>
      <path d="M30 80H384" stroke="#b65834" strokeWidth="5"/>
      {[44,87,130,173,216,259].map(x=><rect key={x} x={x} y="50" width="34" height="19" rx="5" fill="#274a50"/>)}
      <path d="M304 50H328L356 69H304Z" fill="#274a50"/>
    </g> : <g>
      {office ? <path d="M54 92V27H172V92M113 27V92M54 60H172" stroke="#345a60" strokeWidth="5" fill="#d0e4e1"/> :
        <><path d="M34 94V37H179V94" stroke="#925631" strokeWidth="6" fill="#f9eed8"/><path d="M26 39L44 14H171L189 39Z" fill="#a65735"/>
          {[45,77,109,141,173].map(x=><circle key={x} cx={x} cy="40" r="12" fill="#c46a42"/>)}</>}
      {[240,355].map((x,i)=><g key={x}>
        <path d={`M${x-27} 98q0-70 54 0Z`} fill={i?'#ab5034':'#315d75'}/>
        <circle cx={x} cy="49" r="17" fill="#e8b286"/>
        <path d={`M${x-18} 49q0-36 36-8l-16 1-4 9Z`} fill="#324344"/>
        <circle cx={x+(i?-9:9)} cy="50" r="2" fill="#243b3b"/>
      </g>)}
      <path d="M272 13h51v26h-35l-12 9v-9h-4Z" fill="#fff"/>
      <path d="M285 26h27" stroke="#3e675c" strokeWidth="5" strokeDasharray="4 6"/>
    </g>}
  </svg>
}
