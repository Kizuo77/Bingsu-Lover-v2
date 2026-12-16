window.addEventListener('error', function(e){var c=document.getElementById('menu-container');if(c && !c.querySelector('.product-card')) c.textContent='JavaScript error: '+e.message;});
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

        // ล้าง API URL เดิมเรียบร้อยแล้ว (ใส่ URL ใหม่ที่นี่เมื่อต้องการเชื่อมต่อ)
        const SCRIPT_URL = ""; 

        const isSpecialEffectEnabled = true; 

        let menuData = [];

        let riceOptionsData = [];

        let toppingsData = [];

        let cart = [];
        let itemQuantities = {};
        const urlParams = new URLSearchParams(window.location.search);
        let tableNumber = String(urlParams.get("table") || "01").replace(/[^a-zA-Z0-9-]/g, "").slice(0,12) || "01";
        let currentItem = null;
        document.getElementById('table-number').innerText = tableNumber;

        function renderMenu() {
            const container = document.getElementById('menu-container');
            container.innerHTML = '';
            menuData.forEach((group, index) => {
                let groupHTML = `<section class="menu-group" id="group-${index}"><h2 class="group-title">${esc(group.category)}</h2><div class="product-grid">`;
                group.items.forEach(item => {
                    if (itemQuantities[item.id] === undefined) itemQuantities[item.id] = 1;
                    let qty = itemQuantities[item.id];
                    let isAvailable = item.available !== false;

                    let isSpecial = isSpecialEffectEnabled && (item.name.includes("✨") || item.name.includes("ເມນູໃໝ່"));
                    let cardStyleClass = isSpecial 
                        ? "animate-special-card p-4 rounded-2xl shadow-md flex items-center space-x-3 relative overflow-hidden" 
                        : "bg-white p-3.5 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-3";

                    let actionSection = isAvailable 
                        ? `<div class="flex items-center justify-between mt-2" onclick="event.stopPropagation()">
                                <div class="flex items-center border border-pink-200 rounded-xl bg-pink-50/50 overflow-hidden shadow-xs">
                                    <button onclick="changeQty(${item.id}, -1)" class="px-2.5 py-1 text-gray-600 hover:bg-pink-100 font-bold text-xs">-</button>
                                    <span id="qty-${item.id}" class="px-3 text-xs font-bold text-pink-700">${qty}</span>
                                    <button onclick="changeQty(${item.id}, 1)" class="px-2.5 py-1 text-gray-600 hover:bg-pink-100 font-bold text-xs">+</button>
                                </div>
                                <button onclick="handleItemClick(${item.id})" class="bg-pink-600 hover:bg-pink-700 text-white px-4 py-1.5 rounded-xl font-bold text-xs transition shadow-sm">
                                    ${item.hasOption ? 'ເລືອກ' : 'ສັ່ງ'}
                                </button>
                           </div>`
                        : `<div class="mt-2"><span class="bg-gray-100 text-gray-400 px-3 py-1 rounded-lg font-bold text-xs">ສິນຄ້າໝົດ</span></div>`;

                    groupHTML += `
                        <div class="product-card ${!isAvailable ? 'opacity-50' : ''}">
                            <img src="${esc(item.img)}" alt="${esc(item.name)}" class="product-image" loading="lazy" decoding="async">${isSpecial ? '<span class="special-tag">NEW</span>' : ''}
                            <div class="flex-1">
                                <h3 class="font-bold text-gray-800 text-sm leading-snug">${esc(item.name)}</h3>
                                <p class="text-pink-600 font-bold mt-0.5 text-sm">${item.price.toLocaleString()} ₭</p>
                                ${actionSection}
                            </div>
                        </div>
                    `;
                });
                groupHTML += `</div></section>`;
                container.innerHTML += groupHTML;
            });
        }

        function changeQty(id, delta) {
            if (itemQuantities[id] + delta >= 1) {
                itemQuantities[id] += delta;
                document.getElementById(`qty-${id}`).innerText = itemQuantities[id];
            }
        }

        function handleItemClick(id) {
            let foundItem = null;
            menuData.forEach(g => {
                let match = g.items.find(i => i.id === id);
                if (match) foundItem = match;
            });
            if (!foundItem || foundItem.available === false) return;

            let qty = itemQuantities[id] || 1;
            if (foundItem.hasOption) {
                openModal(foundItem, qty);
            } else {
                addToCartDirect(foundItem.name, foundItem.price, qty, foundItem.id);
                itemQuantities[id] = 1;
                document.getElementById(`qty-${id}`).innerText = 1;
            }
        }

        function openModal(item, qty) {
            currentItem = { ...item, qty: qty };
            document.getElementById('modalTitle').innerText = `${esc(item.name)} (x${qty})`;
            
            const toppingContainer = document.getElementById('topping-list');
            const modalOptionLabel = document.getElementById('modalOptionLabel');
            toppingContainer.innerHTML = '';

            let optionsList = [];
            if (item.optionType === "rice") {
                modalOptionLabel.innerText = "ເລືອກເພີ່ມເຕີມ (ລະດັບຄວາມເຜັດ)";
                optionsList = riceOptionsData;
            } else {
                modalOptionLabel.innerText = "ເລືອກທັອບປິ້ງເພີ່ມ (ສຳລັບບິງຊູ)";
                optionsList = toppingsData;
            }

            optionsList.forEach((opt) => {
                let priceText = opt.price > 0 ? ` (+${opt.price.toLocaleString()} ₭)` : '';
                toppingContainer.innerHTML += `
                    <label class="flex items-center justify-between border border-pink-100 p-2.5 rounded-xl cursor-pointer hover:bg-pink-50/50 transition">
                        <span class="font-medium text-gray-700">${esc(opt.name)}${priceText}</span>
                        <input type="checkbox" value="${esc(opt.name)}" data-price="${opt.price}" class="topping-checkbox accent-pink-600 w-4 h-4" onchange="updateModalPrice()">
                    </label>
                `;
            });

            updateModalPrice();
            document.getElementById('optionModal').classList.remove('hidden');
        }

        function updateModalPrice() {
            let toppingTotal = 0;
            document.querySelectorAll('.topping-checkbox:checked').forEach(el => {
                toppingTotal += parseInt(el.getAttribute('data-price')) || 0;
            });
            let total = (currentItem.price + toppingTotal) * currentItem.qty;
            document.getElementById('modalPrice').innerText = total.toLocaleString() + ' ₭';
            currentItem.currentPricePerUnit = currentItem.price + toppingTotal;
        }

        function closeModal() { document.getElementById('optionModal').classList.add('hidden'); }

        function addToCartModal() {
            const live=menuData.flatMap(g=>g.items).find(i=>i.id===currentItem.id);
            if(!live||live.available===false){alert('ສິນຄ້າໝົດ');closeModal();return;}
            const toppings = Array.from(document.querySelectorAll('.topping-checkbox:checked')).map(el => ({
                name: el.value, price: parseInt(el.getAttribute('data-price'))
            }));
            
            for (let i = 0; i < currentItem.qty; i++) {
                cart.push({ id: currentItem.id, name: currentItem.name, price: currentItem.currentPricePerUnit, toppings: toppings });
            }

            itemQuantities[currentItem.id] = 1;
            const qtyEl=document.getElementById(`qty-${currentItem.id}`);if(qtyEl)qtyEl.innerText=1;

            updateCartUI();
            closeModal();
        }

        function addToCartDirect(name, price, qty, id) {
            for (let i = 0; i < qty; i++) {
                cart.push({ id: id, name: name, price: price, toppings: [] });
            }
            updateCartUI();
        }

        function ensureReceiptButton() {
            const bar=document.getElementById('cartBar');
            if(document.getElementById('last-slip-button')) return;
            const button=document.createElement('button');
            button.id='last-slip-button'; button.type='button';
            button.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2zM9 9h6M9 13h6"/></svg><span>ໃບບິນລ່າສຸດ</span>';
            button.onclick=()=>{const d=document.getElementById('sweet-receipt');if(lastSlip&&d&&!d.open)d.showModal();};
            bar.prepend(button);
            const style=document.createElement('style');style.textContent=`
            #cartBar{gap:10px;align-items:center;padding:12px!important;flex-wrap:nowrap}
            #cartBar[hidden],#cartBar [hidden]{display:none!important}
            #last-slip-button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:48px;flex:0 0 auto;padding:7px 10px;border:1px solid var(--brand-accent);border-radius:14px;background:var(--brand-bg);color:var(--brand-ink);font-size:11px;font-weight:700;line-height:1.3}
            #cartBar.receipt-only #last-slip-button{flex:1;flex-direction:row;gap:9px;font-size:13px}
            #cartBar>div{min-width:0;flex:1} #cartBar>button:not(#last-slip-button){flex-shrink:0;padding-inline:12px!important}
            @media(max-width:360px){#cartBar{gap:5px;padding:8px!important}#last-slip-button{padding:5px;font-size:10px}#cartBar>button:not(#last-slip-button){padding-inline:7px!important}}
            `;document.head.append(style);
        }
        function updateCartUI() {
            ensureReceiptButton();
            const bar=document.getElementById('cartBar');
            const hasCart=cart.length>0;
            bar.classList.toggle('hidden',!hasCart&&!lastSlip);
            bar.hidden=!hasCart&&!lastSlip;
            bar.classList.toggle('receipt-only',!hasCart);
            document.getElementById('last-slip-button').hidden=!lastSlip;
            document.getElementById('cartCount').parentElement.parentElement.hidden=!hasCart;
            bar.querySelector('button:not(#last-slip-button)').hidden=!hasCart;
            document.getElementById('cartCount').innerText=cart.length;
            document.getElementById('cartTotal').innerText=cart.reduce((sum,item)=>sum+item.price,0).toLocaleString()+' ₭';
        }

        function openConfirmCartModal() {
            const container = document.getElementById('confirm-cart-items');
            container.innerHTML = '';
            let grandTotal = 0;

            if (cart.length === 0) {
                container.innerHTML = `<p class="text-center text-gray-400 py-4 text-xs">ບໍ່ມີລາຍການໃນກະຕ່າ</p>`;
                document.getElementById('confirm-cart-total').innerText = '0 ₭';
                return;
            }

            cart.forEach((item, index) => {
                grandTotal += item.price;
                let toppingsText = item.toppings && item.toppings.length > 0 
                    ? `<div class="text-gray-400 text-[11px]">+ ${esc(item.toppings.map(t => t.name).join(', '))}</div>` 
                    : '';

                container.innerHTML += `
                    <div class="bg-gray-50 p-3 rounded-2xl flex justify-between items-center border border-gray-100">
                        <div class="space-y-0.5 flex-1 pr-2">
                            <p class="font-bold text-gray-800 text-xs">${index + 1}. ${esc(item.name)}</p>
                            ${toppingsText}
                            <p class="text-xs text-pink-600 font-bold">${item.price.toLocaleString()} ₭</p>
                        </div>
                        <button onclick="removeCartItem(${index})" class="bg-red-50 hover:bg-red-100 text-red-500 w-8 h-8 rounded-xl font-bold text-xs flex items-center justify-center transition shrink-0" title="ລຶບລາຍການນີ້">
                            🗑️
                        </button>
                    </div>
                `;
            });

            document.getElementById('confirm-cart-total').innerText = grandTotal.toLocaleString() + ' ₭';
            document.getElementById('confirmCartModal').classList.remove('hidden');
        }

        function closeConfirmCartModal() {
            document.getElementById('confirmCartModal').classList.add('hidden');
        }

        function removeCartItem(index) {
            cart.splice(index, 1);
            updateCartUI();
            openConfirmCartModal();
            if (cart.length === 0) {
                closeConfirmCartModal();
            }
        }

        function getGroupedOrders(orders) {
            let map = {};
            orders.forEach(item => {
                let toppingsKey = item.toppings ? item.toppings.map(t => t.name).sort().join(',') : '';
                let key = item.name + '|' + item.price + '|' + toppingsKey;
                if (map[key]) map[key].qty += 1;
                else map[key] = { name: item.name, price: item.price, toppings: item.toppings, qty: 1 };
            });
            return Object.values(map);
        }

