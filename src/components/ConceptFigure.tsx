import { optionOrder } from '../engine/optionOrder'
import { ProblemPlate } from './ProblemPlate'
import { useState } from 'react'
import { useI18n } from '../i18n/i18n'
import { MathFormula } from '../math/components/MathFormula'
import './readingFigure.css'
import { paths } from './chapterPaths'

type Response = string | number | (string | number)[] | null
type Question = {
  id?: string
  title: string
  answer: Exclude<Response,null>
  options?: string[]
  solution: string | string[]
  explanation?: string
}

function readable(value: Response, options?: string[], order?: number[]) {
  return [value].flat().map(v => {
    if (v === null || v==='') return '—'
    if (!options?.length) return String(v)
    const i = /^[A-Z]$/i.test(String(v)) ? String(v).toUpperCase().charCodeAt(0)-65 : /^\d+$/.test(String(v)) ? Number(v) : -1
    return options[i] !== undefined ? String.fromCharCode(65 + (order ? order.indexOf(i) : i)) + ' · ' + options[i].replace(/^[A-Z][.、]\s+/, '') : String(v)
  }).join(' / ')
}

// 保留整段公式，不把小數、單位或公式中的符號切成不同步驟。
function reasoning(solution: Question['solution']) {
  if (Array.isArray(solution)) return solution
  const lines: string[] = []
  let line = ''
  for (const token of solution.match(/\$\$[\s\S]*?\$\$|\$[^$]*\$|[^$。；\n]+[。；\n]?|[\s\S]/g) ?? []) {
    line += token
    if (/[。；\n]$/.test(token)) {
      if (line.trim()) lines.push(line.trim())
      line = ''
    }
  }
  if (line.trim()) lines.push(line.trim())
  return lines
}

function Pathway({nodes}:{nodes:string[]}) {
  return <ol className="figure-path">{nodes.map((text,i)=><li key={i}><MathFormula math={text} /></li>)}</ol>
}

function WorkedExample({q}:{q:Question}) {
  const text = [q.solution].flat().join(' ')
  const formulas = [...text.matchAll(/\$([^$\n]+)\$/g)].map(m=>m[0])
  const arithmetic = text.match(/\$\s*(\d{1,2})\s*([+−-])\s*(\d{1,2})\s*=\s*(\d{1,2})\s*\$/)
  if (arithmetic) {
    const [,left,sign,right,result]=arithmetic
    const sum=Number(sign==='+'?result:left)
    const first=Number(sign==='+'?left:result)
    if (sum>0 && sum<=40 && sum===first+Number(right)) {
      return <svg role="img" aria-label={arithmetic[1]+sign+right+'='+result} viewBox={`0 0 320 ${42+Math.ceil(sum/10)*28}`}>
        {Array.from({length:sum},(_,i)=>{
          const x=34+i%10*28, y=18+Math.floor(i/10)*28
          return <g key={i}><circle cx={x} cy={y} r="10" fill={i<first?'#287766':'#bd6240'}/>
            {i>=first && sign!=='+' && <path d={`M${x-9} ${y+9}l18 -18`} stroke="currentColor" strokeWidth="3"/>}
          </g>
        })}
        <text x="160" y={30+Math.ceil(sum/10)*28} fontSize="20" fill="currentColor" textAnchor="middle">{left} {sign} {right} = {result}</text>
      </svg>
    }
  }
  return formulas.length ? <Pathway nodes={formulas}/> : null
}

export function ConceptFigure({ path, title, concepts, questions = [] }: {
  path: string; title: string; concepts: string[]; questions?: { title:string; difficulty:number }[]
}) {
  const en = useI18n().locale === 'en'
  const [index, setIndex] = useState(0)
  const active = Math.min(index, concepts.length - 1)
  const [probe, setProbe] = useState(0)
  const current = questions[Math.min(probe, questions.length-1)]
  return <figure className="reading-figure">
    <figcaption>{en ? 'Chapter map' : '章節圖解'} · {title}</figcaption>
    {paths[path] && <Pathway nodes={paths[path]} />}
    <div className="turns">{concepts.map((_,i) =>
      <button key={i} type="button" aria-pressed={i===active} onClick={()=>setIndex(i)}>
        {en ? 'Concept' : '觀念'} {i+1}
      </button>)}</div>
    {active>=0 && <div className="walk" aria-live="polite"><MathFormula math={concepts[active]} /></div>}
    {current && <>
      <p>{en ? 'Question difficulty · select a bar to preview' : '題目難度 · 點選長條預覽考點'}</p>
      <div className="turns">{questions.map((q,i)=>
        <button key={i} type="button" aria-label={q.title+' · '+q.difficulty+'/5'} aria-pressed={i===Math.min(probe,questions.length-1)} onClick={()=>setProbe(i)}>
          <i style={{height:q.difficulty*6,width:14,margin:'auto'}}/>{i+1}
        </button>)}</div>
      <div aria-live="polite">{current.title} · {current.difficulty}/5</div>
    </>}
  </figure>
}

export function SolutionFigure({ q, given, subject }: {subject?: 'math'|'physics'|'chemistry'|'cs';q:Question; given?:Response}) {
  const en = useI18n().locale === 'en'
  const order = subject === 'math' && q.id && q.options ? optionOrder(q.id, q.options.length) : undefined
  const steps = reasoning(q.solution)
  const [cursor,setCursor] = useState(0)
  const active = Math.min(cursor,steps.length-1)
  return <figure className="reading-figure">
    <figcaption>{en ? 'Solution map' : '解題路線'} · {q.title}</figcaption>
    <div className="answer-pair">
      {given !== undefined && <div><small>{en ? 'Your answer' : '你的作答'}</small>{order ? <MathFormula math={readable(given,q.options,order)} /> : readable(given,q.options)}</div>}
      <div><small>{en ? 'Reference answer' : '參考答案'}</small><MathFormula math={readable(q.answer,q.options,order)}/></div>
    </div>
    {subject && q.id && <ProblemPlate code={subject+':'+q.id} label={q.title} />}
    {subject==='math' && q.id && ['g1-1-1','g1-1-2','g1-1-3'].includes(q.id) ? null : <WorkedExample q={q} />}
    {steps.length>1 && <>
      <div className="turns">{steps.map((_,i)=><button type="button" key={i} aria-pressed={active===i} onClick={()=>setCursor(i)}>
        {i+1} {i<steps.length-1 ? '→' : '✓'}
      </button>)}</div>
      <div className="walk" aria-live="polite"><MathFormula math={steps[active]}/></div>
    </>}
    {q.explanation && <p>{q.explanation}</p>}
  </figure>
}
