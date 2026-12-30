import { useState } from 'react'
import '../../components/readingFigure.css'
import { useI18n } from '../../i18n/i18n'
import { MathFormula } from '../../math/components/MathFormula'
import {
  CS_BIG_O_SHEET,
  CS_STRAND_IDS,
  csStrandMessageKey,
  getCsUnitById,
} from '../data/curriculum'

const BIG_O_GROUPS = CS_STRAND_IDS.map((strand) => ({
  strand,
  rows: CS_BIG_O_SHEET.filter((row) => getCsUnitById(row.unitId)?.strand === strand),
})).filter((group) => group.rows.length > 0)

export function CsBigOCard() {
  const { t } = useI18n()

  return (
    <section className="cs-bigo-card" aria-labelledby="cs-bigo-title">
      <div className="section-header-row">
        <h2 id="cs-bigo-title">{t('cs.bigo.title')}</h2>
      </div>
      <p className="section-subtext">{t('cs.bigo.honesty')}</p>
      <SearchTrace />
      {BIG_O_GROUPS.map((group) => (
        <div key={group.strand} className="cs-bigo-group">
          <h3>{t(csStrandMessageKey(group.strand))}</h3>
          {group.rows.map((row) => (
            <div key={row.id} className="cs-bigo-row">
              <span>{t(row.topicKey)}</span>
              <strong>
                <MathFormula math={`$${row.notation}$`} />
              </strong>
            </div>
          ))}
        </div>
      ))}
    </section>
  )
}

function SearchTrace() {
  const { locale } = useI18n()
  const en = locale === 'en'
  const [target,setTarget]=useState(6)
  const rounds: number[][] = []
  let lo=1, hi=15
  while (lo<=hi) {
    const mid=Math.floor((lo+hi)/2)
    rounds.push([lo,mid,hi])
    if (mid===target) break
    if (mid<target) lo=mid+1
    else hi=mid-1
  }
  return <figure className="reading-figure">
    <figcaption>{en?'Binary search · halve the sorted interval':'二分搜尋 · 每次排除一半的有序資料'}</figcaption>
    <label>{en?'Target':'搜尋目標'} · {target}
      <input type="range" min="1" max="15" value={target} onChange={e=>setTarget(Number(e.target.value))}/>
    </label>
    {rounds.map(([a,m,b],i)=><div key={i}>
      <svg viewBox="0 0 450 36" style={{display:'block',width:'100%'}} role="img" aria-label={a+' … '+b+' · '+m}>
        {Array.from({length:15},(_,j)=><g key={j} transform={'translate('+30*j+' 0)'}>
          <rect width="28" height="34" rx="5" fill={j+1===m?'#b3502c':'#327563'} opacity={j+1<a||j+1>b ? .09 : 1}/>
          <text x="14" y="24" fontSize="18" textAnchor="middle" fill={j+1<a||j+1>b?'currentColor':'white'}>{j+1}</text>
        </g>)}
      </svg>
      <p>{i+1}. {m} {m===target?'=':m<target?'<':'>'} {target} · {m===target?(en?'Found':'找到目標'):m<target?(en?'Keep the right side':'保留右半部'):(en?'Keep the left side':'保留左半部')}</p>
    </div>)}
  </figure>
}
