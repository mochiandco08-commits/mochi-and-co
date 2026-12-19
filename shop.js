import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
const sb=createClient(MC.url,MC.key);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const eff=p=>p.sale_price!=null&&(!p.sale_ends||new Date(p.sale_ends)>new Date())?+p.sale_price:+p.price;
const pic=(p,s)=>{const u=p.cutout_url||p.image_url;return u?`<img src="${esc(u)}" alt="" style="width:${s}px;height:${s}px;object-fit:contain">`:'🎁'};
const put=item=>{const f=!item.box&&cart.find(i=>i.id==item.id&&!i.box);f?f.q++:cart.push({q:1,...item});draw();$('#dr').classList.add('open')};
const msg=t=>{let m=$('#mg');if(!m){$('#co').insertAdjacentHTML('afterend','<p id="mg" style="color:var(--rose);font-weight:700"></p>');m=$('#mg')}m.textContent=t};
let ref='';

// Checkout: name, phone, address, then a real order in the database
$('#co').insertAdjacentHTML('beforebegin','<div>'+[['cn','Your name'],['cp','Phone or WhatsApp'],['ca','Delivery address']].map(([i,t])=>`<input id="${i}" placeholder="${t}" style="width:100%;padding:10px 14px;margin-top:8px;border-radius:14px;border:2px solid var(--pink);font:inherit">`).join('')+'<select id="cr" style="width:100%;padding:10px 14px;margin-top:8px;border-radius:14px;border:2px solid var(--pink);font:inherit"><option value="whatsapp">Send my receipt on WhatsApp</option><option value="email">Send my receipt by email</option></select><input id="ce" type="email" placeholder="Email (for email receipts)" style="width:100%;padding:10px 14px;margin-top:8px;border-radius:14px;border:2px solid var(--pink);font:inherit"></div>');
$('#co').onclick=async()=>{
  if(!cart.length)return;
  if(!$('#cn').value||!$('#cp').value||!$('#ca').value)return msg('Please fill in your name, phone and address.');
  if($('#cr').value=='email'&&!$('#ce').value.includes('@'))return msg('Please add your email for an email receipt.');
  const items=[],hampers=[];
  cart.forEach(i=>{if(i.box)hampers.push({box:i.box,items:Object.entries(i.ids).map(([product_id,qty])=>({product_id,qty}))});else items.push({product_id:i.id,qty:i.q})});
  const {data,error}=await sb.rpc('place_order',{p_name:$('#cn').value,p_phone:$('#cp').value,p_address:$('#ca').value,p_items:items,p_hampers:hampers,p_email:$('#ce').value||null,p_receipt:$('#cr').value});
  if(error)return msg('Something in your cart just sold out. Remove it and try again.');
  ref=data.ref;$('#rf').textContent=ref;$('#bk p').innerHTML=`Transfer <b>${R(data.total)}</b> to:<br>${MC.bank}`;$('#bk').hidden=false;$('#co').disabled=true;
};
$('#pd').onclick=async()=>{
  const f=$('#sl').files[0];if(!f)return msg('Please add a photo of your transfer slip.');
  const path=`${ref}/${Date.now()}-${f.name.replace(/[^\w.]/g,'_')}`;
  const {error}=await sb.storage.from('slips').upload(path,f);
  if(error)return msg('Slip upload failed. Try a smaller photo.');
  await sb.rpc('attach_slip',{p_ref:ref,p_path:path});
  cart.length=0;draw();
  $('#bk').innerHTML='<b>Thank you! 💌</b><p>We’ll check your slip and message you once it’s confirmed.</p>';
  setTimeout(()=>location.reload(),6000);
};

