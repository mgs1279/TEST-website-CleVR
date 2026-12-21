// Onderzoeksbibliotheek: zoeken, filteren, tijdlijn en detailweergave. Gegevens staan in publicaties-data.js.
{
const D=window.CLEVR_LIB;
const P=D.pubs,$=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uniq=a=>[...new Set(a)];
const cnt=(arr,f)=>{const m={};arr.forEach(p=>f(p).forEach(v=>m[v]=(m[v]||0)+1));return m};
const yrs=P.map(p=>p.y),Y0=Math.min(...yrs),Y1=Math.max(...yrs);
const nNum=p=>parseInt(p.n)||0;
const lands=uniq(P.flatMap(p=>p.land));
$('figs').innerHTML=[[P.length,'publicaties'],[D.phd.filter(r=>r.done).length,'gepromoveerden'],[D.prods.length,'CleVR-producten'],[lands.length,'landen'],[Y0+'–'+Y1,'periode']].map(([b,s])=>`<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
const opts=(el,all,m,sortByCount)=>{let ks=Object.keys(m);ks.sort(sortByCount?(a,b)=>m[b]-m[a]||a.localeCompare(b):(a,b)=>a.localeCompare(b));$(el).innerHTML=`<option value="">${all}</option>`+ks.map(k=>`<option value="${esc(k)}">${esc(k)} (${m[k]})</option>`).join('')};
opts('fa','Alle toepassingen',cnt(P,p=>[p.ap]),1);
opts('fp','Alle producten',cnt(P,p=>p.ps),1);
opts('ft','Alle thema\'s',cnt(P,p=>p.ts),1);
opts('fl','Alle landen',cnt(P,p=>p.land),1);
opts('fdg','Alle opzetten',cnt(P,p=>[p.dg]),1);
const yo=[];for(let y=Y0;y<=Y1;y++)yo.push(y);
$('fy1').innerHTML=yo.map(y=>`<option${y===Y0?' selected':''}>${y}</option>`).join('');
$('fy2').innerHTML=yo.map(y=>`<option${y===Y1?' selected':''}>${y}</option>`).join('');
const S={q:'',fa:'',fp:'',ft:'',fl:'',fdg:'',y1:Y0,y2:Y1,zb:true,zw:true,so:'new'};
try{const s=JSON.parse(localStorage.getItem('clevr-lib')||'{}');if(s&&typeof s==='object')for(const k in S)if(k in s)S[k]=s[k]}catch(e){}
const sync=()=>{$('q').value=S.q;for(const k of['fa','fp','ft','fl','fdg'])$(k).value=S[k];$('fy1').value=S.y1;$('fy2').value=S.y2;$('zb').checked=S.zb;$('zw').checked=S.zw;$('so').value=S.so};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const hay=P.map(p=>norm([p.t,p.au,p.src,p.th,p.prod,p.tg,p.set,p.land.join(' '),p.des,p.doi,p.y].join(' ')));
const match=(p,i,skipYear)=>{
 if(S.q){const w=norm(S.q).split(/\s+/).filter(Boolean);if(!w.every(x=>hay[i].includes(x)))return false}
 if(S.fa&&p.ap!==S.fa)return false;
 if(S.fp&&!p.ps.includes(S.fp))return false;
 if(S.ft&&!p.ts.includes(S.ft))return false;
 if(S.fl&&!p.land.includes(S.fl))return false;
 if(S.fdg&&p.dg!==S.fdg)return false;
 if(!skipYear&&(p.y<+S.y1||p.y>+S.y2))return false;
 if(p.z==='Bevestigd'&&!S.zb)return false;
 if(p.z==='Waarschijnlijk'&&!S.zw)return false;
 return true};
const zt=z=>`<span class="z ${z==='Bevestigd'?'b':'w'}"><i></i>${esc(z)}</span>`;
let shown=[];
const render=()=>{
 try{localStorage.setItem('clevr-lib',JSON.stringify(S))}catch(e){}
 shown=P.filter((p,i)=>match(p,i));
 const so=S.so;shown.sort(so==='old'?(a,b)=>a.y-b.y||a.id.localeCompare(b.id):so==='n'?(a,b)=>nNum(b)-nNum(a):(a,b)=>b.y-a.y||a.id.localeCompare(b.id));
 $('cnt').textContent=shown.length===1?'1 publicatie':shown.length+' publicaties';
 const ch=[];
 if(S.q)ch.push(['q',`Zoekterm: ${S.q}`]);
 for(const k of['fa','fp','ft','fl','fdg'])if(S[k])ch.push([k,S[k]]);
 if(+S.y1!==Y0||+S.y2!==Y1)ch.push(['y',+S.y1===+S.y2?`${S.y1}`:`${S.y1} t/m ${S.y2}`]);
 if(!S.zb)ch.push(['zb','Zonder bevestigd']);if(!S.zw)ch.push(['zw','Zonder waarschijnlijk']);
 $('chips').innerHTML=ch.map(([k,l])=>`<button class="chip" data-k="${k}" type="button" aria-label="Filter ${esc(l)} verwijderen">${esc(l)} ✕</button>`).join('');
 $('res').innerHTML=shown.length?shown.map(p=>`<li><button class="it" type="button" data-id="${esc(p.id)}"><span class="y">${esc(p.yl||p.y)}</span><h3>${esc(p.t)}</h3><span class="meta">${esc(p.au)} · <i>${esc(p.src)}</i></span><span class="ltags">${p.ps.map(x=>`<span class="ltag p">${esc(x)}</span>`).join('')}<span class="ltag">${esc(p.dg)}</span>${p.ts.map(x=>`<span class="ltag">${esc(x)}</span>`).join('')}<span class="ltag">${esc(p.land.join(', '))}</span>${zt(p.z)}</span></button></li>`).join(''):`<li class="empty">Geen publicaties gevonden met deze zoekterm en filters. <button class="chip" id="rs2" type="button">Alle filters wissen</button></li>`;
 draw()};
const s=$('tls');
const draw=()=>{
 const W=s.clientWidth,H=s.clientHeight;if(!W)return;
 const n=Y1-Y0+1,cw=W/n,bot=H-28;
 const by={};P.forEach((p,i)=>{(by[p.y]=by[p.y]||[]).push([p,i])});
 const maxc=Math.max(...Object.values(by).map(a=>a.length));
 const r=Math.max(3,Math.min(cw*0.3,(bot-30)/maxc/2.3,9)),step=r*2.3,bars=(bot-30)/maxc/2.3<4,u=(bot-62)/maxc,bw=Math.max(6,Math.min(cw*0.62,28));
 let o=`<line x1="0" x2="${W}" y1="${bot+4}" y2="${bot+4}" stroke="#5b7fd0" stroke-width="2"/>`;
 for(let k=0;k<n;k++){const y=Y0+k,x=cw*k+cw/2,a=(by[y]||[]).sort((u,v)=>(u[0].z>v[0].z?1:-1));
  const inR=y>=+S.y1&&y<=+S.y2;
  o+=`<g class="yr" tabindex="0" role="button" data-y="${y}" aria-label="${y}: ${a.length} publicaties"><rect class="hit" x="${cw*k+1}" y="0" width="${cw-2}" height="${H}" rx="6" fill="#fff" fill-opacity="${+S.y1===y&&+S.y2===y?.12:0}"/>`;
  if(bars){let yy=bot+2;const seg=(c,bev,on)=>{if(!c)return;const h=c*u;yy-=h;o+=bev?`<rect x="${x-bw/2}" y="${yy}" width="${bw}" height="${Math.max(h-1,1)}" rx="2" fill="#2fc27a" opacity="${on?1:.25}"/>`:`<rect x="${x-bw/2+1}" y="${yy+1}" width="${bw-2}" height="${Math.max(h-2,1)}" rx="2" fill="#bcd0ff" fill-opacity="${on?.18:.05}" stroke="#bcd0ff" stroke-width="2" opacity="${on?1:.3}"/>`};
   const cnt=f=>a.filter(([p,i])=>f(p,i)).length,M=(p,i)=>match(p,i,true)&&inR;
   seg(cnt((p,i)=>p.z==='Bevestigd'&&M(p,i)),1,1);seg(cnt((p,i)=>p.z==='Bevestigd'&&!M(p,i)),1,0);seg(cnt((p,i)=>p.z!=='Bevestigd'&&M(p,i)),0,1);seg(cnt((p,i)=>p.z!=='Bevestigd'&&!M(p,i)),0,0)}
  else a.forEach(([p,i],j)=>{const on=match(p,i,true)&&inR,cy=bot-r-4-j*step;o+=p.z==='Bevestigd'?`<circle cx="${x}" cy="${cy}" r="${r}" fill="#2fc27a" opacity="${on?1:.22}"/>`:`<circle cx="${x}" cy="${cy}" r="${r-1}" fill="none" stroke="#bcd0ff" stroke-width="2" opacity="${on?1:.22}"/>`});
  const nB=a.filter(([p])=>p.z==='Bevestigd').length,nW=a.length-nB,fs=cw<30?11:12;
  if(a.length&&bars){const t=bot-a.length*u;o+=`<title>${y}: ${nB} bevestigd, ${nW} waarschijnlijk, ${a.length} totaal</title>`+`<text x="${x}" y="${t-34}" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">${a.length}</text>`+`<text x="${x}" y="${t-19}" text-anchor="middle" fill="#bcd0ff" font-size="${fs}" font-weight="600">${nW||''}</text>`+`<text x="${x}" y="${t-5}" text-anchor="middle" fill="#2fc27a" font-size="${fs}" font-weight="700">${nB||''}</text>`}
  else if(a.length)o+=`<text x="${x}" y="${bot-a.length*(bars?u:step)-8}" text-anchor="middle" fill="#fff" font-size="13" font-weight="600">${a.length}</text>`;
  const lab=W<520?(k%3===0||y===Y1):(W<820?k%2===0||y===Y1:true);
  if(lab)o+=`<text x="${x}" y="${H-6}" text-anchor="middle" fill="#bcd0ff" font-size="13">${W<700?"'"+String(y).slice(2):y}</text>`;
  o+=`</g>`}
 s.innerHTML=o;const nb=P.filter(p=>p.z==='Bevestigd').length;$('tkb').textContent=nb;$('tkw').textContent=P.length-nb;$('tkt').textContent=P.length};