function receiptTheme(){
 const s=getComputedStyle(document.documentElement), v=(k,d)=>s.getPropertyValue(k).trim()||d;
 const accent=v('--brand-accent','#a63e64'), ink=v('--brand-ink','#65434e'), bg=v('--brand-bg','#fff7f0'), soft=v('--brand-pink','#fce0e9');
 const themes={'#59438a':['✦','HAPPY NEW YEAR 2027','#10162f','#ffe3a0','fireworks'],'#55418c':['✦','HAPPY NEW YEAR 2027','#10152e','#ffe3a0','fireworks'],'#a62d49':['✦','HAPPY NEW YEAR 2027','#a62d49','#fff0cd','fireworks'],'#a51f36':['❄','MERRY CHRISTMAS','#123d2e','#fff0cc','snow'],'#b91c24':['福','新年快乐 · 恭喜发财','#b91c24','#ffe3a0','lantern']};
 const t=themes[accent.toLowerCase()]||['♡','Thank you, Sweetie!',soft,accent,'hearts'];
 return {accent,ink,bg,soft,solid:v('--receipt-solid','0')==='1',mark:v('--receipt-mark',t[0]),greeting:v('--receipt-greeting',t[1]),header:v('--receipt-header',t[2]),headerInk:v('--receipt-header-ink',t[3]),motif:v('--receipt-motif',t[4])};
}
function receiptDecor(ctx,t,w,h){ctx.save();ctx.strokeStyle=t.headerInk;ctx.fillStyle=t.headerInk;ctx.globalAlpha=.65;for(const side of [0,1]){const x=w*(side?.91:.09),y=h*.43,r=h*.24;if(t.motif==='fireworks'){for(let i=0;i<20;i++){const a=i*Math.PI/10;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r*.35,y+Math.sin(a)*r*.35);ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);ctx.stroke();ctx.beginPath();ctx.arc(x+Math.cos(a)*r*1.15,y+Math.sin(a)*r*1.15,1.5,0,Math.PI*2);ctx.fill();}}else{ctx.font=`${h*.22}px sans-serif`;ctx.textAlign='center';ctx.fillText(t.mark,x,y);}}ctx.restore();}

