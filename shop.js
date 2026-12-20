import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
const sb=createClient(MC.url,MC.key),$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const R=n=>'Rs. '+(+n||0).toLocaleString('en-US');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const eff=p=>p.sale_price!=null&&(!p.sale_ends||new Date(p.sale_ends)>new Date())?+p.sale_price:+p.price;
const CN={hamper:'Hampers',bag:'Bags',charm:'Charms',beauty:'Beauty',hair:'Hair',candle:'Candles',coaster:'Coasters',cake:'Cakes',favor:'Event favors',figure:'Figures',pouch:'Pouches',tech:'Tech',drinkware:'Drinkware',perfume:'Perfume'};
const IC={hamper:'redeem',bag:'shopping_bag',charm:'auto_awesome',beauty:'spa',hair:'content_cut',candle:'local_fire_department',coaster:'coffee',cake:'cake',favor:'celebration',figure:'smart_toy',pouch:'work',tech:'cable',drinkware:'local_cafe',perfume:'water_drop'};
const nm=c=>CN[c]||c[0].toUpperCase()+c.slice(1),ic=c=>IC[c]||'sell',im=p=>p.image_url||p.cutout_url;
const cl=v=>Math.max(0,Math.min(1,v)),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cart=[],P=[],T=[],BX={},cat='all',ref='',rc='whatsapp',sz='',sel=[],SH={};
try{cart=JSON.parse(localStorage.getItem('mc')||'[]')}catch(e){}

/* cart */
const ship=()=>SH.shipping_fee==null?500:+SH.shipping_fee;
const drawer=v=>$('#dr').classList.toggle('open',v);
function draw(){
  try{localStorage.setItem('mc',JSON.stringify(cart))}catch(e){}
  $('#cc').textContent=cart.reduce((a,i)=>a+i.q,0);
  $('#cl').innerHTML=cart.length?cart.map((i,k)=>`<div class="li">${i.img?`<img src="${esc(i.img)}" alt="">`:''}<div class="g1"><b>${esc(i.n)}${i.o?` <span class="mut sm">(${esc(i.o)})</span>`:''}</b>${i.pre?' <span class="badge pk">Pre-order</span>':''}<div class="mut sm">Qty ${i.q}${i.box?` · includes gift box ${R(i.box_fee??200)} + processing ${R(i.proc??0)}`:''}</div></div><div style="text-align:right"><b class="price">${R(i.p*i.q)}</b><br><button class="lk" data-k="${k}">Remove</button></div></div>`).join(''):'<p class="mut">Nothing here yet. Go find something cute.</p>';
  const it=cart.reduce((a,i)=>a+i.p*i.q,0),hh=cart.some(i=>i.box||i.h),sf=hh?0:ship();
  $('#ci').textContent=R(it);$('#cd').textContent=!cart.length?'':hh?'To be confirmed':R(sf);
  $('#ct').textContent=R(it+sf)+(hh&&cart.length?' + delivery':'');
  $('#sn2').textContent=!cart.length?'':hh?'🚚 Your order has a hamper, so we’ll confirm your delivery charge when we process it and message you the final total.':`🚚 Delivery is ${R(ship())} for orders without a hamper.`;
  const pr=cart.filter(i=>i.pre);$('#pn').hidden=!pr.length;$('#pn').innerHTML=pr.length?'<b>Pre-order items in your cart.</b> '+[...new Set(pr.map(i=>i.pn).filter(Boolean))].map(esc).join(' · ')+' We’ll message you the exact wait time.':'';
}
const put=it=>{const f=!it.box&&cart.find(i=>i.id==it.id&&!i.box&&(i.o||'')==(it.o||''));f?f.q++:cart.push({q:1,...it});draw();drawer(true)};
const OP=p=>Array.isArray(p.options)?p.options.filter(o=>o&&o.n&&o.v&&o.v.length):[];