const ro=new ResizeObserver(draw);ro.observe(s);
const pickYear=y=>{if(+S.y1===y&&+S.y2===y){S.y1=Y0;S.y2=Y1}else{S.y1=y;S.y2=y}sync();render();$('res').scrollIntoView({behavior:'smooth',block:'start'})};
s.addEventListener('click',e=>{const g=e.target.closest('.yr');if(g)pickYear(+g.dataset.y)});
s.addEventListener('keydown',e=>{const g=e.target.closest('.yr');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pickYear(+g.dataset.y)}});
$('q').addEventListener('input',e=>{S.q=e.target.value.trim();render()});
for(const k of['fa','fp','ft','fl','fdg'])$(k).addEventListener('change',e=>{S[k]=e.target.value;render()});
$('fy1').addEventListener('change',e=>{S.y1=+e.target.value;if(S.y1>S.y2){S.y2=S.y1}sync();render()});
$('fy2').addEventListener('change',e=>{S.y2=+e.target.value;if(S.y2<S.y1){S.y1=S.y2}sync();render()});
$('zb').addEventListener('change',e=>{S.zb=e.target.checked;render()});
$('zw').addEventListener('change',e=>{S.zw=e.target.checked;render()});
$('so').addEventListener('change',e=>{S.so=e.target.value;render()});
const reset=()=>{Object.assign(S,{q:'',fa:'',fp:'',ft:'',fl:'',fdg:'',y1:Y0,y2:Y1,zb:true,zw:true});sync();render()};
$('rs').addEventListener('click',reset);
document.addEventListener('click',e=>{if(e.target.id==='rs2')reset()});
$('chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const k=b.dataset.k;
 if(k==='y'){S.y1=Y0;S.y2=Y1}else if(k==='zb'||k==='zw')S[k]=true;else S[k]='';sync();render()});
