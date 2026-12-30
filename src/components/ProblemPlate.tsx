import { plates } from './plateDrawings'
import './problemPlate.css'

export function ProblemPlate({code,label}:{code:string;label:string}){
 const draw=Object.hasOwn(plates,code)?plates[code]:undefined
 if(!draw)return null
 return <svg className="problem-plate" data-plate={code} role="img" aria-label={label} viewBox="0 0 320 180" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" textAnchor="middle">
 <title>{label}</title>{draw()}</svg>
}
