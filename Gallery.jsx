import React,{useState,useRef} from 'react'
import {ChevronLeft,ChevronRight,ZoomIn,ZoomOut} from 'lucide-react'
import Product from './Product'
import photos from './Photos'
export default function Gallery({p,items,select,l,name}){
 const [zoom,set]=useState(false),start=useRef(null)
 const n=items.length,i=items.findIndex(a=>a.id===p.id),browse=n>1&&i>=0
 const step=d=>{if(browse)select(items[(i+n+d)%n].id)}
 const source=!p.img&&photos[p.art]
 return <section className="viewer">
 <button className={'focusPic '+(zoom?'big':'')} aria-label={zoom?l('ຫຍໍ້ຮູບ','Shrink'):l('ຂະຫຍາຍຮູບ','Enlarge')} aria-pressed={zoom}
 onTouchStart={e=>start.current=e.touches[0]} onTouchEnd={e=>{const a=start.current,b=e.changedTouches[0];if(a&&Math.abs(a.clientX-b.clientX)>55&&Math.abs(a.clientY-b.clientY)<50)step(a.clientX>b.clientX?1:-1)}} onClick={()=>set(!zoom)}>
 <Product key={p.id} p={p} alt={name(p)}/><span>{zoom?<ZoomOut size={19}/>:<ZoomIn size={19}/>}</span></button>
 <div className="row">
 {browse&&<button aria-label={l('ກ່ອນໜ້າ','Previous')} onClick={()=>step(-1)}><ChevronLeft/></button>}
 <small>{browse&&<b>{i+1} / {n}　</b>}{source&&<a href={source.url} target="_blank" rel="noopener noreferrer">{l('ຮູບຕົວຢ່າງ','Example photo')} ↗</a>}</small>
 {browse&&<button aria-label={l('ຖັດໄປ','Next')} onClick={()=>step(1)}><ChevronRight/></button>}
 </div></section>
}