// Detailweergave
const dlg=$('dlg');
const row=(l,v)=>v?`<dt>${l}</dt><dd>${v}</dd>`:'';
const open=id=>{const p=P.find(x=>x.id.toLowerCase()===String(id).toLowerCase());if(!p)return;
 $('dc').innerHTML=`<div class="dh"><span class="y">${esc(p.yl||p.y)} · ${esc(p.type)}</span><h2 id="dt">${esc(p.t)}</h2><p>${esc(p.au)}</p><button class="x" type="button" id="dx" aria-label="Sluiten">✕</button></div>
 <div class="db"><dl>${row('Tijdschrift',`<i>${esc(p.src)}</i>`)}${row('Toepassing',esc(p.ap))}${row('CleVR-product',esc(p.prod))}${row('Studieopzet',esc(p.des))}${row('Aandoening of thema',esc(p.th))}${row('Doelgroep',esc(p.tg))}${row('Setting',esc(p.set))}${row('Land',esc(p.land.join(', ')))}${row('Deelnemers (n)',esc(p.n))}${row('DOI',p.doi?esc(p.doi):'')}${row('Zekerheid',zt(p.z))}</dl>
 ${p.res?`<p class="q" style="border-color:var(--blue)"><b>Uitkomsten:</b> ${esc(p.res)}</p>`:''}${p.int?`<p class="q" style="border-color:var(--mut)">Intern evaluatierapport, niet openbaar gepubliceerd.</p>`:''}${p.q?`<p class="q"><b>Wat de publicatie zegt over CleVR:</b> ${esc(p.q)}</p>`:p.z==='Waarschijnlijk'?`<p class="q" style="border-color:var(--mut)">Deze publicatie hoort bij een studie of dataset waarin CleVR-software is gebruikt, maar noemt de software niet bij naam.</p>`:''}
 <div class="acts">${p.url?`<a class="lbtn" href="${esc(p.url)}" target="_blank" rel="noopener">Lees de publicatie</a>`:''}<button class="lbtn o" type="button" id="dcp">Kopieer verwijzing</button><a class="lbtn o" href="contact.html#demo">Vraag een demo aan</a></div></div>`;
 $('dx').onclick=()=>dlg.close();
 $('dcp').onclick=async e=>{const t=`${p.au} (${p.y}). ${p.t}. ${p.src}.${p.doi?' https://doi.org/'+p.doi:''}`;try{await navigator.clipboard.writeText(t);e.target.textContent='Gekopieerd'}catch(x){e.target.textContent='Kopiëren lukte niet'}};
 if(!dlg.open)dlg.showModal();
 if(location.hash!=='#'+p.id.toLowerCase())history.replaceState(null,'','#'+p.id.toLowerCase())};
