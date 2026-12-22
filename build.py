import subprocess as sp,base64,pathlib as p
P=p.Path
sp.run(['node','-e',"require('esbuild').buildSync({entryPoints:['app.jsx'],bundle:true,minify:true,outfile:'b.js'})"],check=True)
sp.run(['node','node_modules/tailwindcss/lib/cli.js','-i','style.css','--content','app.jsx,Shop.jsx,Product.jsx,Journey.jsx,RealMap.jsx','-o','b.css','--minify'],check=True)
f=':root{--atlas:url(data:image/webp;base64,'+base64.b64encode(P('atlas.webp').read_bytes()).decode()+')}'
for family,name,script in [('Inter','inter','latin'),('Noto Sans Lao','noto-sans-lao','lao')]:
 b=base64.b64encode(P(f'node_modules/@fontsource-variable/{name}/files/{name}-{script}-wght-normal.woff2').read_bytes()).decode()
 f+='@font-face{font-family:"'+family+'";font-weight:100 900;src:url(data:font/woff2;base64,'+b+') format("woff2")}'
for weight in [400,700]:
 b=base64.b64encode(P(f'node_modules/@fontsource/phetsarath/files/phetsarath-lao-{weight}-normal.woff2').read_bytes()).decode()
 f+='@font-face{font-family:"Phetsarath";font-weight:'+str(weight)+';src:url(data:font/woff2;base64,'+b+') format("woff2");unicode-range:U+0E80-0EFF}'
import re
f+=re.sub(r'url[(]images/[^)]*[)]','none',P('node_modules/leaflet/dist/leaflet.css').read_text(encoding='utf-8'))
lic='\n'.join(x.read_text(encoding='utf-8') for x in P('node_modules').resolve().glob('**/LICENSE*') if x.is_file() and x.parent.name in ['react','react-dom','scheduler','lucide-react','qrcode.react','inter','noto-sans-lao','phetsarath','tailwindcss','leaflet'])
P('index.html').write_text("""<!doctype html>
<html lang="lo"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Waste to Wealth · EcoReturn Laos</title>
<script>
try{localStorage.setItem('eco_storage_test','1');localStorage.removeItem('eco_storage_test')}catch(err){
const cache=new Map();try{Object.defineProperty(window,'localStorage',{value:{getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,String(v)),removeItem:k=>cache.delete(k),clear:()=>cache.clear()}})}catch(e){}
window.addEventListener('load',()=>alert('ບຣາວເຊີນີ້ບໍ່ອະນຸຍາດໃຫ້ບັນທຶກ. ຂໍ້ມູນຈະຫາຍເມື່ອປິດ ຫຼື ໂຫຼດໜ້າໃໝ່.'))
}

window.ECO_SERVER=false;
// Optional public project settings. Authenticated device telemetry must go through the server.
const SUPABASE_CONFIG = {url:"",anonKey:""};
const RVM_WEBHOOK="";
async function sendRvmTelemetry(payload){
 if(!RVM_WEBHOOK&&SUPABASE_CONFIG.url&&SUPABASE_CONFIG.anonKey){
 const {url,anonKey}=SUPABASE_CONFIG;
 if(!/^https:\\/\\/[a-z0-9-]+[.]supabase[.]co$/i.test(url)||anonKey.startsWith('sb_secret_'))return false;
 if(!anonKey.startsWith('sb_publishable_')){try{if(JSON.parse(atob(anonKey.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role!=='anon')return false}catch{return false}}
 try{return (await fetch(url+'/functions/v1/rvm-demo',{method:'POST',headers:{apikey:anonKey,'Content-Type':'application/json'},credentials:'omit',redirect:'error',body:JSON.stringify({...payload,simulation:true}),signal:AbortSignal.timeout(7000)})).ok}catch{return false}
 }
 if(!RVM_WEBHOOK)return true;
 if(!RVM_WEBHOOK.startsWith("https://"))return false;
 try{return (await fetch(RVM_WEBHOOK,{method:"POST",credentials:"omit",redirect:"error",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,simulation:true}),signal:AbortSignal.timeout(7000)})).ok}catch{return false}
}
</script>
<style>"""+f+P('b.css').read_text(encoding='utf-8')+"""</style></head><body><div id="root"></div><script>"""+P('b.js').read_text(encoding='utf-8').replace('</script','<\\/script')+'</script><!--'+lic.replace('--','—')+'--></body></html>', encoding='utf-8')