let lastSlip = null;


async function loadThemeArt(t){
 const css=getComputedStyle(document.documentElement);
 const read=k=>css.getPropertyValue(k).trim();
 const load=async value=>{const m=value.match(/^url\(["']?(.*?)["']?\)$/s);if(!m)return null;const img=new Image();img.crossOrigin='anonymous';return await new Promise(resolve=>{const timer=setTimeout(()=>resolve(null),2000);img.onload=()=>{clearTimeout(timer);resolve(img)};img.onerror=()=>{clearTimeout(timer);resolve(null)};img.src=m[1];});};
 t.art=await load(read('--receipt-art')||read('--fireworks-art')||read('--holiday-art')||read('--coin-pattern'));
 t.sideArt=await load(read('--lantern'));
 return t;
}
function paintThemeArt(ctx,t,w,h){
 if(!t.art&&!t.sideArt)return false;
 ctx.save();
 if(t.art){const im=t.art;const scale=Math.max(w/im.naturalWidth,h/im.naturalHeight);const iw=im.naturalWidth*scale,ih=im.naturalHeight*scale;ctx.drawImage(im,(w-iw)/2,(h-ih)/2,iw,ih);}
 if(t.sideArt){const im=t.sideArt,ih=h*.45,iw=ih*im.naturalWidth/im.naturalHeight;for(const x of [w*.12,w*.88])ctx.drawImage(im,x-iw/2,15,iw,ih);}
 if(!t.solid){const shade=ctx.createLinearGradient(0,0,w,0);shade.addColorStop(0,'transparent');shade.addColorStop(.18,'transparent');shade.addColorStop(.36,t.header);shade.addColorStop(.64,t.header);shade.addColorStop(.82,'transparent');shade.addColorStop(1,'transparent');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);}ctx.restore();return true;
}
function receiptHeaderImage(t,w=560,h=302){const c=document.createElement('canvas');c.width=w;c.height=h;premiumHeader(c.getContext('2d'),t,w,h);return c.toDataURL('image/png');}

function premiumHeader(ctx,t,w,h){
 ctx.save();ctx.beginPath();ctx.roundRect(0,0,w,h,24);ctx.clip();
 if(t.solid){ctx.fillStyle=t.header;ctx.fillRect(0,0,w,h);}else{const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,t.header);g.addColorStop(.55,t.header);g.addColorStop(1,t.accent);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 for(const side of [0,1]){const x=w*(side?.91:.09),y=h*.27;const glow=ctx.createRadialGradient(x,y,0,x,y,w*.16);glow.addColorStop(0,'rgba(255,220,150,.25)');glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);}}
 if(!paintThemeArt(ctx,t,w,h))receiptDecor(ctx,t,w,h*.75);ctx.strokeStyle=t.headerInk;ctx.globalAlpha=.65;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(8,8,w-16,h-16,18);ctx.stroke();ctx.restore();
}

const receiptLogoURL='https://lh3.googleusercontent.com/d/1DUy6y4NfvVQ99p1FNEvByRjY_66tGBkB';
async function loadReceiptLogo(){for(const src of ['assets/logo.png',receiptLogoURL]){const img=new Image();img.crossOrigin='anonymous';const ok=await new Promise(resolve=>{const timer=setTimeout(()=>resolve(false),2500);img.onload=()=>{clearTimeout(timer);resolve(true)};img.onerror=()=>{clearTimeout(timer);resolve(false)};img.src=src;});if(ok&&img.naturalWidth)return img;}return null;}
function drawReceiptLogo(ctx,img,cx,cy,size,t){if(!img)return false;ctx.save();ctx.fillStyle='#ffffff';ctx.strokeStyle=t.headerInk;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(cx-size/2,cy-size/2,size,size,12);ctx.fill();ctx.stroke();const scale=Math.min((size-10)/img.naturalWidth,(size-10)/img.naturalHeight);const w=img.naturalWidth*scale,h=img.naturalHeight*scale;ctx.drawImage(img,cx-w/2,cy-h/2,w,h);ctx.restore();return true;}

async function showReceipt(order, result, customer) {
  await document.fonts.ready;
  const logo=await loadReceiptLogo();
  const t=await loadThemeArt(receiptTheme());
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = (size, bold=false) => `${bold?'700':'400'} ${size}px 'Noto Sans Lao', Manrope, sans-serif`;
  const wrap = (value, width, size, bold=false) => {
    ctx.font=font(size,bold); const lines=[]; let line='';
    const parts=typeof Intl.Segmenter==='function' ? Array.from(new Intl.Segmenter('lo',{granularity:'grapheme'}).segment(String(value)),x=>x.segment):Array.from(String(value));
    for(const ch of parts){if(line && ctx.measureText(line+ch).width>width){lines.push(line);line='';}line+=ch;} if(line)lines.push(line);return lines;
  };
  const grouped=getGroupedOrders(order);
  const entries=grouped.map(i=>({i,n:wrap(i.name+' ×'+i.qty,350,19,true),t:wrap((i.toppings||[]).map(t=>t.name).join(' · '),480,15)}));
  const meta=[...wrap('ຊື່ລູກຄ້າ: '+customer,510,17),...wrap('ORDER: '+result.id,510,14),new Date().toLocaleString('en-GB',{timeZone:'Asia/Vientiane'})];
  const h=650+meta.length*27+entries.reduce((s,e)=>s+e.n.length*29+e.t.length*24+22,0);
  canvas.width=1200;canvas.height=h*2;ctx.scale(2,2);
  const rect=(x,y,w,h,r,c)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill();};
  const text=(s,x,y,size=18,color=t.ink,bold=false,align='left')=>{ctx.font=font(size,bold);ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(s,x,y);};
  const money=n=>Number(n).toLocaleString('en-US')+' ₭';
  rect(0,0,600,h,28,t.bg);ctx.save();ctx.translate(20,20);premiumHeader(ctx,t,560,302);ctx.restore();
  if(!drawReceiptLogo(ctx,logo,300,94,108,t)) text(t.mark,300,105,44,t.headerInk,true,'center');
  text('BINGSU LOVER',300,185,34,t.headerInk,true,'center');
  text(t.greeting,300,224,19,t.headerInk,true,'center');
  text('ໃບບິນ / ORDER SLIP',300,275,20,t.headerInk,true,'center');
  rect(40,337,520,43,18,t.soft);text('ໂຕະ / TABLE '+tableNumber,300,365,20,t.accent,true,'center');
  let y=410;for(const line of meta){text(line,44,y,15);y+=27;}
  const dash=()=>{ctx.strokeStyle=t.accent;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(40,y);ctx.lineTo(560,y);ctx.stroke();ctx.setLineDash([]);y+=32;};
  dash();for(const e of entries){text(money(e.i.price*e.i.qty),556,y,18,t.accent,true,'right');for(const line of e.n){text(line,44,y,19,t.ink,true);y+=29;}for(const line of e.t){text(line,54,y,15,t.ink);y+=24;}y+=22;}
  dash();rect(35,y-12,530,83,20,t.soft);text('ລວມທັງໝົດ / TOTAL',300,y+15,17,t.accent,true,'center');text(money(result.total),300,y+49,30,t.accent,true,'center');y+=99;
  text(t.greeting,300,y,22,t.accent,true,'center');text('ຂອບໃຈທີ່ໃຊ້ບໍລິການ',300,y+29,16,t.ink,false,'center');
  // Extend canvas if necessary: height budget is computed above.
  lastSlip={url:canvas.toDataURL('image/png'),name:'Bingsu-Lover-'+result.id+'.png'};
  let dialog=document.getElementById('sweet-receipt');
  if(!dialog){dialog=document.createElement('dialog');dialog.id='sweet-receipt';dialog.style.cssText='position:fixed;inset:0;margin:auto;width:min(92vw,420px);max-height:90dvh;overflow:auto;border:1px solid #f3c5d5;border-radius:28px;background:#fff9f5;padding:20px;box-shadow:0 20px 80px #74334b55;color:#a82d51;text-align:center;z-index:9999';dialog.innerHTML='<style>#sweet-receipt::backdrop{background:#38252b88;backdrop-filter:blur(5px)}@keyframes sweetIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}#sweet-receipt[open]{animation:sweetIn .3s ease-out}</style><div style="font-size:32px">♡ 🍓 ♡</div><h2 style="font-size:22px;font-weight:800">ສັ່ງອາຫານສຳເລັດ!</h2><p style="font-size:13px;margin:6px 0 14px">Thank you, Sweetie!</p><img alt="Order slip" style="width:100%;border-radius:18px;border:1px solid #f3c5d5"><a style="display:block;background:#a82d51;color:white;border-radius:18px;padding:14px;margin-top:14px;font-weight:bold" >↓ ບັນທຶກໃບບິນ / Save PNG</a><button type="button" style="margin-top:8px;width:100%;color:#a82d51">ປິດ / Close</button>';dialog.querySelector('button').onclick=()=>dialog.close();document.body.append(dialog);}
  dialog.style.background=t.bg;dialog.style.color=t.ink;dialog.style.borderColor=t.accent;dialog.querySelector('div').textContent=t.mark;dialog.querySelector('p').textContent=t.greeting;dialog.querySelector('a').style.background=t.accent;dialog.querySelector('button').style.color=t.accent;dialog.querySelector('img').style.borderColor=t.accent;
  dialog.querySelector('img').src=lastSlip.url;const a=dialog.querySelector('a');a.href=lastSlip.url;a.download=lastSlip.name;
  if(!dialog.open)dialog.showModal();
  ensureReceiptButton(); updateCartUI();
}