// Real products, boxes and reviews
try{
  const [{data:prods},{data:boxes},{data:revs}]=await Promise.all([sb.from('products').select('*').order('created_at'),sb.from('boxes').select('*'),sb.from('reviews').select('*').order('created_at',{ascending:false})]);
  const hs=(prods||[]).filter(p=>p.category=='hamper');
  $('#hg').innerHTML=hs.length?hs.map(p=>`<div class="card"><div class="art" style="background:var(--pink)">${pic(p,130)}</div><h3>${esc(p.name)}</h3><p>${p.season?`<span class="badge">${esc(p.season)}</span>`:''}</p><p><b>${R(eff(p))}</b>${eff(p)<p.price?` <s>${R(+p.price)}</s>`:''}</p><button class="btn" data-id="${p.id}">Add to cart</button></div>`).join(''):'<p class="sub">Our first hampers are on their way.</p>';
  $('#hg').onclick=e=>{const p=prods.find(x=>x.id==e.target.dataset.id);if(p)put({id:p.id,n:p.name,p:eff(p)})};

  const CN={all:'All',charm:'Charms',beauty:'Beauty',hair:'Hair',bag:'Bags',perfume:'Perfume',cake:'Cakes',candle:'Candles',coaster:'Coasters',figure:'Figures',favor:'Event favors',pouch:'Pouches',tech:'Tech',drinkware:'Drinkware'};
  const items=(prods||[]).filter(p=>p.category!='hamper');
  if(items.length){
    const cats=['all',...new Set(items.map(p=>p.category))];let cat='all';
    document.querySelector('#build').insertAdjacentHTML('beforebegin','<section class="s" id="shop"><h2>Shop</h2><p class="sub">Little treats you can add to any order.</p><div class="chips" id="sc" style="justify-content:center"></div><div class="grid" id="sp"></div></section>');
    document.querySelector('nav a[href="#bags"]').insertAdjacentHTML('beforebegin','<a href="#shop">Shop</a>');
    const paint=()=>{
      $('#sc').innerHTML=cats.map(c=>`<button class="chip ${c==cat?'on':''}" data-c="${c}">${CN[c]||c[0].toUpperCase()+c.slice(1)}</button>`).join('');
      $('#sp').innerHTML=items.filter(p=>cat=='all'||p.category==cat).map(p=>{const out=p.stock<1,low=!out&&p.stock<=p.low_stock_at;
        return `<div class="card">${p.image_url?`<img src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy" style="width:100%;aspect-ratio:1/1;object-fit:cover;display:block">`:'<div class="art" style="background:var(--pink)">🎁</div>'}<h3 style="margin-top:12px">${esc(p.name)}</h3><p>${esc(p.description)}</p>${low?`<p><span class="badge">Only ${p.stock} left</span></p>`:''}<p><b>${R(eff(p))}</b>${eff(p)<p.price?` <s>${R(+p.price)}</s>`:''}</p><button class="btn" data-id="${p.id}" ${out?'disabled style="opacity:.5"':''}>${out?'Sold out':'Add to cart'}</button></div>`}).join('')||'<p class="sub">Nothing here yet.</p>';
    };
    paint();
    $('#sc').onclick=e=>{if(e.target.dataset.c){cat=e.target.dataset.c;paint()}};
    $('#sp').onclick=e=>{const p=items.find(x=>x.id==e.target.dataset.id);if(p&&p.stock>0)put({id:p.id,n:p.name,p:eff(p)})};
  }

  const bag=(prods||[]).find(p=>p.category=='bag');
  if(bag){$('#bb').textContent='Add '+bag.name+' · '+R(eff(bag));$('#bb').onclick=()=>put({id:bag.id,n:bag.name,p:eff(bag)})}else $('#bb').hidden=true;

  P.length=0;(prods||[]).filter(p=>p.category!='hamper'&&p.in_builder!==false&&p.stock>0).forEach(p=>P.push([p.name,pic(p,40),eff(p),p.id]));
  if(boxes?.length){for(const k in S)delete S[k];boxes.forEach(b=>S[b.name]=[b.slots,+b.price]);sz=boxes[Math.min(1,boxes.length-1)].name}
  sel.length=0;bld();
  $('#ba').onclick=()=>{
    if(!sel.length)return;const ids={};sel.forEach(i=>ids[P[i][3]]=(ids[P[i][3]]||0)+1);
    put({box:sz,ids,n:sz+' custom hamper ('+sel.map(i=>P[i][0]).join(', ')+')',p:S[sz][1]+sel.reduce((a,i)=>a+P[i][2],0)});
  };

  document.querySelector('#reviews .grid').innerHTML=!revs?.length?'<p class="sub">No reviews yet. Be the first to leave one below.</p>':revs.slice(0,6).map(r=>`<div class="card" style="padding:22px"><div class="rv">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div><p>${esc(r.body)}</p><b>${esc(r.name)}</b></div>`).join('');
}catch(e){console.error(e)}

// Review form: reviews wait for your approval in the dashboard
const IN='width:100%;padding:10px 14px;margin-top:8px;border-radius:14px;border:2px solid var(--pink);font:inherit';
document.querySelector('#reviews .grid').insertAdjacentHTML('afterend',`<div class="card" style="max-width:520px;margin:26px auto 0;padding:20px"><h3>Leave a review</h3>
<input id="rn" placeholder="Your name" maxlength="60" style="${IN}"><select id="rr" style="${IN}">${[5,4,3,2,1].map(n=>`<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select>
<textarea id="rb" rows="3" maxlength="400" placeholder="What did you think?" style="${IN}"></textarea>
<button class="btn" id="rs" style="margin-top:10px">Send review</button><p id="rm"></p></div>`);
$('#rs').onclick=async()=>{
  const n=$('#rn').value.trim(),b=$('#rb').value.trim();
  if(!n||!b)return $('#rm').textContent='Please add your name and a few words.';
  const {error}=await sb.from('reviews').insert({name:n,rating:+$('#rr').value,body:b});
  $('#rm').textContent=error?'Couldn’t send that. Please try again.':'Thank you! We’ll post it once we’ve read it. 💌';
  if(!error){$('#rn').value='';$('#rb').value=''}
};