dlg.addEventListener('close',()=>{if(location.hash)history.replaceState(null,'',location.pathname+location.search)});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
$('res').addEventListener('click',e=>{const b=e.target.closest('.it');if(b)open(b.dataset.id)});
const fromHash=()=>{const h=location.hash.slice(1);if(/^clv-\d+$/i.test(h))open(h)};
window.addEventListener('hashchange',fromHash);
// Producten
$('prods').innerHTML=D.prods.slice().sort((a,b)=>b.c-a.c).map(p=>`<button class="pc" type="button" data-p="${esc(p.p)}"><b>${esc(p.p)}</b><span>${esc(p.d)}</span><em>${p.c} ${p.c===1?'publicatie':'publicaties'} →</em></button>`).join('');
$('prods').addEventListener('click',e=>{const b=e.target.closest('.pc');if(!b)return;reset();S.fp=b.dataset.p;sync();render();$('q').scrollIntoView({behavior:'smooth',block:'start'})});
// Proefschriften
const plink=r=>(r.rel||[]).filter(x=>P.some(p=>p.id===x)).sort((u,v)=>P.find(p=>p.id===u).y-P.find(p=>p.id===v).y).map(x=>{const p=P.find(q=>q.id===x);return `<a class="pl" href="#${esc(x.toLowerCase())}">${esc(p.y)}: ${esc(p.t.length>38?p.t.slice(0,36)+'…':p.t)}</a>`}).join('');
let PH='done';
const drawPhd=()=>{const L=D.phd.filter(r=>PH==='all'||(PH==='done'?r.done:!r.done)).sort((a,b)=>(+b.y||9999)-(+a.y||9999)||String(a.who).localeCompare(b.who));
 $('phd').innerHTML=L.map(r=>`<tr><td class="n">${esc(r.y)}</td><td>${esc(r.who)}${!r.done||/aangekondigd/i.test(r.st)?`<span class="st2">${esc(r.st)}</span>`:''}</td><td>${esc(r.t)}</td><td>${esc(r.uni)}</td><td>${esc(r.prod)}</td><td>${zt(r.z)}</td><td>${plink(r)}</td></tr>`).join('');
 for(const b of $('phdseg').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.v===PH)};
{const dn=D.phd.filter(r=>r.done),un=uniq(dn.map(r=>String(r.uni).split(/[\/(]/)[0].trim())),ys=dn.map(r=>+r.y).filter(Boolean);
 $('phdsum').innerHTML=[[dn.length,'gepromoveerd met CleVR-software'],[D.phd.length-dn.length,'lopende promotietrajecten'],[un.length,'universiteiten'],[Math.min(...ys)+'–'+Math.max(...ys),'promotiejaren']].map(([b,t])=>`<div><b>${esc(b)}</b><span>${esc(t)}</span></div>`).join('')}
$('phdseg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;PH=b.dataset.v;drawPhd()});
drawPhd();
$('phd').addEventListener('click',e=>{const a=e.target.closest('a.pl');if(!a)return;e.preventDefault();open(a.getAttribute('href').slice(1))});
// Training van professionals
{const T=P.filter(p=>p.ap==='Training van professionals').sort((a,b)=>b.y-a.y);
 $('tps').innerHTML=T.map(p=>`<button class="tp" type="button" data-id="${esc(p.id)}"><span class="ty">${esc(p.yl||p.y)} · ${esc(p.type)}</span><b>${esc(p.t)}</b><span class="m">${esc(p.tg)}${p.set?' · '+esc(p.set):''}</span>${zt(p.z)}</button>`).join('');
 $('tps').addEventListener('click',e=>{const b=e.target.closest('.tp');if(b)open(b.dataset.id)});
 $('tpall').addEventListener('click',()=>{reset();S.fa='Training van professionals';sync();render();$('q').scrollIntoView({behavior:'smooth',block:'start'})});
 $('figs').insertAdjacentHTML('beforeend',`<div><b>${T.length}</b><span>over training van professionals</span></div>`);
 const pk=k=>`<article class="tp pk"><span class="ty">${k.y?esc(k.y)+' · ':''}Praktijkvoorbeeld</span><b>${esc(k.org)}</b><span>${esc(k.wat)}</span><span class="m">${esc(k.tg)}</span>${k.url?`<a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.lk||'Meer informatie')}</a>`:''}${k.vid?`<a href="${esc(k.vid)}" target="_blank" rel="noopener">Bekijk de video</a>`:''}${(k.rel||[]).filter(x=>P.some(p=>p.id===x)).map(x=>`<a class="pr" href="#${esc(x.toLowerCase())}">Onderzoek: ${esc(P.find(p=>p.id===x).y)}, ${esc(P.find(p=>p.id===x).au.split(',')[0].replace(/ [A-Z]+$/,''))} e.a.</a>`).join('')}</article>`;
 $('prk').innerHTML=(D.prk||[]).filter(k=>k.k!=='Behandeling').map(pk).join('');
 const PB=(D.prk||[]).filter(k=>k.k==='Behandeling');
 if(PB.length){$('praktijk').hidden=false;$('navprk').hidden=false;$('prk2').innerHTML=PB.map(pk).join('')}
 $('prk2').addEventListener('click',e=>{const a=e.target.closest('a.pr');if(!a)return;e.preventDefault();open(a.getAttribute('href').slice(1))})}
