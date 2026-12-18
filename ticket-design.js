/* BINGSU LOVER / FESTIVAL TICKETS V12.2 — engraved collector’s issue
 * Load AFTER customer.js or the Admin's existing scripts.
 * Presentation only: no RPC, payment, menu, notifications or ledger changes.
 */
(() => {
  'use strict';
  const root=document.documentElement;
  const profiles={
    newyear:{paper:'#fffaf0',ink:'#22243b',dark:'#10162f',light:'#fff0c6',edge:'#b89854',band:'#f4e9cf',motif:'deco',mark:'✦'},
    lunar:{paper:'#fff8e9',ink:'#54241e',dark:'#821d29',light:'#fff1bb',edge:'#bc9141',band:'#f8e7bd',motif:'lattice',mark:'福'},
    songkran:{paper:'#f8fdfb',ink:'#183e43',dark:'#086775',light:'#ffefd2',edge:'#5a9d9b',band:'#e5f5ef',motif:'waves',mark:'✿'},
    christmas:{paper:'#fcfaf2',ink:'#244139',dark:'#153d30',light:'#fff1c8',edge:'#a68045',band:'#e7efe0',motif:'snow',mark:'❄'},
    halloween:{paper:'#fff8ed',ink:'#402746',dark:'#30203e',light:'#ffe2b4',edge:'#ac7542',band:'#fcead5',motif:'web',mark:'✦'},
    royal:{paper:'#fffaf9',ink:'#44344f',dark:'#51386b',light:'#fff1d3',edge:'#b69a61',band:'#f1e5f4',motif:'rings',mark:'✧'},
    everyday:{paper:'#fffafb',ink:'#583443',dark:'#9a4263',light:'#fff8ed',edge:'#c28e99',band:'#fcecee',motif:'dots',mark:'♡'}
  };
  const read=(k)=>getComputedStyle(root).getPropertyValue(k).trim();
  const textValue=v=>String(v??'');
  function existingTheme(){
    try{return typeof receiptTheme==='function'?receiptTheme():{};}catch(_){return {};}
  }
  function styleFor(t={},label='',explicit=''){
    explicit=explicit.trim().toLowerCase().replace(/^["']|["']$/g,'');
    if(Object.prototype.hasOwnProperty.call(profiles,explicit))return explicit;
    const words=[t.greeting,t.motif,t.mark,label].join(' ').toLowerCase();

    if(/christmas|xmas|snow|merry|❄|คริสต์มาส/.test(words))return 'christmas';
    if(/halloween|haunted|spooky|pumpkin|🎃|ฮาโลวีน/.test(words))return 'halloween';
    if(/chinese|lunar|dragon|imperial|lantern|ซินเจีย|ตรุษจีน|福|新年快乐|恭喜发财|龙|龍/.test(words))return 'lunar';
    if(/songkran|pi mai|pii mai|pi may|ປີໃໝ່|สงกรานต์|water festival|lao new year/.test(words))return 'songkran';
    if(/new year|fireworks|countdown|happy 20\d\d|ปีใหม่/.test(words))return 'newyear';
    if(/royal|enchanted|magic|วงแหวน|patisserie/.test(words))return 'royal';
    const accent=textValue(t.accent).toLowerCase();
    if(['#59438a','#55418c','#a62d49'].includes(accent))return 'newyear';
    if(accent==='#b91c24')return 'lunar';
    if(accent==='#087b88')return 'songkran';
    return 'everyday';
  }
  function current(){
    const t=existingTheme();
    let caption='';
    const hero=document.querySelector('.hero-copy');
    if(hero){try{caption=getComputedStyle(hero,'::before').content||'';}catch(_){}}
    const style=styleFor(t,caption,read('--ticket-style'));
    const p={...profiles[style]};
    const clean=v=>textValue(v).trim().replace(/^["']|["']$/g,'').replace(/^(none|normal)$/,'');
    // A theme may set its own six solid colours; absent values keep V12 defaults.
    for(const k of ['paper','ink','dark','light','edge','band']){
      const value=clean(read('--ticket-slip-'+k));
      if(/^#[0-9a-f]{6}$/i.test(value))p[k]=value;
    }
    const lot=clean(read('--ticket-lot'));
    const festival=clean(read('--receipt-greeting'))||clean(caption);
    return {...p,style,lot,engraved:clean(read('--ticket-engraving'))==='1',greeting:festival||clean(t.greeting)||'Thank you, Sweetie!'};
  }
  const refresh=()=>{const p=current();root.dataset.ticketStyle=p.style;if(p.lot)root.dataset.ticketLot=p.lot;else delete root.dataset.ticketLot;};
  refresh();
  // Stylesheet switches work on reload and when the href is changed live.
  for(const link of document.querySelectorAll('link[rel="stylesheet"]'))link.addEventListener('load',refresh);
  if(typeof MutationObserver==='function'){
    const watch=new MutationObserver(changes=>{
      if(changes.some(c=>c.type==='childList'||c.target.tagName==='LINK'||c.target.tagName==='STYLE'))refresh();
    });
    watch.observe(document.head,{subtree:true,childList:true,attributes:true,attributeFilter:['href','media','disabled']});
  }

  const family="'Noto Sans Lao','Noto Sans Thai',Manrope,Arial,sans-serif";
  const font=(size,bold=false)=>`${bold?'700':'400'} ${size}px ${family}`;
  const moneyText=n=>Number(n).toLocaleString('en-US')+' ₭';
  function wrap(ctx,value,max,size,bold=false){
    ctx.font=font(size,bold);const out=[];
    for(const paragraph of textValue(value).split(/\r?\n/)){
      const chars=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(paragraph)].map(x=>x.segment):Array.from(paragraph);
      let line='';
      for(const c of chars){if(line&&ctx.measureText(line+c).width>max){out.push(line);line='';}line+=c;}
      if(line||!chars.length)out.push(line);
    }
    return out;
  }
  function roundPath(ctx,x,y,w,h,r){
    r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  }
  function line(ctx,x1,y1,x2,y2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  function circle(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);}
  function pattern(ctx,p,x,y,w,h,opacity=.24){
    if(h<=0)return;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    ctx.strokeStyle=p.edge;ctx.fillStyle=p.edge;ctx.globalAlpha=opacity;ctx.lineWidth=1.3;
    if(p.lot==='champagne-2027'){
      for(let b=y+7;b<y+h+14;b+=20)for(let a=x+10;a<x+w;a+=21){
        ctx.beginPath();ctx.moveTo(a,b-5);ctx.lineTo(a+8,b);ctx.lineTo(a,b+5);ctx.lineTo(a-8,b);ctx.closePath();ctx.stroke();
        circle(ctx,a,b,1);ctx.fill();
      }
    }else if(p.motif==='deco'){
      // Interlocking art-deco fans, not a generic repeating mesh.
      for(let b=y+28;b<y+h+46;b+=44)for(let a=x-18;a<x+w+30;a+=54){
        for(let k=0;k<=6;k++){const angle=Math.PI+k*Math.PI/6;line(ctx,a,b,a+Math.cos(angle)*25,b+Math.sin(angle)*25);}
        ctx.beginPath();ctx.arc(a,b,25,Math.PI,2*Math.PI);ctx.stroke();
        ctx.beginPath();ctx.arc(a,b,17,Math.PI,2*Math.PI);ctx.stroke();
      }
    }else if(p.motif==='lattice'){
      // Geometric fretwork, inspired by Chinese decorative wood lattice.
      for(let b=y;b<y+h+32;b+=32)for(let a=x;a<x+w+32;a+=32){
        ctx.strokeRect(a+2,b+2,28,28);ctx.strokeRect(a+8,b+8,16,16);
        line(ctx,a,b+16,a+8,b+16);line(ctx,a+24,b+16,a+32,b+16);
        line(ctx,a+16,b,a+16,b+8);line(ctx,a+16,b+24,a+16,b+32);
      }
    }else if(p.motif==='web'){
      for(let a=x;a<x+w+90;a+=95){for(let k=0;k<9;k++){const an=k*Math.PI/8;line(ctx,a,y,a+Math.cos(an)*64,y+Math.sin(an)*64);}for(const r of [15,30,45,60]){ctx.beginPath();ctx.arc(a,y,r,0,Math.PI);ctx.stroke();}}
    }else if(p.motif==='waves'){
      for(let b=y;b<y+h+18;b+=18)for(let a=x-20;a<x+w;a+=39){ctx.beginPath();ctx.arc(a+19.5,b,19.5,0,Math.PI);ctx.stroke();}
    }else if(p.motif==='rings'){
      for(let b=y;b<y+h+25;b+=48)for(let a=x;a<x+w+25;a+=48){circle(ctx,a,b,18);ctx.stroke();circle(ctx,a,b,14);ctx.stroke();}
    }else if(p.motif==='snow'){
      for(let b=y+11;b<y+h;b+=33)for(let a=x+12;a<x+w;a+=33){for(let k=0;k<3;k++){const a0=k*Math.PI/3;line(ctx,a+Math.cos(a0)*6,b+Math.sin(a0)*6,a-Math.cos(a0)*6,b-Math.sin(a0)*6);}}
    }else {
      for(let b=y+7;b<y+h;b+=17)for(let a=x+7;a<x+w;a+=17){circle(ctx,a,b,1.6);ctx.fill();}
    }
    ctx.restore();
  }
  // Every tear line uses the same real semicircular cut, like a railway ticket.
  const notchRadius=13;
  function notch(ctx,p,x,y,side){
    circle(ctx,x,y,notchRadius);ctx.fill();
  }
  function notchRim(ctx,p,x,y,side){
    ctx.save();ctx.globalCompositeOperation='source-atop';ctx.strokeStyle=p.edge;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(x,y,notchRadius,side===1?-Math.PI/2:Math.PI/2,side===1?Math.PI/2:3*Math.PI/2);ctx.stroke();ctx.restore();
  }
  async function optionalLogo(){
    if(typeof loadReceiptLogo!=='function')return null;
    try{return await loadReceiptLogo();}catch(_){return null;}
  }
  async function optionalArt(){
    if(typeof loadThemeArt!=='function')return null;
    try{return await loadThemeArt(existingTheme());}catch(_){return null;}
  }

  // Optional theme-provided PNG art: only embedded PNG data is accepted.
  // Leaving these variables out keeps all earlier themes compatible.
  function paperUrl(k){
    const m=read(k).match(/^url\(\s*["']?(data:image\/png;base64,[a-zA-Z0-9+/=]+)["']?\s*\)$/);
    return m?m[1]:'';
  }
  function paperImage(k){
    const url=paperUrl(k);
    if(!url||typeof Image!=='function')return Promise.resolve(null);
    return new Promise(resolve=>{
      const img=new Image();
      const timer=setTimeout(()=>resolve(null),1500);
      const done=value=>{clearTimeout(timer);resolve(value);};
      img.onload=()=>done(img);img.onerror=()=>done(null);
      try{img.src=url;}catch(_){done(null);}
    });
  }
  async function loadEngraving(p){
    if(!p.engraved)return null;
    const [paper,seal]=await Promise.all([paperImage('--ticket-paper-art'),paperImage('--ticket-seal-art')]);
    return {paper,seal};
  }
  function paperEngraving(ctx,p,art,x,y,w,h,kind){
    if(!p.engraved||h<=0)return;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    if(art?.paper){
      ctx.globalAlpha=.95;
      for(let yy=y;yy<y+h;yy+=160)for(let xx=x;xx<x+w;xx+=320)ctx.drawImage(art.paper,xx,yy,320,160);
    }else{
      // Fine fallback if embedded images cannot load on an older device.
      ctx.strokeStyle=p.edge;ctx.globalAlpha=.13;ctx.lineWidth=.6;
      for(let b=y-20;b<y+h+20;b+=7){ctx.beginPath();for(let a=x;a<x+w+2;a+=2){const yy=b+8*Math.sin(a/55+b/18);a===x?ctx.moveTo(a,yy):ctx.lineTo(a,yy);}ctx.stroke();}
    }
    if(art?.seal){
      const size=kind==='stub'?240:270;
      const centers=kind==='stub'?[[x+44,y+h/2],[x+w-44,y+h/2]]:kind==='meta'?[[x+w-80,y+h/2]]:[];
      if(kind==='rows')for(let yy=y+85,i=0;yy<y+h+110;yy+=260,i++)centers.push([i%2?x+55:x+w-75,yy]);
      ctx.globalAlpha=kind==='stub'?.65:.78;
      for(const [cx,cy] of centers)ctx.drawImage(art.seal,cx-size/2,cy-size/2,size,size);
    }
    ctx.globalAlpha=.48;ctx.strokeStyle=p.edge;ctx.lineWidth=.7;
    for(const offset of [8,12]){line(ctx,x+offset,y,x+offset,y+h);line(ctx,x+w-offset,y,x+w-offset,y+h);}
    ctx.restore();
  }

  function drawLogo(ctx,img,cx,cy,size,p){
    ctx.save();ctx.strokeStyle=p.edge;ctx.lineWidth=1;
    circle(ctx,cx,cy,size/2+5);ctx.stroke();
    ctx.fillStyle='#fffdf7';circle(ctx,cx,cy,size/2);ctx.fill();
    // Clip logo corners to the actual circular medallion, never a white square.
    ctx.save();circle(ctx,cx,cy,size/2-2);ctx.clip();
    if(img?.naturalWidth&&img?.naturalHeight){
      const ratio=Math.min((size-10)/img.naturalWidth,(size-10)/img.naturalHeight);
      const w=img.naturalWidth*ratio,h=img.naturalHeight*ratio;
      ctx.drawImage(img,cx-w/2,cy-h/2,w,h);
    }else{ctx.fillStyle=p.dark;ctx.font='bold 26px Georgia, serif';ctx.textAlign='center';ctx.fillText('BL',cx,cy+9);}
    ctx.restore();ctx.strokeStyle=p.edge;ctx.lineWidth=1.7;circle(ctx,cx,cy,size/2);ctx.stroke();ctx.restore();
  }

  // Restrained festival ornaments with generous negative space in the center.
  // All colours are solid: no gradient or rectangular backdrop behind words.
  function headerOrnaments(ctx,p,W,H,art,sideArt){
    ctx.save();
    if(art?.naturalWidth&&art?.naturalHeight){
      const k=Math.max(W/art.naturalWidth,H/art.naturalHeight),aw=art.naturalWidth*k,ah=art.naturalHeight*k;
      ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();ctx.globalAlpha=p.lot==='champagne-2027'?.48:.12;
      ctx.drawImage(art,(W-aw)/2,(H-ah)/2,aw,ah);ctx.restore();
    }
    ctx.strokeStyle=p.edge;ctx.fillStyle=p.edge;ctx.lineWidth=1.1;
    const sides=[{x:72,y:63,r:38},{x:W-72,y:63,r:38},{x:48,y:H-47,r:22},{x:W-48,y:H-47,r:22}];
    for(const a of sides){
      if(p.lot==='champagne-2027'){
        ctx.globalAlpha=.77;
        for(let k=0;k<18;k++){
          const q=k*Math.PI/9,rr=a.r*(k%2===0?1:.76);
          line(ctx,a.x+Math.cos(q)*rr*.24,a.y+Math.sin(q)*rr*.24,a.x+Math.cos(q)*rr,a.y+Math.sin(q)*rr);
          circle(ctx,a.x+Math.cos(q)*(rr+3),a.y+Math.sin(q)*(rr+3),k%3===0?1.5:.8);ctx.fill();
        }
        circle(ctx,a.x,a.y,2);ctx.fill();
      }else if(p.style==='newyear'){
        // Fine fireworks: small gold sparks, never behind the headline.
        ctx.globalAlpha=.69;
        for(let k=0;k<12;k++){
          const q=k*Math.PI/6;
          line(ctx,a.x+Math.cos(q)*a.r*.34,a.y+Math.sin(q)*a.r*.34,a.x+Math.cos(q)*a.r,a.y+Math.sin(q)*a.r);
          circle(ctx,a.x+Math.cos(q)*a.r*1.14,a.y+Math.sin(q)*a.r*1.14,1.1);ctx.fill();
        }
      }else if(p.style==='lunar'){
        ctx.globalAlpha=.52;roundPath(ctx,a.x-a.r,a.y-a.r,a.r*2,a.r*2,8);ctx.stroke();
        const q=a.r*.61;ctx.beginPath();ctx.moveTo(a.x,a.y-q);ctx.lineTo(a.x+q,a.y);ctx.lineTo(a.x,a.y+q);ctx.lineTo(a.x-q,a.y);ctx.closePath();ctx.stroke();
        circle(ctx,a.x,a.y,a.r*.22);ctx.stroke();
      }else if(p.style==='songkran'){
        ctx.globalAlpha=.58;
        for(let b=0;b<3;b++){ctx.beginPath();ctx.moveTo(a.x-a.r,a.y+b*8-9);ctx.bezierCurveTo(a.x-a.r/2,a.y+b*8-20,a.x+a.r/2,a.y+b*8+2,a.x+a.r,a.y+b*8-9);ctx.stroke();}
        circle(ctx,a.x,a.y-21,3);ctx.stroke();
      }else if(p.style==='christmas'){
        ctx.globalAlpha=.67;
        for(let k=0;k<6;k++){const q=k*Math.PI/3;line(ctx,a.x,a.y,a.x+Math.cos(q)*a.r*.75,a.y+Math.sin(q)*a.r*.75);}
        circle(ctx,a.x,a.y,3);ctx.fill();
      }else if(p.style==='halloween'){
        ctx.globalAlpha=.53;
        for(let k=0;k<8;k++){const q=k*Math.PI/4;line(ctx,a.x,a.y,a.x+Math.cos(q)*a.r,a.y+Math.sin(q)*a.r);}
        for(const r of [a.r*.35,a.r*.65,a.r]){circle(ctx,a.x,a.y,r);ctx.stroke();}
      }else if(p.style==='royal'){
        ctx.globalAlpha=.58;for(const q of [.55,.78,1]){circle(ctx,a.x,a.y,a.r*q);ctx.stroke();}
        for(let k=0;k<4;k++){const q=k*Math.PI/2;circle(ctx,a.x+Math.cos(q)*a.r,a.y+Math.sin(q)*a.r,2);ctx.fill();}
      }else{
        ctx.globalAlpha=.52;
        ctx.beginPath();ctx.moveTo(a.x,a.y+a.r*.43);ctx.bezierCurveTo(a.x-a.r*1.11,a.y-a.r*.34,a.x-a.r*.42,a.y-a.r*.88,a.x,a.y-a.r*.34);ctx.bezierCurveTo(a.x+a.r*.42,a.y-a.r*.88,a.x+a.r*1.11,a.y-a.r*.34,a.x,a.y+a.r*.43);ctx.stroke();
      }
    }
    if(sideArt?.naturalWidth&&sideArt?.naturalHeight){
      ctx.save();ctx.globalAlpha=.30;const sh=Math.min(H*.44,88),sw=Math.min(96,sh*sideArt.naturalWidth/sideArt.naturalHeight),h=sw*sideArt.naturalHeight/sideArt.naturalWidth;
      for(const cx of [51,W-51])ctx.drawImage(sideArt,cx-sw/2,17,sw,h);ctx.restore();
    }
    ctx.globalAlpha=.86;ctx.strokeStyle=p.edge;ctx.lineWidth=1.3;roundPath(ctx,9,9,W-18,H-18,19);ctx.stroke();
    ctx.globalAlpha=.29;ctx.lineWidth=.65;roundPath(ctx,13,13,W-26,H-26,16);ctx.stroke();ctx.restore();
  }

  // Uses solid fills, opaque high-contrast text and transparent cutouts.
  // The exported PNG has the actual ticket shape; no CSS-only illusion.
  async function makeTicket(data){
    if(document.fonts?.ready)await document.fonts.ready;
    const p=current(), [logo,artBundle,engraving]=await Promise.all([optionalLogo(),optionalArt(),loadEngraving(p)]);
    const art=artBundle?.art,sideArt=artBundle?.sideArt;
    const canvas=document.createElement('canvas'),measure=canvas.getContext('2d');
    const W=600, pad=37, inner=W-2*pad;
    const g=wrap(measure,p.greeting,W-200,15,true);
    const title=wrap(measure,data.title,W-184,19,true);
    const headerH=167+g.length*22+title.length*26+4;
    const meta=(data.meta||[]).map(v=>wrap(measure,v,inner,16,false));
    const metaH=meta.reduce((n,l)=>n+l.length*25+4,0);
    const rows=(data.rows||[]).map(r=>{
      const label=textValue(r.label),value=textValue(r.value);
      const valueLines=wrap(measure,value,205,19,true);
      const stacked=Boolean(r.stacked)||valueLines.length>1;
      const names=wrap(measure,label,stacked?inner:inner-215,18,true);
      const values=stacked?wrap(measure,value,inner,19,true):valueLines;
      const details=r.detail?wrap(measure,r.detail,inner-8,15,false):[];
      const height=(stacked?names.length*27+values.length*28:Math.max(names.length*27,values.length*28))+details.length*23+20;
      return {names,values,details,stacked,height};
    });
    const rowsH=rows.reduce((n,r)=>n+r.height,0);
    const total=data.total==null?[]:wrap(measure,data.total,inner,30,true);
    const notes=(data.note?wrap(measure,data.note,inner,15):[]);
    const metaEnd=headerH+28+metaH+16;
    const linesEnd=metaEnd+22+rowsH+12;
    const footerH=(total.length?37+total.length*36+10:12)+notes.length*22+50;
    const H=linesEnd+footerH;
    if(H>24000)throw Error('Ticket is too long');
    const scale=Math.min(2,Math.floor(16000/H*100)/100||1);
    canvas.width=Math.ceil(W*scale);canvas.height=Math.ceil(H*scale);
    const ctx=canvas.getContext('2d');ctx.scale(scale,scale);
    const write=(v,x,y,size=18,bold=false,color=p.ink,align='left')=>{ctx.font=font(size,bold);ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(v,x,y);};
    const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
    const seam=y=>{ctx.save();ctx.strokeStyle=p.edge;ctx.lineWidth=1.25;ctx.setLineDash(p.motif==='deco'?[9,4,2,4]:[5,6]);line(ctx,16,y,W-16,y);ctx.restore();};

    // The whole continuous ticket, with a themed header and a tear-off total.
    ctx.save();roundPath(ctx,1,1,W-2,H-2,23);ctx.clip();
    fill(0,0,W,H,p.paper);
    fill(0,0,W,headerH,p.dark);
    headerOrnaments(ctx,p,W,headerH,art,sideArt);
    drawLogo(ctx,logo,W/2,51,64,p);
    // A quieter editorial wordmark, followed by a framed festive greeting.
    ctx.save();ctx.textAlign='center';ctx.fillStyle=p.light;ctx.font='bold 31px Georgia, "Times New Roman", serif';ctx.fillText('Bingsu Lover',W/2,111);ctx.restore();
    const badgeY=125,badgeH=13+g.length*22;
    const badgeW=Math.min(W-176,Math.max(190,...g.map(a=>{measure.font=font(15,true);return measure.measureText(a).width+35;})));
    ctx.fillStyle=p.lot==='champagne-2027'?'#f2d8a5':p.dark;roundPath(ctx,(W-badgeW)/2,badgeY,badgeW,badgeH,Math.min(15,badgeH/2));ctx.fill();
    ctx.strokeStyle=p.edge;ctx.lineWidth=1.15;ctx.stroke();
    let y=badgeY+22;
    for(const a of g){write(a,W/2,y,15,true,p.lot==='champagne-2027'?p.dark:p.light,'center');y+=22;}
    y=badgeY+badgeH+30;
    for(const a of title){write(a,W/2,y,19,true,p.light,'center');y+=26;}
    paperEngraving(ctx,p,engraving,0,headerH,W,metaEnd-headerH,'meta');
    paperEngraving(ctx,p,engraving,0,metaEnd,W,linesEnd-metaEnd,'rows');
    seam(headerH);
    y=headerH+23;
    for(const ml of meta){for(const a of ml){write(a,pad,y,16,false);y+=25;}y+=4;}
    seam(metaEnd);
    y=metaEnd+22;
    for(const r of rows){
      const top=y+18;
      for(let n=0;n<r.names.length;n++)write(r.names[n],pad,top+n*27,18,true);
      if(r.stacked){
        const vy=top+r.names.length*27;
        for(let n=0;n<r.values.length;n++)write(r.values[n],W-pad,vy+n*28,19,true,p.ink,'right');
      }else write(r.values[0]||'',W-pad,top,19,true,p.ink,'right');
      let dy=top+(r.stacked?r.names.length*27+r.values.length*28:Math.max(r.names.length*27,r.values.length*28));
      for(const a of r.details){write(a,pad+5,dy,15,false);dy+=23;}
      y+=r.height;
      ctx.strokeStyle=p.band;line(ctx,pad,y-3,W-pad,y-3);
    }
    fill(0,linesEnd,W,H-linesEnd,p.band);
    paperEngraving(ctx,p,engraving,0,linesEnd,W,H-linesEnd,'stub');
    pattern(ctx,p,0,H-15,W,15,.32);
    seam(linesEnd);
    y=linesEnd+27;
    if(total.length){
      write(data.totalLabel||'TOTAL',W/2,y,16,true,p.ink,'center');y+=37;
      for(const a of total){write(a,W/2,y,30,true,p.ink,'center');y+=36;}
    }
    if(notes.length){y+=4;for(const a of notes){write(a,pad,y,15,false);y+=22;}}
    write(data.footer||'BINGSU LOVER',W/2,H-22,14,true,p.ink,'center');
    ctx.restore();
    ctx.strokeStyle=p.edge;ctx.lineWidth=2;roundPath(ctx,1,1,W-2,H-2,23);ctx.stroke();
    // Ticket cutouts: transparent pixels at each real tear line.
    ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';
    for(const yy of [headerH,metaEnd,linesEnd]){notch(ctx,p,1,yy,1);notch(ctx,p,W-1,yy,-1);}
    ctx.restore();
    for(const yy of [headerH,metaEnd,linesEnd]){notchRim(ctx,p,1,yy,1);notchRim(ctx,p,W-1,yy,-1);}
    return {url:canvas.toDataURL('image/png'),p};
  }

  function showCustomerDialog(ticket,result){
    lastSlip={url:ticket.url,name:'Bingsu-Lover-'+result.id+'.png'};
    let d=document.getElementById('sweet-receipt');
    if(!d){
      d=document.createElement('dialog');d.id='sweet-receipt';
      d.style.cssText='position:fixed;inset:0;margin:auto;width:min(94vw,430px);max-height:90dvh;overflow:auto;padding:14px;text-align:center;box-shadow:0 20px 80px #0005;z-index:9999';
      d.innerHTML='<style>#sweet-receipt::backdrop{background:#221b2b99;backdrop-filter:blur(4px)}</style><div aria-hidden="true"></div><h2 style="font-size:20px;font-weight:800;margin:5px 0">ສັ່ງອາຫານສຳເລັດ!</h2><p style="font-size:12px;margin:4px 0 10px"></p><img alt="Order ticket" style="display:block;width:100%;height:auto"><a style="display:block;color:white;padding:13px;margin-top:10px;font-weight:bold;text-decoration:none">↓ ບັນທຶກໃບບິນ / Save PNG</a><button type="button" style="margin-top:8px;width:100%">ປິດ / Close</button>';
      document.body.append(d);
    }
    d.classList.add('ticket-slip-dialog');
    d.style.background=ticket.p.paper;d.style.color=ticket.p.ink;d.style.border='1px solid '+ticket.p.edge;
    const mark=d.querySelector('div'),desc=d.querySelector('p'),a=d.querySelector('a'),img=d.querySelector('img'),btn=d.querySelector('button');
    mark.textContent=ticket.p.mark;desc.textContent=ticket.p.greeting;
    img.src=ticket.url;a.href=ticket.url;a.download=lastSlip.name;a.style.background=ticket.p.dark;a.style.color=ticket.p.light;
    btn.style.color=ticket.p.ink;btn.onclick=()=>d.close();
    if(!d.open)d.showModal();
    ensureReceiptButton();updateCartUI();
  }
  // Customer integration: leave original receipt available as a fallback.
  if(typeof showReceipt==='function'&&typeof getGroupedOrders==='function'&&typeof ensureReceiptButton==='function'&&typeof updateCartUI==='function'){
    const old=showReceipt;
    showReceipt=async function(order,result,customer){
      try{
        const grouped=getGroupedOrders(order);
        const data={title:'ໃບບິນ / ORDER SLIP',meta:['ໂຕະ / TABLE '+tableNumber,'ຊື່ລູກຄ້າ: '+customer,'ORDER: '+result.id,new Date().toLocaleString('en-GB',{timeZone:'Asia/Vientiane'})],
          rows:grouped.map(i=>({label:i.name+' ×'+i.qty,value:moneyText(i.price*i.qty),detail:(i.toppings||[]).map(t=>t.name).join(' · ')})),totalLabel:'ລວມທັງໝົດ / TOTAL',total:moneyText(result.total),footer:'ຂອບໃຈທີ່ໃຊ້ບໍລິການ'};
        const ticket=await makeTicket(data);showCustomerDialog(ticket,result);
      }catch(e){console.warn('Ticket layout could not be generated; using existing receipt.',e);return old.apply(this,arguments);}
    };
  }

  // Optional Admin integration: presentation of the existing totals only.
  // The original daily-slip calculation and authentication remain untouched.
  function printWindow(data){
    const w=window.open('','_blank');
    if(!w){alert('กรุณาอนุญาต Popup');return;}
    const d=w.document,p=current();
    d.title='Bingsu Lover — Ticket';
    d.body.replaceChildren();
    const css=d.createElement('style');
    css.textContent=`@page{margin:9mm}*{box-sizing:border-box}body{margin:0;padding:10px;background:#fff;color:${p.ink};font:14px 'Noto Sans Thai','Noto Sans Lao',Arial,sans-serif;line-height:1.55;print-color-adjust:exact;-webkit-print-color-adjust:exact}.ticket{max-width:480px;margin:auto;border:1px solid ${p.edge};border-radius:19px;overflow:visible}.head{text-align:center;background:${p.dark};color:${p.light};padding:17px 12px;border:3px double ${p.edge};border-radius:18px 18px 0 0;break-inside:avoid;page-break-inside:avoid}.head h1{font:700 25px/1.2 Georgia,serif;margin:7px 0}.head h2{font-size:18px;margin:7px 0}.head p{display:table;margin:6px auto;padding:4px 11px;border:1px solid ${p.edge};border-radius:12px;font-size:13px}.head img{display:block;width:72px;height:72px;object-fit:contain;clip-path:circle(50%);border:1px solid ${p.edge};background:white;border-radius:50%;padding:4px;margin:0 auto 8px}.meta{padding:12px 17px;border-bottom:1px dashed ${p.edge};overflow-wrap:anywhere;break-inside:avoid}.meta p,.entry p{margin:3px 0}.entries{padding:0 17px}.entry{border-bottom:1px solid ${p.band};padding:9px 0;break-inside:avoid;page-break-inside:avoid;overflow-wrap:anywhere}.entry b{display:block}.entry .value{text-align:right;font-weight:bold;font-size:15px}.entry small{display:block;color:${p.ink};font-size:12px}.stub{position:relative;border-top:1px dashed ${p.edge};background:${p.band};text-align:center;padding:12px 16px;border-radius:0 0 18px 18px;break-inside:avoid;page-break-inside:avoid}.stub:before,.stub:after{content:'';position:absolute;top:-10px;width:10px;height:20px;background:white;border:1px solid ${p.edge}}.stub:before{left:-1px;border-left:0;border-radius:0 10px 10px 0}.stub:after{right:-1px;border-right:0;border-radius:10px 0 0 10px}.stub strong{font-size:24px;display:block;overflow-wrap:anywhere}.note{text-align:left;font-size:12px;overflow-wrap:anywhere}.foot{font-size:11px;margin-top:10px;font-weight:bold}@media print{body{padding:0}.ticket{max-width:none}.entry{break-inside:avoid}}`;
    if(p.engraved){
      const paper=paperUrl('--ticket-paper-art'),seal=paperUrl('--ticket-seal-art');
      const paperBG=paper?'url("'+paper+'") 0 0/320px 160px repeat':'none';
      const rosette=seal?'url("'+seal+'") right center/235px 235px no-repeat,':'';
      css.textContent+=`.meta,.entries{background:${rosette}${paperBG};background-color:${p.paper};border-left:3px double ${p.edge};border-right:3px double ${p.edge}}.stub{background:${rosette}${paperBG};background-color:${p.band}}.entry{border-bottom:1px solid ${p.edge}}.meta{border-bottom:1px dashed ${p.edge}}.head{border-radius:18px 18px 0 0}`;
    }
    d.head.append(css);
    const el=(tag,txt,cl)=>{const n=d.createElement(tag);if(txt!=null)n.textContent=txt;if(cl)n.className=cl;return n;};
    const ticket=el('article',null,'ticket'),head=el('header',null,'head');
    const mark=el('div',p.mark);head.append(mark,el('h1','Bingsu Lover'),el('p',p.greeting),el('h2',data.title));ticket.append(head);
    const meta=el('div',null,'meta');for(const a of data.meta||[])meta.append(el('p',a));ticket.append(meta);
    const list=el('div',null,'entries');
    for(const row of data.rows||[]){const entry=el('section',null,'entry');entry.append(el('b',row.label),el('p',row.value,'value'));if(row.detail)entry.append(el('small',row.detail));list.append(entry);}
    const stub=el('footer',null,'stub');
    if(data.total!=null)stub.append(el('span',data.totalLabel||'TOTAL'),el('strong',data.total));
    if(data.note)stub.append(el('p',data.note,'note'));
    stub.append(el('div',data.footer||'BINGSU LOVER','foot'));
    ticket.append(list,stub);d.body.append(ticket);
    optionalLogo().then(async logo=>{
      if(w.closed)return;
      if(logo){const image=d.createElement('img');image.alt='Bingsu Lover';image.src=logo.src;mark.replaceWith(image);if(image.decode)await image.decode().catch(()=>{});}
      if(!w.closed){w.focus();w.print();}
    });
  }
  if(typeof printShift==='function'){
    const old=printShift;
    printShift=function(i){
      let r;try{r=shiftView?.history[i];if(!r)return;const data={title:'สรุปยอดรอบขาย',meta:[shiftTime(r.closedAt),'รอบ '+r.id],rows:[{label:'จำนวนออเดอร์',value:String(r.count)}],totalLabel:'ยอดปิดรอบ',total:money(r.total),note:r.note||''};return printWindow(data,old,arguments);}catch(_){return old.apply(this,arguments);}
    };
  }
  if(typeof printBill==='function'){
    const old=printBill;
    printBill=function(i){
      let g;try{g=billGroups[i];if(!g)return;const [table,orders]=g;const rows=orders.flatMap(r=>items(r).map(x=>({label:x.name,value:money(x.price),detail:(x.toppings||[]).map(t=>t.name).join(' · ')})));return printWindow({title:'บิลรวมโต๊ะ (ยังไม่ชำระ)',meta:['โต๊ะ '+table],rows,totalLabel:'ยอดรวม',total:money(sum(orders))},old,arguments);}catch(_){return old.apply(this,arguments);}
    };
  }
  function dailyData(rows,key,note){
    return {title:'สลิปสรุปยอดรายวัน',meta:['วันที่ '+key],rows:rows.map(r=>({label:r[0],value:r[1],stacked:true})),note,footer:'BINGSU LOVER / SALES REPORT'};
  }
  if(typeof saveDailyPNG==='function'){
    const old=saveDailyPNG;
    saveDailyPNG=async function(rows,key,note){
      try{const t=await makeTicket(dailyData(rows,key,note));const a=document.createElement('a');a.download='bingsu-daily-'+key+'.png';a.href=t.url;a.click();}
      catch(e){console.warn('Ticket PNG fallback',e);return old.apply(this,arguments);}
    };
  }
  if(typeof dailySlip==='function'){
    const old=dailySlip;
    dailySlip=async function(){
      const ret=await old.apply(this,arguments);
      const preview=document.getElementById('dailyPreview'),btn=document.getElementById('printDaily');
      if(!preview||!btn)return ret;
      const rows=[...preview.querySelectorAll('.item')].map(el=>[el.querySelector('small')?.textContent||'',el.querySelector('b')?.textContent||'']);
      if(!rows.length)return ret;
      const p=current(),note=preview.querySelector('.muted')?.textContent||'',key=rows.find(r=>r[0]==='วันที่')?.[1]||'';
      preview.style.border='1px solid '+p.edge;preview.style.borderRadius='18px';preview.style.background=p.paper;preview.style.color=p.ink;
      if(p.engraved){const paper=paperUrl('--ticket-paper-art');if(paper){preview.style.backgroundImage='url("'+paper+'")';preview.style.backgroundSize='320px 160px';}}
      const head=preview.firstElementChild;
      if(head){head.style.borderRadius='14px';head.style.background=p.dark;head.style.color=p.light;head.style.borderBottom='2px dashed '+p.edge;}
      preview.querySelectorAll('.item').forEach(el=>{el.style.borderBottom='1px dashed '+p.edge;});
      btn.onclick=()=>printWindow(dailyData(rows,key,note));
      return ret;
    };
  }

  // Read-only testing / custom theme extension hook.
  window.BingsuTicketDesign=Object.freeze({refresh,styleFor,makeTicket});
})();