let checkoutBusy=false;
function checkoutLeave(e){e.preventDefault();e.returnValue='';}
function checkoutPopup(mode,message=''){
 let d=document.getElementById('checkout-progress');
 if(!d){
 d=document.createElement('dialog');d.id='checkout-progress';d.setAttribute('aria-labelledby','checkout-progress-title');
 d.innerHTML=`<style>
 #checkout-progress{position:fixed;inset:0;margin:auto;width:min(90vw,380px);box-sizing:border-box;padding:28px;border:1px solid var(--brand-accent,#a63e64);border-radius:28px;background:var(--brand-bg,#fff7f0);color:var(--brand-ink,#65434e);text-align:center;box-shadow:0 20px 80px #0005;font-family:inherit;max-height:90vh;overflow:auto}
 #checkout-progress::backdrop{background:#201523aa;backdrop-filter:blur(5px)}
 #checkout-progress .checkout-wheel{width:78px;height:78px;margin:0 auto 18px;position:relative;display:grid;place-items:center;font-size:32px}
 #checkout-progress .checkout-wheel:before{content:'';position:absolute;inset:0;border:4px solid var(--brand-pink,#fce0e9);border-top-color:var(--brand-accent,#a63e64);border-radius:50%;animation:checkoutSpin .85s linear infinite}
 #checkout-progress:not([data-mode="loading"]) .checkout-wheel:before{animation:none;border-color:var(--brand-accent,#a63e64)}
 @keyframes checkoutSpin{to{transform:rotate(360deg)}}
 @media(prefers-reduced-motion:reduce){#checkout-progress .checkout-wheel:before{animation:none}}
 #checkout-progress h2{font-size:21px;font-weight:800;margin:0 0 12px}#checkout-progress p{font-size:14px;line-height:1.7;overflow-wrap:anywhere}#checkout-progress button{margin-top:18px;padding:12px 24px;width:100%;border-radius:16px;background:var(--brand-accent,#a63e64);color:white;font-weight:700}#checkout-progress button[hidden]{display:none}
 </style><div class="checkout-wheel" aria-hidden="true"></div><h2 id="checkout-progress-title"></h2><p role="status" aria-live="polite"></p><button type="button">ປິດ / Close</button>`;
 d.addEventListener('cancel',e=>{if(checkoutBusy)e.preventDefault();});
 d.querySelector('button').onclick=()=>{if(!checkoutBusy)d.close();};document.body.append(d);
 }
 d.dataset.mode=mode;d.setAttribute('aria-busy',String(mode==='loading'));
 d.querySelector('.checkout-wheel').textContent=mode==='loading'?'🍧':mode==='success'?'✓':'!';
 d.querySelector('h2').textContent=mode==='loading'?'ກຳລັງສັ່ງອາຫານ...':mode==='success'?'ສັ່ງສຳເລັດ!':mode==='unknown'?'ຍັງຢືນຢັນອໍເດີບໍ່ໄດ້':'ສັ່ງບໍ່ສຳເລັດ';
 d.querySelector('p').textContent=message||'ກະລຸນາລໍຖ້າ ຢ່າປິດໜ້ານີ້';d.querySelector('button').hidden=mode==='loading';if(!d.open)d.showModal();return d;
}
// Direct CallMeBot request. This key is visible to website visitors.
async function notifyTelegramDirect(result,items){
 const key='LTUxNTg0MjU1ODA';
 const base='https://api.callmebot.com/telegram/group.php?apikey='+encodeURIComponent(key)+'&html=no&text=';
 const header='🍧 BINGSU LOVER\n🔔 ออเดอร์ใหม่ | โต๊ะ '+tableNumber+'\nID: '+result.id+'\nยอดรวม: '+Number(result.total).toLocaleString('en-US')+' ₭\n';
 const lines=getGroupedOrders(items).map((i,n)=>(n+1)+'. '+i.name+' × '+i.qty+((i.toppings||[]).length?'\n + '+i.toppings.map(t=>t.name).join(', '):''));
 const parts=[];let part=header;
 for(const ch of lines.join('\n')){if((base+encodeURIComponent(part+ch)).length>1900){parts.push(part);part='โต๊ะ '+tableNumber+' | '+result.id+' (ต่อ)\n';}part+=ch;}if(part)parts.push(part);
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);
 try{for(const text of parts){await fetch(base+encodeURIComponent(text),{method:'GET',mode:'no-cors',credentials:'omit',cache:'no-store',signal:controller.signal});}}finally{clearTimeout(timer);}
 // Opaque response: delivery cannot be verified.
}

