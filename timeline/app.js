{
// Views (world, east-asia) are set in window.TL.views by index.html, before this script.
const VIEWS=(window.TL||{}).views||{};
const NOW=new Date().getFullYear(),MAX=NOW;
let VN,V,REGIONS=[],RG={},MIN=0,ERAS=[],SPAN="";
const T={
 en:{all:"All",fit:"Fit",none:"No matches",dates:"Dates",dur:"Lasted",
  lang:"中文",langLabel:"切換為中文",zin:"Zoom in",zout:"Zoom out",close:"Close",loading:"Loading…",fail:"The data file didn't load. Try reloading the page.",
  years:n=>n<1?"less than a year":`about ${n.toLocaleString("en")} years`,ongoing:n=>`${n.toLocaleString("en")} years so far`},
 zh:{all:"全部",fit:"全覽",none:"找不到符合的項目",dates:"年代",dur:"歷時",
  lang:"EN",langLabel:"Switch to English",zin:"放大",zout:"縮小",close:"關閉",loading:"載入中…",fail:"資料載入失敗，請重新整理頁面。",
  years:n=>n<1?"不到一年":`約 ${n.toLocaleString("en")} 年`,ongoing:n=>`至今已 ${n.toLocaleString("en")} 年`}};
const PAD=16,RH=28,LH=34,GAP=8;
const $=i=>document.getElementById(i);
const view=$("view"),canvas=$("canvas"),axis=$("axis"),rows=$("rows");
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

let lang=store.get("ht.lang","en"); if(!T[lang])lang="en";
let active=new Set();
let data=[],s=0.6,sel=null,query="",H=0;

const X=y=>PAD+(y-MIN)*s;
const ctx=document.createElement("canvas").getContext("2d");
const tw=t=>{ctx.font='600 12px Archivo,"Noto Sans TC",system-ui,sans-serif';return ctx.measureText(t).width};
const endOf=e=>e.end==null?MAX:e.end;
const yr=(y,l)=>l==="zh"?(y<0?`西元前${-y}年`:`西元${y}年`):(y<0?`${-y} BCE`:`${y} CE`);
function range(e,l){
 const a=e.start,b=e.end;
 if(a===b&&!e.before)return yr(a,l);
 if(l==="zh"){const st=e.before?(e.since||V.before).zh:yr(a,l);return (e.approx&&!e.before?"約":"")+st+" – "+(b==null?"至今":yr(b,l))}
 const st=e.before?(e.since||V.before).en:(a<0||(b!=null&&b<0)?yr(a,l):String(a));
 const en=b==null?"present":(a<0?yr(b,l):yr(b,l));
 return (e.approx&&!e.before?"c. ":"")+st+" – "+en}
function dur(e){const t=T[lang];if(e.before)return (e.lasted||V.old)[lang];const b=endOf(e);let n=b-e.start-(e.start<0&&b>0?1:0);n=Math.max(0,n);return e.end==null?t.ongoing(n):t.years(n)}
function tickLabel(y){if(lang==="zh")return y<0?`前${-y}`:y===0?"西元1":String(y);return y<0?`${-y} BCE`:y===0?"1 CE":String(y)}

let maxR=0;
function pack(){
 let y=8; maxR=0;
 for(const r of REGIONS){
  r.top=null; if(!active.has(r.id))continue;
  r.top=y; const list=data.filter(e=>e.region===r.id).sort((a,b)=>a.start-b.start||endOf(b)-endOf(a));
  const lanes=[];
  for(const e of list){
   const x0=X(Math.max(e.start,MIN)),x1=X(endOf(e));
   const right=Math.max(x1+(e.end==null?10:0),x0+tw(e.name[lang]))+14;
   let i=lanes.findIndex(v=>v<=x0); if(i<0){i=lanes.length;lanes.push(0)}
   lanes[i]=right; e.top=y+RH+i*LH; maxR=Math.max(maxR,right);
  }
  y+=RH+lanes.length*LH+GAP;
 }
 H=y+90;
}
function draw(repack){
 if(repack)pack();
 const W=Math.max(PAD*2+(MAX-MIN)*s,maxR+PAD),t=T[lang];
 canvas.style.width=W+"px"; rows.style.height=H+"px";
 const step=[25,50,100,250,500,1000].find(v=>v*s>=72)||1000;
 let ticks="";for(let y=Math.ceil(MIN/step)*step;y<=MAX;y+=step)ticks+=`<span class="tk" style="left:${X(y)}px">${esc(tickLabel(y))}</span>`;
 axis.innerHTML=ERAS.map(e=>`<div class="era" style="left:${X(e.s)}px;width:${X(e.e)-X(e.s)}px"><span>${esc(e[lang])}</span></div>`).join("")+ticks;
 let h=ERAS.slice(1).map(e=>`<i class="g" style="left:${X(e.s)}px;height:${H}px"></i>`).join("")+`<i class="now" style="left:${X(MAX)}px;height:${H}px"></i>`;
 const q=query.trim().toLowerCase();
 for(const r of REGIONS){
  if(r.top==null)continue;
  h+=`<div class="rh" style="top:${r.top}px;width:${W}px;--c:${r.c}"><span>${esc(r[lang])}</span></div>`;
  for(const e of data){
   if(e.region!==r.id)continue;
   const x0=X(Math.max(e.start,MIN)),x1=X(endOf(e)),lw=Math.max(3,x1-x0),bw=Math.max(lw,tw(e.name[lang])+4,24);
   const dim=q&&!match(e,q)?" dim":"",on=sel===e.id?" sel":"";
   h+=`<button type="button" class="b${dim}${on}" data-id="${esc(e.id)}" style="left:${x0}px;top:${e.top}px;width:${bw}px;--c:${r.c}" aria-label="${esc(e.name[lang]+", "+range(e,lang))}"><span class="n">${esc(e.name[lang])}</span><span class="l${e.end==null?" o":""}${e.before?" f":""}" style="width:${lw}px"></span></button>`;
  }
 }
 rows.innerHTML=h;
}
const match=(e,q)=>e.name.en.toLowerCase().includes(q)||e.name.zh.includes(q)||e.id.includes(q);

function i18n(){
 const t=T[lang];document.documentElement.lang=lang==="zh"?"zh-Hant-TW":"en";
 document.title=V.doc[lang];
 $("title").textContent=V.title[lang];$("sub").textContent=data.length?V.sub[lang](data.length,REGIONS.length,SPAN):t.loading;
 $("q").placeholder=V.search[lang];$("lang").textContent=t.lang;$("lang").setAttribute("aria-label",t.langLabel);
 $("fit").textContent=t.fit;$("zin").setAttribute("aria-label",t.zin);$("zout").setAttribute("aria-label",t.zout);$("close").setAttribute("aria-label",t.close);
 $("tabs").innerHTML=Object.entries(VIEWS).map(([k,v])=>`<button type="button" data-v="${k}" aria-pressed="${k===VN}">${esc(v.tab[lang])}</button>`).join("");
 chips();
}
function chips(){
 const all=active.size===REGIONS.length;
 $("chips").innerHTML=`<button type="button" class="chip" data-r="*" aria-pressed="${all}">${esc(T[lang].all)}</button>`+
  REGIONS.map(r=>`<button type="button" class="chip" data-r="${r.id}" style="--c:${r.c}" aria-pressed="${!all&&active.has(r.id)}"><i></i>${esc(r[lang])}</button>`).join("");
}
$("chips").addEventListener("click",ev=>{
 const b=ev.target.closest(".chip");if(!b)return;const id=b.dataset.r;
 const all=active.size===REGIONS.length;
 if(id==="*")REGIONS.forEach(r=>active.add(r.id));
 else if(all){active.clear();active.add(id)}
 else{active.has(id)?active.delete(id):active.add(id);if(!active.size)REGIONS.forEach(r=>active.add(r.id))}
 store.set(VN+".regions",[...active]);chips();draw(true);view.scrollTop=0;
});

function minS(){return Math.max(0.02,(view.clientWidth-PAD*2)/(MAX-MIN))}
function zoomTo(ns,cx,repack=true){
 const y=MIN+(view.scrollLeft+cx-PAD)/s;
 s=Math.min(24,Math.max(minS(),ns));
 draw(repack);view.scrollLeft=PAD+(y-MIN)*s-cx;
}
$("zin").onclick=()=>zoomTo(s*1.6,view.clientWidth/2);
$("zout").onclick=()=>zoomTo(s/1.6,view.clientWidth/2);
$("fit").onclick=()=>{s=minS();draw(true);view.scrollLeft=0};

let pinch=null,raf=0;
const dist=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
view.addEventListener("touchstart",e=>{if(e.touches.length===2){const[a,b]=e.touches;pinch={d:dist(a,b),s,cx:(a.clientX+b.clientX)/2-view.getBoundingClientRect().left}}},{passive:true});
view.addEventListener("touchmove",e=>{
 if(!pinch||e.touches.length!==2)return;e.preventDefault();
 const[a,b]=e.touches,ns=pinch.s*dist(a,b)/pinch.d;
 cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>zoomTo(ns,pinch?pinch.cx:view.clientWidth/2,false));
},{passive:false});
view.addEventListener("touchend",e=>{if(pinch&&e.touches.length<2){const cx=pinch.cx;pinch=null;cancelAnimationFrame(raf);zoomTo(s,cx,true)}});
view.addEventListener("wheel",e=>{if(!e.ctrlKey)return;e.preventDefault();zoomTo(s*Math.exp(-e.deltaY/200),e.clientX-view.getBoundingClientRect().left)},{passive:false});
document.addEventListener("gesturestart",e=>e.preventDefault());

