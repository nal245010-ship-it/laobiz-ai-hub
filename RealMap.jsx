import React,{useRef,useState,useEffect} from 'react'
import L from 'leaflet'
import {LocateFixed,Maximize,MapPin,Navigation,Flag,ScanLine} from 'lucide-react'
export const coords=[[17.97063,102.61861],[17.976167,102.63425],[18.03872,102.63617],[18.953464,102.454797],[19.8975,102.14306],[17.96176,102.607624],[17.96252,102.61754],[17.96209,102.64378]]
export function RealMap({selected,S,l,stations,status,stop,fill,d,cities,city,mats,s,k,start,report}){
 const el=useRef(),ref=useRef(),user=useRef(),markers=useRef([]),request=useRef(0)
 const [pos,setPos]=useState(null),[state,setState]=useState(''),[failed,error]=useState(false),[retry,refresh]=useState(0)
 const watch=useRef(null),[accuracy,acc]=useState(null)
 function cancel(){request.current++;if(watch.current!==null)navigator.geolocation.clearWatch(watch.current);watch.current=null}
 function hide(){cancel();user.current?.remove();setPos(null);setState('');focus(selected)}
 const distance=i=>pos?pos.distanceTo(coords[i]):Infinity
 const label=i=>distance(i)<1000?Math.round(distance(i))+' m':(distance(i)/1000).toFixed(1)+' km'
 const sorted=coords.map((_,i)=>i).sort((a,b)=>distance(a)-distance(b))
 function focus(i){S(i);ref.current?.setView(coords[i],16,{animate:false})}
 useEffect(()=>{
 const m=ref.current=L.map(el.current,{scrollWheelZoom:false,minZoom:4,maxZoom:19,zoomControl:false,worldCopyJump:true}).setView(coords[selected],selected===0?14:16)
 m.attributionControl.setPrefix(false);L.control.zoom({position:'topright'}).addTo(m)
 const layer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',maxZoom:19})
 let bad=0;layer.on('tileerror',()=>{if(++bad>=2)error(true)}).on('tileload',()=>{bad=0;error(false)}).addTo(m)
 markers.current=coords.map((xy,i)=>L.marker(xy,{title:stations[i],alt:stations[i],icon:L.divIcon({className:'pin',html:'<b>'+(i+1)+'</b>',iconSize:[44,44],iconAnchor:[22,38]})}).addTo(m).on('click',()=>focus(i)))
 const ro=new ResizeObserver(()=>m.invalidateSize());ro.observe(el.current)
 return()=>{ro.disconnect();layer.off('tileerror').off('tileload');m.remove();ref.current=null;cancel();setState('');setPos(null)}
 },[retry])
 useEffect(()=>{markers.current.forEach((pin,i)=>{
 let node=pin.getElement();node.classList.toggle('picked',selected===i);node.style.setProperty('--signal',i===4&&d.maint?'#839096':fill[i]>=100?'#ef4444':fill[i]>=80?'#facc15':'#22c55e')
 pin.setZIndexOffset(i===selected?900:0)
 if(pin.getTooltip())pin.unbindTooltip()
 pin.bindTooltip(stations[i],{permanent:selected===i,direction:'top',offset:[0,-35]})
 })},[selected,d.lang,retry,fill,d.maint])
 useEffect(()=>{if(pos){user.current?.remove();user.current=L.circleMarker(pos,{radius:8,color:'white',weight:3,fillColor:'#2563eb',fillOpacity:1}).addTo(ref.current)}},[pos,retry])
 function locate(){
 if(!navigator.geolocation)return setState('blocked')
 let id=++request.current;setState('waiting')
 let first=true;watch.current=navigator.geolocation.watchPosition(({coords:c})=>{
 if(id!==request.current)return
 let here=L.latLng(c.latitude,c.longitude);setPos(here);setState('ok');acc(Math.round(c.accuracy));if(!first)return;first=false
 let i=coords.map((_,i)=>i).filter(i=>!stop(i)).sort((a,b)=>here.distanceTo(coords[a])-here.distanceTo(coords[b]))[0]
 if(i===undefined)return ref.current.setView(here,15)
 S(i);ref.current.fitBounds([coords[i],here],{padding:[58,85],maxZoom:16,animate:false})
 },()=>{if(id===request.current){cancel();setState('blocked');user.current?.remove();setPos(null)}},{enableHighAccuracy:true,timeout:12000,maximumAge:5000})
 }
 const xy=coords[selected].join(',')
 return <><div className="row flex-wrap"><h2>{l('ແຜນທີ່ຈຸດສາທິດ','Demo station map')} · 8</h2><div className="tabs"><button className="btn primary" onClick={state==='waiting'?hide:pos?()=>ref.current.setView(pos,16):locate}><LocateFixed size={18}/>{state==='waiting'?l('ຍົກເລີກ GPS','Cancel GPS'):pos?l('ຈຸດຂອງຂ້ອຍ','My location'):l('ໃຊ້ GPS ຊອກຫາຈຸດໃກ້ຂ້ອຍ','Find nearest with GPS')}</button><button className="btn" onClick={()=>ref.current.fitBounds(coords,{padding:[44,55]})}><Maximize size={16}/>{l('ທຸກຈຸດ','All pins')}</button></div></div>
 <p>{l('ພິກັດສະຖານທີ່ຈິງ • ຕູ້ ແລະ ສະຖານະເປັນການຈຳລອງ','Real landmarks • simulated kiosks and availability')}</p>
 <div className="tabs">{cities.map((a,c)=><button key={a} className={'btn '+(city(selected)===c?'active':'')} onClick={()=>{focus([0,3,4][c]);if(!c)ref.current.fitBounds(coords.filter((_,i)=>city(i)===0),{padding:[42,60],animate:false})}}>{a}</button>)}</div>
 {state==='blocked'&&<p role="alert">{l('ເຂົ້າເຖິງ GPS ບໍ່ໄດ້. ເປີດສິດຕຳແໜ່ງໃນບຣາວເຊີ ຫຼື ເລືອກຈຸດເອງ.','Location unavailable. Allow browser location or select a pin.')}</p>}
 {pos&&<div className="row"><p>GPS ± {accuracy} m · {l('ໄລຍະທາງເສັ້ນຊື່ຈາກທ່ານ','Straight-line distance from you')}</p><button className="btn" onClick={hide}>{l('ປິດ GPS','Hide GPS')}</button></div>}
 <select aria-label={l('ເລືອກສະຖານທີ່','Choose a landmark')} value={selected} onChange={e=>focus(Number(e.target.value))}>{sorted.map(i=><option key={i} value={i}>{i+1}. {stations[i]} {pos?' · '+label(i):''}</option>)}</select>
 <div className="split"><div ref={el} className="geoMap" aria-label="OpenStreetMap"/>
 <div className="card stack"><h2>{selected+1}. {stations[selected]}</h2><div className="row">{status(selected)}{pos&&<b>{label(selected)}</b>}</div>
 <p>{cities[city(selected)]} · {xy}</p>
 <a className="btn" target="_blank" rel="noopener noreferrer" href={'https://www.google.com/maps/search/?api=1&query='+xy}><MapPin size={18}/>{l('ເບິ່ງໝຸດໃນ Google Maps','View pin in Google Maps')}</a>
 {failed&&<button className="btn" onClick={()=>{error(false);refresh(retry+1)}}>{l('ໂຫຼດແຜນທີ່ບໍ່ໄດ້ • ລອງຄືນ','Tiles unavailable • Retry')}</button>}
 <a className="btn primary" target="_blank" rel="noopener noreferrer" href={'https://www.google.com/maps/dir/?api=1&destination='+xy}><Navigation size={17}/>{l('ນຳທາງດ້ວຍ Google Maps','Google Maps directions')}</a>
 <p>{mats.join(' · ')}</p><div className="tabs"><button className="btn" disabled={stop(selected)||!!s&&k!==selected} onClick={start}><ScanLine size={17}/>RVM Demo</button><button className="btn" onClick={report}><Flag size={16}/>{l('ແຈ້ງບັນຫາ','Report issue')}</button></div>
 </div></div>
 <div className="grid2">{sorted.map(i=><button key={i} className={'card text-left '+(selected===i?'!border-emerald-500':'')} onClick={()=>{focus(i);el.current.scrollIntoView({block:'center'})}}><b>{i+1}. {stations[i]}</b><div className="row flex-wrap mt-2">{status(i)}{pos&&<small>{label(i)}</small>}</div></button>)}</div></>
}