async function submitOrder(){
 const btn=document.getElementById('checkoutBtn');if(checkoutBusy||!cart.length||btn.disabled)return;
 const customerName=document.getElementById('customer-name').value.trim();if(!customerName){alert('⚠️ ກະລຸນາປ້ອນຊື່ ຫຼື ເບີໂທລະສັບ!');document.getElementById('customer-name').focus();return;}
 const originalText=btn.innerText,currentOrderItems=JSON.parse(JSON.stringify(cart));let sent=false, saved=false, popup;
 checkoutBusy=true;btn.disabled=true;btn.innerText='ກຳລັງດຳເນີນການ...';window.addEventListener('beforeunload',checkoutLeave);
 try{
 popup=checkoutPopup('loading');
 await loadMenu();if(!menuRefreshOK)throw Error('ກວດສອບເມນູບໍ່ສຳເລັດ');
 const live=menuData.flatMap(g=>g.items);const unavailable=currentOrderItems.filter(x=>!live.some(i=>i.id===x.id&&i.available!==false));
 if(unavailable.length)throw Error('ສິນຄ້າໝົດ: '+[...new Set(unavailable.map(x=>x.name))].join(', '));
 sent=true;const result=await rpc('placeOrder',{table:tableNumber,customer:customerName,items:currentOrderItems});
 if(!result||!result.id||!Number.isFinite(Number(result.total)))throw Error('Invalid order response');
 saved=true;cart=[];updateCartUI();closeConfirmCartModal();
 popup.querySelector('p').textContent='ກຳລັງແຈ້ງພະນັກງານ...';
 try{await notifyTelegramDirect(result,currentOrderItems);}catch(e){console.warn('Telegram request failed');}
 popup.querySelector('p').textContent='ສັ່ງສຳເລັດ! ກຳລັງສ້າງໃບບິນ...';
 try{await showReceipt(currentOrderItems,result,customerName);popup.close();}catch(e){console.error(e);checkoutPopup('success','ORDER: '+result.id+' — ສ້າງໃບບິນບໍ່ສຳເລັດ. ກະລຸນາແຈ້ງພະນັກງານ.');}
 }catch(e){console.error(e);checkoutPopup(saved?'success':sent?'unknown':'error',saved?'ບັນທຶກອໍເດີແລ້ວ. ກະລຸນາແຈ້ງພະນັກງານ.':sent?'ກະລຸນາໃຫ້ພະນັກງານກວດສອບອໍເດີກ່ອນສັ່ງອີກຄັ້ງ. '+(e.message||''):(e.message||'')+' — ກະລຸນາລອງໃໝ່.');}
 finally{checkoutBusy=false;window.removeEventListener('beforeunload',checkoutLeave);btn.innerText=originalText;btn.disabled=false;}
}