const R=D.run||[];
if(R.length){$('lopend').hidden=false;$('navlop').hidden=false;
 const isT=h=>/titel|onderwerp|naam|project|studie/i.test(h),isS=h=>/^status/i.test(h),isU=h=>/link|url|registratie|doi/i.test(h);
 $('runs').innerHTML=R.map(r=>{const ti=r.find(([h])=>isT(h)),st=r.find(([h])=>isS(h));
  const rest=r.filter(x=>x!==ti&&x!==st);
  const val=(h,v)=>/gerelateerd/i.test(h)?v.split(/[;,\s]+/).filter(Boolean).map(x=>P.some(p=>p.id===x)?`<a href="#${esc(x.toLowerCase())}">Bekijk publicatie</a>`:'').join(' '):isU(h)&&/^https?:\/\//.test(v)?`<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v.replace(/^https?:\/\/(www\.)?/,'').slice(0,40))}</a>`:esc(v);
  return `<article class="rc">${st?`<span class="st">${esc(st[1])}</span>`:''}<h3>${esc(ti?ti[1]:'Lopend onderzoek')}</h3><dl>${rest.map(([h,v])=>[h,val(h,v)]).filter(([h,v])=>v).map(([h,v])=>`<dt>${esc(/gerelateerd/i.test(h)?'In de bibliotheek':h)}</dt><dd>${v}</dd>`).join('')}</dl></article>`}).join('');
 $('figs').insertAdjacentHTML('beforeend',`<div><b>${R.length}</b><span>${R.length===1?'lopend onderzoek':'lopende onderzoeken'}</span></div>`)}