function open(id){
 const e=data.find(d=>d.id===id);if(!e)return;const r=RG[e.region],t=T[lang],other=lang==="en"?"zh":"en";
 sel=id;draw(false);
 $("sheet").style.setProperty("--c",r.c);
 $("sc").innerHTML=`<span class="rg">${esc(r[lang])}</span><h2>${esc(e.name[lang])}</h2><p class="alt" lang="${other==="zh"?"zh-Hant-TW":"en"}">${esc(e.name[other])}</p><div class="bar"></div>
 <dl><dt>${esc(t.dates)}</dt><dd>${esc(range(e,lang))}</dd><dt>${esc(t.dur)}</dt><dd>${esc(dur(e))}</dd></dl><p class="s">${esc(e.summary[lang])}</p>`;
 $("sheet").classList.add("on");$("scrim").classList.add("on");
}
function shut(){$("sheet").classList.remove("on");$("scrim").classList.remove("on");if(sel){sel=null;draw(false)}}
rows.addEventListener("click",ev=>{const b=ev.target.closest(".b");if(b)open(b.dataset.id)});
$("close").onclick=shut;$("scrim").onclick=shut;
addEventListener("keydown",e=>{if(e.key==="Escape"){shut();$("res").innerHTML=""}});

function focusOn(id){
 const e=data.find(d=>d.id===id);if(!e)return;
 if(!active.has(e.region)){active.add(e.region);store.set(VN+".regions",[...active]);chips();draw(true)}
 if(s<0.5){s=Math.min(1.2,Math.max(minS(),0.9));draw(true)}
 view.scrollTo({left:Math.max(0,X(Math.max(e.start,MIN))-view.clientWidth*0.25),top:Math.max(0,e.top-view.clientHeight*0.3),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
 open(id);
}
$("q").addEventListener("input",ev=>{
 query=ev.target.value;const q=query.trim().toLowerCase();draw(false);
 if(!q){$("res").innerHTML="";return}
 const hits=data.filter(e=>match(e,q)).slice(0,8);
 $("res").innerHTML=hits.length?hits.map(e=>`<button type="button" data-id="${esc(e.id)}" style="--c:${RG[e.region].c}"><span class="d"></span><span class="t">${esc(e.name[lang])}</span><small>${esc(range(e,lang))}</small></button>`).join(""):`<p>${esc(T[lang].none)}</p>`;
});
$("res").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;$("res").innerHTML="";$("q").value="";query="";$("q").blur();focusOn(b.dataset.id)});