/* search: matches name, description, category and your hidden keywords, ignoring plurals */
const nz=s=>String(s||'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(Boolean).map(w=>w.length>3?w.replace(/(es|s)$/,''):w);
const match=q=>{const ws=nz(q);return p=>{const hay=nz([p.name,p.description,p.category,nm(p.category),p.season,p.keywords].join(' '));return ws.every(w=>hay.some(h=>h.includes(w)))}};
/* shop */
const card=p=>{
  const hp=p.category=='hamper',pre=!hp&&p.preorder,out=!hp&&!pre&&p.stock<1,low=!hp&&!pre&&!out&&p.stock<=p.low_stock_at,e=eff(p);
  const tag=pre?'<span class="badge pk">Pre-order</span>':out?'<span class="badge dk">Sold out</span>':low?`<span class="badge pk">Only ${p.stock} left</span>`:`<span class="badge">${esc(hp&&p.season?p.season:'In stock')}</span>`;
  return `<article class="card pc"><div><div class="im">${im(p)?`<img src="${esc(im(p))}" alt="${esc(p.name)}" loading="lazy">`:'<div class="ph">🎁</div>'}${tag}</div><h3>${esc(p.name)}</h3><p class="mut">${esc(p.description)}</p>${pre?`<p class="pre">${p.preorder_note?esc(p.preorder_note):'Made to order, we’ll confirm the wait time'}</p>`:''}${OP(p).length?`<div class="opt">${OP(p).map(o=>`<select class="op" aria-label="${esc(o.n)}">${o.v.map(v=>`<option value="${esc(v)}">${esc(o.n)}: ${esc(v)}</option>`).join('')}</select>`).join('')}</div>`:''}</div><div class="ft"><span class="price">${R(e)}${e<p.price?` <s class="mut sm">${R(+p.price)}</s>`:''}</span><button class="btn" data-id="${p.id}" ${out?'disabled':''}>${out?'Sold out':pre?'Pre-order':'Add to cart'}</button></div></article>`;
};
function shop(){
  const cs=[...new Set(P.map(p=>p.category))].sort((a,b)=>a=='hamper'?-1:b=='hamper'?1:nm(a).localeCompare(nm(b)));
  $('#sc').innerHTML=['all',...cs].map(c=>`<button class="pill ${c==cat?'on':''}" data-c="${c}">${c=='all'?'All':nm(c)}</button>`).join('');
  const q=$('#q').value.trim();let L=q?P.filter(match(q)):P.filter(p=>cat=='all'||p.category==cat);
  const so=$('#so').value;if(so)L=[...L].sort((a,b)=>so=='lo'?eff(a)-eff(b):so=='hi'?eff(b)-eff(a):a.name.localeCompare(b.name));
  $('#sr').hidden=!q;$('#sr').textContent=q?(L.length?`${L.length} result${L.length>1?'s':''} for “${q}”`:`Nothing found for “${q}”. Try another word, or message us and we’ll find it for you.`):'';
  $('#sp').innerHTML=L.map(card).join('')||(q?'':'<p class="mut">Nothing here yet.</p>');
  $('#tl').innerHTML=cs.map(c=>`<button class="tile" data-c="${c}"><span class="ms">${ic(c)}</span>${nm(c)}</button>`).join('');
}

/* hamper builder: every custom hamper includes a gift box */
const fee=()=>SH.hamper_box_fee==null?200:+SH.hamper_box_fee;
function bld(){
  const b=BX[sz];if(!b){$('#build').hidden=true;return}
  sel=sel.slice(0,b[0]);
  $('#sz').innerHTML=Object.entries(BX).map(([k,v])=>`<button class="pill ${k==sz?'on':''}" data-s="${esc(k)}">${esc(k)} · ${v[0]}</button>`).join('');
  $('#slots').innerHTML=Array.from({length:b[0]},(_,i)=>{const p=sel[i];return p?`<button class="slot f" data-x="${i}">${im(p)?`<img src="${esc(im(p))}" alt="">`:'🎁'}<span>${esc(p.name)}</span></button>`:'<div class="slot"><span class="ms">add</span></div>'}).join('');
  $('#tr').innerHTML=T.map((p,i)=>`<button class="tr" data-p="${i}">${im(p)?`<img src="${esc(im(p))}" alt="">`:'<span class="ms">redeem</span>'}<span><b>${esc(p.name)}</b><br><small>${R(eff(p))}</small></span></button>`).join('')||'<p class="mut">Treats show up here once products are live.</p>';
  $('#bt').textContent=R(b[1]+fee()+sel.reduce((a,p)=>a+eff(p),0));$('#bn').textContent='Live hamper price';const it=sel.reduce((a,p)=>a+eff(p),0);$('#bf').innerHTML=`Treats ${R(it)} + gift box ${R(fee())} + processing ${R(b[1])}`;
}
$('#ba').onclick=()=>{
  if(!sel.length)return;const ids={};sel.forEach(p=>ids[p.id]=(ids[p.id]||0)+1);
  put({box:sz,ids,n:sz+' custom hamper ('+sel.map(p=>p.name).join(', ')+')',p:BX[sz][1]+fee()+sel.reduce((a,p)=>a+eff(p),0),img:im(sel[0]),box_fee:fee(),proc:BX[sz][1]});
  sel=[];bld();
};


/* clicks */
document.addEventListener('click',e=>{
  const g=s=>e.target.closest(s);let t;
  if(t=g('[data-c]')){cat=t.dataset.c;$('#q').value='';shop();$('#shop').scrollIntoView({behavior:'smooth'})}
  else if(t=g('[data-id]')){const p=P.find(x=>x.id==t.dataset.id);if(p&&(p.category=='hamper'||p.preorder||p.stock>0)){const o=[...t.closest('.pc').querySelectorAll('.op')].map(s=>s.value).join(' / ');put({id:p.id,n:p.name,p:eff(p),img:im(p),o,h:p.category=='hamper',pre:!!p.preorder&&p.category!='hamper',pn:p.preorder_note||''})}}
  else if(t=g('[data-k]')){cart.splice(+t.dataset.k,1);draw()}
  else if(t=g('[data-r]')){rc=t.dataset.r;$$('[data-r]').forEach(b=>b.classList.toggle('on',b==t));$('#fe').hidden=rc!='email'}
  else if(t=g('[data-s]')){sz=t.dataset.s;bld()}
  else if(t=g('[data-p]')){const p=T[+t.dataset.p];if(p&&sel.length<BX[sz][0]){sel.push(p);bld()}}
  else if(t=g('[data-x]')){sel.splice(+t.dataset.x,1);bld()}
  else if(g('#cb,#nc')){e.preventDefault();drawer(true)}
  else if(g('#cx'))drawer(false);
});
$('#q').oninput=()=>shop();$('#so').onchange=()=>shop();

/* checkout: real order in the database */
const bank=()=>SH.bank?esc(SH.bank).replace(/\n/g,'<br>'):MC.bank;
$('#co').onclick=async()=>{
  const m=t=>$('#mg').textContent=t;m('');
  if(!cart.length)return m('Your cart is empty.');
  if(!$('#cn').value||!$('#cp').value||!$('#ca').value)return m('Please fill in your name, phone and address.');
  if(rc=='email'&&!$('#ce').value.includes('@'))return m('Please add your email for an email receipt.');
  const items=[],hampers=[];
  cart.forEach(i=>{if(i.box)hampers.push({box:i.box,items:Object.entries(i.ids).map(([product_id,qty])=>({product_id,qty}))});else items.push({product_id:i.id,qty:i.q,opt:i.o||null})});
  $('#co').disabled=true;
  const {data,error}=await sb.rpc('place_order',{p_name:$('#cn').value,p_phone:$('#cp').value,p_address:$('#ca').value,p_items:items,p_hampers:hampers,p_email:$('#ce').value||null,p_receipt:rc,p_note:$('#cno').value.trim()||null});
  if(error){$('#co').disabled=false;return m('Something in your cart just sold out. Remove it and try again.')}
  ref=data.ref;
  const total=+data.total+(+data.shipping||0);
  $('#bi').innerHTML=`<h3>Thank you! 💌</h3><p>Your order <b>${esc(ref)}</b> is in.</p>`+(data.ship_tbc
    ?`<p>Items total <b>${R(data.total)}</b>. Because your order has a hamper, we’ll confirm your delivery charge and message you the final total.</p>`
    :`<p>Your total is <b>${R(total)}</b> including ${R(data.shipping)} delivery.</p>`)
    +`<p>You don’t need to pay yet. We’ll message you shortly with a private link to pay by bank transfer and upload your slip for this order.</p>`;
  cart.length=0;draw();$('#f1').hidden=true;$('#co').hidden=true;
  $('#bk').hidden=false;$('#bk').scrollIntoView({behavior:'smooth'});
};

/* reviews */
$('#rs').onclick=async()=>{
  const n=$('#rn').value.trim(),b=$('#rb').value.trim();
  if(!n||!b)return $('#rm').textContent='Please add your name and a few words.';
  const {error}=await sb.from('reviews').insert({name:n,rating:+$('#rr').value,body:b});
  $('#rm').textContent=error?'Couldn’t send that. Please try again.':'Thank you! We’ll post it once we’ve read it. 💌';
  if(!error){$('#rn').value='';$('#rb').value=''}
};

/* scroll: the hamper opens, the tote turns */
function sc(){
  const a=$('.art');if(a)a.style.setProperty('--p',reduce?1:cl(scrollY/(innerHeight*.6)));
}
addEventListener('scroll',()=>requestAnimationFrame(sc),{passive:true});

/* load */
draw();sc();
try{
  const [a,b,c,d]=await Promise.all([sb.from('products').select('*').order('created_at'),sb.from('boxes').select('*'),sb.from('reviews').select('*').order('created_at',{ascending:false}),sb.from('shop_settings').select('*').eq('id',1).maybeSingle()]);
  const now=new Date();P=(a.data||[]).filter(p=>p.published&&(!p.live_from||new Date(p.live_from)<=now)&&(!p.live_until||new Date(p.live_until)>now));BX=Object.fromEntries((b.data||[]).map(x=>[x.name,[x.slots,+x.price]]));SH=d.data||{};
  T=P.filter(p=>p.category!='hamper'&&p.in_builder!==false&&p.stock>0&&!p.preorder);
  const ks=Object.keys(BX);sz=ks[Math.min(1,ks.length-1)]||'';
  shop();bld();
  const hs=P.filter(p=>p.category=='hamper').slice(0,3);$('#hampers').hidden=!hs.length;$('#hg').innerHTML=hs.map(card).join('');
  const rv=c.data||[];
  $('#rg').innerHTML=rv.length?rv.slice(0,6).map(r=>`<article class="card col"><div class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div><p>${esc(r.body)}</p><b class="sm">${esc(r.name)}</b></article>`).join(''):'<p class="mut">No reviews yet. Be the first to leave one below.</p>';
  const wn=v=>{const n=String(v).replace(/\D/g,'');return n.startsWith('0')?'94'+n.slice(1):n};
  $('#ft').innerHTML=[SH.phone&&`<a href="tel:${esc(String(SH.phone).replace(/\s/g,''))}">${esc(SH.phone)}</a>`,SH.wa&&`<a href="https://wa.me/${wn(SH.wa)}">WhatsApp</a>`,SH.ig&&`<a href="https://instagram.com/${esc(String(SH.ig).replace('@',''))}">Instagram</a>`,SH.fb&&`<span>${esc(SH.fb)}</span>`,SH.tt&&`<span>TikTok ${esc(SH.tt)}</span>`,SH.email&&`<a href="mailto:${esc(SH.email)}">${esc(SH.email)}</a>`].filter(Boolean).join('');
  sc();
}catch(e){console.error(e);$('#sp').innerHTML='<p class="mut">We couldn’t load products. Please refresh.</p>'}