// Totalen, nog te bevestigen en achtergrondliteratuur
{const pk=(D.prk||[]).length,ph=D.phd.length,pd=D.phd.filter(r=>r.done).length,rn=(D.run||[]).length,tc=(D.tbc||[]).length,bg=(D.bg||[]).length,nw=(D.news||[]).length,A=P.length+ph+rn+pk;
 $('tot').innerHTML=`Op deze pagina staan <b>${A+tc+bg+nw} vermeldingen</b>. Daarvan gaan <b>${A}</b> over onderzoek en toepassingen met (waarschijnlijk) CleVR-software: ${P.length} publicaties, ${ph} proefschriften en promotietrajecten (waarvan ${pd} afgerond), ${rn} lopende onderzoeken en ${pk} praktijkvoorbeelden. Apart staan ${tc} onderzoeken waarbij het gebruik van CleVR-software <a href="#nogtebevestigen">nog te bevestigen</a> is, en ${bg} publicaties <a href="#achtergrond">achtergrondliteratuur</a>, zoals reviews. Verder staan er ${nw} berichten onder <a href="#nieuws" style="color:#fff">nieuws en projectinformatie</a>. De cijfers hierboven tellen alleen bevestigd en waarschijnlijk onderzoek. Niet opgenomen zijn mediaberichten en onderzoek waarvan vaststaat dat er andere software is gebruikt.`;
 const lst=(id,bid,arr,f,n0)=>{const A2=arr.slice().sort((a,b)=>(+b.y||9999)-(+a.y||9999));let all=false;const go=()=>{$(id).innerHTML=(all?A2:A2.slice(0,n0)).map(f).join('');$(bid).hidden=A2.length<=n0;$(bid).textContent=all?'Toon minder':`Toon alle ${A2.length}`};$(bid).addEventListener('click',()=>{all=!all;go()});go()};
 lst('tbc','tbcm',D.tbc||[],t=>`<li><span class="ty">${t.y?esc(t.y)+' · ':''}${esc(t.k)}</span><span class="badge c">Nog te bevestigen</span><b>${esc(t.t)}</b>${t.src?`<span class="m">${esc(t.src)}</span>`:''}<p class="w">${esc(t.why)}</p>${t.url?`<a href="${esc(t.url)}" target="_blank" rel="noopener">Bekijk de bron</a>`:''}</li>`,10);
 lst('bgl','bgm',D.bg||[],b=>`<li><span class="ty">${esc(b.y)}</span><span class="badge d">Achtergrond</span><b>${esc(b.t)}</b><span class="m">${esc(b.au)}${b.src?' · <i>'+esc(b.src)+'</i>':''}</span>${b.why?`<p class="w">${esc(b.why)}</p>`:''}${b.url?`<a href="${esc(b.url)}" target="_blank" rel="noopener">Bekijk de bron</a>`:''}</li>`,10);
 lst('nwl','nwm',D.news||[],n=>`<li><span class="ty">${n.y?esc(n.y)+' · ':''}${esc(n.k)}</span> ${zt(n.z)}<b>${esc(n.t)}</b><span class="m">${esc(n.org)}</span>${n.why?`<p class="w">${esc(n.why)}</p>`:''}${n.url?`<a href="${esc(n.url)}" target="_blank" rel="noopener">Bekijk de bron</a>`:''}${n.vid?` · <a href="${esc(n.vid)}" target="_blank" rel="noopener">Bekijk de video</a>`:''}</li>`,8)}
if(matchMedia('(max-width:860px)').matches)$('fd').open=false;
sync();render();fromHash();
}