let menuLoaded=false, menuRequest=null, menuSignature='', menuRefreshOK=false;
function loadMenu() {
 if(menuRequest)return menuRequest;
 const container=document.getElementById('menu-container');
 menuRequest=(async()=>{
  try{
   const data=await rpc('publicMenu');
   if(!data||!Array.isArray(data.menu))throw new Error('Invalid menu response');
   const next=data.menu, signature=JSON.stringify(next);
   toppingsData=data.toppings||[];riceOptionsData=data.rice||[];
   if(!menuLoaded||signature!==menuSignature){
    const categoriesChanged=!menuLoaded||JSON.stringify(menuData.map(g=>g.category))!==JSON.stringify(next.map(g=>g.category));
    menuData=next;renderMenu();
    if(categoriesChanged){const nav=document.getElementById('category-nav');nav.replaceChildren();menuData.forEach((g,i)=>{const a=document.createElement('a');a.href='#group-'+i;a.textContent=g.category;nav.appendChild(a);});}
    menuSignature=signature;
   }
   menuLoaded=true;menuRefreshOK=true;
  }catch(e){menuRefreshOK=false;console.warn('Menu refresh failed',e);if(!menuLoaded)container.textContent='Menu error: '+(e.message||String(e));}
 })().finally(()=>{menuRequest=null;});
 return menuRequest;
}
updateCartUI();loadMenu();
setInterval(()=>{if(!document.hidden)loadMenu();},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadMenu();});

