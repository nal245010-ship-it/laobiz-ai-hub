const KEY = 'laobiz_inventory_v1';
const $ = id => document.getElementById(id);
const lak = n => '₭' + Number(n || 0).toLocaleString('en-US');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => 'p_' + Math.random().toString(36).slice(2,9) + Date.now().toString(36);

const demo = [
  {id:uid(),name:'ເສື້ອຍືດ Oversize',sku:'TS-001',category:'ເຄື່ອງແຕ່ງກາຍ',cost:45000,price:89000,stock:24,minStock:5,createdAt:new Date().toISOString()},
  {id:uid(),name:'ກະເປົາສະພາຍຂ້າງ',sku:'BG-010',category:'ກະເປົາ',cost:70000,price:129000,stock:4,minStock:5,createdAt:new Date().toISOString()},
  {id:uid(),name:'ແກ້ວນໍ້າ',sku:'TB-220',category:'ເຄື່ອງໃຊ້',cost:55000,price:99000,stock:18,minStock:6,createdAt:new Date().toISOString()},
  {id:uid(),name:'ຄີມກັນແດດ SPF50',sku:'SK-050',category:'ຄວາມງາມ',cost:35000,price:79000,stock:35,minStock:8,createdAt:new Date().toISOString()}
];

function load(){
  try{
    const saved = JSON.parse(localStorage.getItem(KEY));
    if(Array.isArray(saved)) return saved;
  }catch(e){}
  localStorage.setItem(KEY,JSON.stringify(demo));
  return demo;
}
let products = load();
function save(){localStorage.setItem(KEY,JSON.stringify(products))}
function status(p){
  const stock=Number(p.stock||0), min=Number(p.minStock||0);
  if(stock<=0)return ['ໝົດສະຕັອກ','badge-out'];
  if(stock<=min)return ['ໃກ້ໝົດ','badge-low'];
  return ['ພຽງພໍ','badge-ok'];
}
function toast(msg){
  const el=$('toast');el.textContent=msg;el.classList.add('show');
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2200);
}
function showView(name){
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  $(name+'View').classList.add('active');
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
  $('pageTitle').textContent=name==='dashboard'?'ພາບລວມສິນຄ້າ':'ສິນຄ້າ';
  document.querySelector('.sidebar').classList.remove('open');
  render();
}
function render(){
  const totalStock=products.reduce((s,p)=>s+Number(p.stock||0),0);
  const stockValue=products.reduce((s,p)=>s+Number(p.stock||0)*Number(p.cost||0),0);
  const low=products.filter(p=>Number(p.stock||0)<=Number(p.minStock||0));
  $('totalProducts').textContent=products.length.toLocaleString();
  $('totalStock').textContent=totalStock.toLocaleString();
  $('stockValue').textContent=lak(stockValue);
  $('lowStock').textContent=low.length.toLocaleString();
  $('lowStockList').innerHTML=low.length?low.map(p=>`<div class="list-row"><div><strong>${esc(p.name)}</strong><small>SKU: ${esc(p.sku||'-')}</small></div><div class="value">${Number(p.stock)} ຊິ້ນ<span class="badge badge-low">ໃກ້ໝົດ</span></div></div>`).join(''):'<div class="empty">ສະຕັອກພຽງພໍ</div>';
  $('recentProducts').innerHTML=products.slice(-5).reverse().map(p=>`<div class="list-row"><div><strong>${esc(p.name)}</strong><small>${esc(p.category||'-')}</small></div><div class="value">${lak(p.price)}</div></div>`).join('')||'<div class="empty">ຍັງບໍ່ມີຂໍ້ມູນ</div>';

  const q=$('searchInput').value.trim().toLowerCase();
  const filter=$('stockFilter').value;
  let rows=products.filter(p=>`${p.name} ${p.sku||''} ${p.category||''}`.toLowerCase().includes(q));
  if(filter==='low')rows=rows.filter(p=>Number(p.stock)>0&&Number(p.stock)<=Number(p.minStock));
  if(filter==='out')rows=rows.filter(p=>Number(p.stock)<=0);
  if(filter==='ok')rows=rows.filter(p=>Number(p.stock)>Number(p.minStock));
  $('emptyState').classList.toggle('hidden',rows.length>0);
  $('productTable').innerHTML=rows.map(p=>{
    const [label,cls]=status(p);
    return `<tr><td><strong>${esc(p.name)}</strong><br><small>${esc(p.category||'-')}</small></td><td>${esc(p.sku||'-')}</td><td>${lak(p.cost)}</td><td><strong>${lak(p.price)}</strong></td><td>${Number(p.stock)}</td><td><span class="badge ${cls}">${label}</span></td><td><div class="actions"><button data-edit="${p.id}">ແກ້ໄຂ</button><button class="danger" data-delete="${p.id}">ລົບ</button></div></td></tr>`;
  }).join('');
}
function openModal(p=null){
  $('productForm').reset();$('productId').value='';
  $('productCost').value=0;$('productPrice').value=0;$('productStock').value=0;$('productMinStock').value=5;
  if(p){
    $('modalTitle').textContent='ແກ້ໄຂສິນຄ້າ';$('productId').value=p.id;$('productName').value=p.name;$('productSku').value=p.sku||'';$('productCategory').value=p.category||'';$('productCost').value=p.cost;$('productPrice').value=p.price;$('productStock').value=p.stock;$('productMinStock').value=p.minStock;
  }else $('modalTitle').textContent='ເພີ່ມສິນຄ້າ';
  $('productModal').classList.add('show');
}
function closeModal(){ $('productModal').classList.remove('show') }

document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
$('menuBtn').addEventListener('click',()=>document.querySelector('.sidebar').classList.toggle('open'));
$('addProductBtn').addEventListener('click',()=>openModal());
$('searchInput').addEventListener('input',render);
$('stockFilter').addEventListener('change',render);
document.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click',closeModal));
$('productForm').addEventListener('submit',e=>{
  e.preventDefault();
  const id=$('productId').value;
  const data={name:$('productName').value.trim(),sku:$('productSku').value.trim(),category:$('productCategory').value.trim(),cost:Number($('productCost').value||0),price:Number($('productPrice').value||0),stock:Number($('productStock').value||0),minStock:Number($('productMinStock').value||0)};
  if(!data.name)return;
  if(id){const p=products.find(x=>x.id===id);Object.assign(p,data);toast('ອັບເດດສິນຄ້າແລ້ວ')}
  else{products.unshift({id:uid(),...data,createdAt:new Date().toISOString()});toast('ເພີ່ມສິນຄ້າແລ້ວ')}
  save();closeModal();render();
});
document.body.addEventListener('click',e=>{
  const edit=e.target.closest('[data-edit]');if(edit){openModal(products.find(p=>p.id===edit.dataset.edit));return}
  const del=e.target.closest('[data-delete]');if(del){const p=products.find(x=>x.id===del.dataset.delete);if(p&&confirm(`ຕ້ອງການລົບ "${p.name}" ແທ້ບໍ?`)){products=products.filter(x=>x.id!==del.dataset.delete);save();render();toast('ລົບສິນຄ້າແລ້ວ')}} 
});
$('exportBtn').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify(products,null,2)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='laobiz-inventory.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);
});
render();