$("lang").onclick=()=>{lang=lang==="en"?"zh":"en";store.set("ht.lang",lang);i18n();if($("q").value)$("q").dispatchEvent(new Event("input"));draw(true);if(sel){const id=sel;open(id)}};

addEventListener("claude:export",e=>e.detail.setRows("#rows",data.map(d=>({"Name":d.name.en,"名稱":d.name.zh,"Region":RG[d.region].en,"Dates":range(d,"en"),"年代":range(d,"zh"),"Summary":d.summary.en,"簡介":d.summary.zh}))));
let rw=0;new ResizeObserver(()=>{if(!data.length||view.clientWidth===rw)return;rw=view.clientWidth;if(s<minS())s=minS();draw(true)}).observe(view);

const cache={};
function setView(name,push){
 if(!VIEWS[name])name=Object.keys(VIEWS)[0];
 VN=name;V=VIEWS[name];MIN=V.min;REGIONS=V.regions;RG=Object.fromEntries(REGIONS.map(r=>[r.id,r]));
 ERAS=V.eras.map(e=>({...e,s:Math.max(e.s,MIN),e:e.e==null?MAX:e.e})).filter(e=>e.e>MIN);
 SPAN=(MAX-MIN).toLocaleString("en");
 active=new Set(store.get(VN+".regions",REGIONS.map(r=>r.id)).filter(id=>RG[id]));if(!active.size)REGIONS.forEach(r=>active.add(r.id));
 sel=null;query="";$("q").value="";$("res").innerHTML="";shut();
 data=[];rows.innerHTML="";axis.innerHTML="";$("msg").textContent="";i18n();
 if(push){try{history.replaceState(null,"",name===Object.keys(VIEWS)[0]?location.pathname+location.search:"#"+name)}catch(e){location.hash=name}}
 const go=d=>{if(VN!==name)return;data=d;s=V.scale;i18n();draw(true);view.scrollTo(0,0);if(document.fonts)document.fonts.ready.then(()=>{if(VN===name)draw(true)})};
 if(cache[name])return go(cache[name]);
 fetch(V.data).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
  cache[name]=Array.isArray(d)?d.filter(e=>e&&RG[e.region]&&e.name&&typeof e.start==="number"):[];go(cache[name]);
 }).catch(()=>{if(VN!==name)return;$("msg").textContent=T[lang].fail;$("sub").textContent=""});
}
$("tabs").addEventListener("click",ev=>{const b=ev.target.closest("button");if(b&&b.dataset.v!==VN)setView(b.dataset.v,true)});
addEventListener("hashchange",()=>{const h=location.hash.slice(1),n=VIEWS[h]?h:Object.keys(VIEWS)[0];if(n!==VN)setView(n)});
setView(location.hash.slice(1));
}