(()=>{const box=document.querySelector('.slideshow'), slides=[...box.querySelectorAll('.banner-slide')],dots=[...box.querySelectorAll('.slide-dot')],pause=box.querySelector('.slide-pause');let index=0,timer,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,start=null;function show(n){index=(n+slides.length)%slides.length;slides.forEach((el,i)=>{el.classList.toggle('shown',i===index);el.setAttribute('aria-hidden',String(i!==index))});dots.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))}function schedule(){clearInterval(timer);if(playing&&!document.hidden)timer=setInterval(()=>show(index+1),5000);pause.textContent=playing?'Ⅱ':'▶';pause.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow')}function go(n){show(n);schedule()}dots.forEach((el,i)=>el.onclick=()=>go(i));box.querySelector('.slide-prev').onclick=()=>go(index-1);box.querySelector('.slide-next').onclick=()=>go(index+1);pause.onclick=()=>{playing=!playing;schedule()};box.addEventListener('touchstart',e=>{start=e.touches[0].clientX},{passive:true});box.addEventListener('touchend',e=>{if(start!==null){let d=e.changedTouches[0].clientX-start;if(Math.abs(d)>45)go(index+(d<0?1:-1));start=null}},{passive:true});document.addEventListener('visibilitychange',schedule);schedule()})();