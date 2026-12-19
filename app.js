"use strict";
const KEY="inara-portfolio-draft-v1";
function loadData(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.projects)&&Array.isArray(d.bio))return d}catch(_){}return window.PORTFOLIO}
const data=loadData();
const q=s=>document.querySelector(s);
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
function safeUrl(s,kind){try{if(!s)return "";if(kind==="image"&&/^data:image\/(png|jpeg|webp|gif);base64,/i.test(s))return s;const u=new URL(s,location.href);return ["https:","http:"].includes(u.protocol)?u.href:""}catch(_){return ""}}
function anchor(text,href,cls){const a=el("a",cls,text);a.href=href;return a}
function cardCover(p,casePage=false){const box=el("div","project-cover cover-"+(["rose","olive","lavender","sand","cream"].includes(p.theme)?p.theme:"cream"));const url=safeUrl(p.image,"image");if(url){const img=el("img");img.src=url;img.alt=p.imageAlt||p.title;img.loading="lazy";box.classList.add("has-image");if(p.coverfit==="contain")box.classList.add("image-contained");if(/^#[0-9a-f]{6}$/i.test(p.covercolor||""))box.style.backgroundColor=p.covercolor;box.append(img);const videoUrl=safeUrl(p.video);const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;if(videoUrl&&(!reduced||casePage)){const video=el("video","cover-video");video.poster=url;video.src=videoUrl;video.muted=true;video.playsInline=true;video.preload="none";video.controls=casePage;video.setAttribute("aria-label","Videoförhandsvisning av "+p.title);box.classList.add("has-video");box.append(video);if(!reduced){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){if(!video.ended)video.play().catch(()=>{});}else video.pause();}},{threshold:.35});observer.observe(video);video.addEventListener("ended",()=>observer.disconnect(),{once:true});}}}else{box.append(el("div","cover-decoration"),el("div","cover-type",p.coverLabel||p.title));box.setAttribute("aria-label","Typografisk platshållare för projektmaterial")}if(p.status)box.append(el("span","cover-status",p.status));return box}
const featuredIds=["ung-rost","ikea","interaktiv-spegel","netflix"];
const groups={"UX & research":["UX-research","UX/UI-design"],"Visuell design":["Koncept & visuell design","Grafisk design","Informationsdesign"],"Interaktion & koncept":["Interaktionsdesign","Tjänstedesign & koncept"],"Content creation":["Content creation"]};
const extraCategories=[...new Set(data.projects.map(p=>p.category))].filter(c=>!Object.values(groups).flat().includes(c));
const categories=["Utvalda","Alla projekt",...Object.keys(groups).filter(g=>data.projects.some(p=>groups[g].includes(p.category))),...extraCategories];
let filter="Utvalda";
function renderProjects(){
 const list=q("#project-grid");list.replaceChildren();
 let featured=featuredIds.map(id=>data.projects.find(p=>p.id===id)).filter(Boolean);
 let visible=filter==="Utvalda"?(featured.length?featured:data.projects.slice(0,4)):filter==="Alla projekt"?data.projects:data.projects.filter(p=>(groups[filter]||[filter]).includes(p.category));
 for(const p of visible){
  const a=anchor("", "#case/"+encodeURIComponent(p.id),"project-card");
  const info=el("div","card-info");
  info.append(el("span","card-category",p.category),el("h3","",p.title));
  a.append(info,cardCover(p),el("p","card-summary",p.summary));list.append(a);
 }
 q("#empty").hidden=visible.length>0;
 q("#project-heading").replaceChildren(document.createTextNode(filter==="Utvalda"?"Utvalda ":"Mina "),el("em","","projekt."));
 q("#show-all").hidden=filter!=="Utvalda"||data.projects.length<=visible.length;
 for(const btn of q("#filters").children)btn.setAttribute("aria-pressed",String(btn.textContent===filter));
}
for(const c of categories){const b=el("button","filter",c);b.type="button";b.onclick=()=>{filter=c;renderProjects()};q("#filters").append(b)}
q("#show-all").onclick=()=>{filter="Alla projekt";renderProjects();q("#filters").querySelectorAll("button")[1].focus({preventScroll:true});q("#projekt").scrollIntoView({block:"start"});};
renderProjects();
for(const para of data.bio)q("#bio").append(el("p","",para));
if(safeUrl(data.photo,"image")){const im=el("img");im.src=safeUrl(data.photo,"image");im.alt="Porträtt av Inara Tazhbenova";im.fetchPriority="high";q("#portrait").replaceChildren(im)}
const contacts=q("#contact-details");
if(data.email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))contacts.append(anchor(data.email,"mailto:"+data.email));else contacts.append(el("p","","E-postadress läggs till."));
if(data.phone&&/^[+0-9 ()-]+$/.test(data.phone))contacts.append(anchor(data.phone,"tel:"+data.phone.replace(/[^+0-9]/g,"")));
if(safeUrl(data.linkedin)){const l=anchor("LinkedIn",safeUrl(data.linkedin));l.target="_blank";l.rel="noopener noreferrer";contacts.append(l)}else contacts.append(el("p","","LinkedIn-länk läggs till."));
if(safeUrl(data.cv)){const a=anchor("Ladda ned CV (PDF)",safeUrl(data.cv));a.setAttribute("download","Inara_Tazhbenova_CV.pdf");contacts.append(a);q("#print-cv").onclick=()=>{const dl=anchor("",safeUrl(data.cv));dl.setAttribute("download","Inara_Tazhbenova_CV.pdf");dl.click()}}else{contacts.append(anchor("Visa CV","#cv"));q("#print-cv").textContent="Skriv ut CV";q("#print-cv").onclick=()=>window.print()}
q("#menu-btn").onclick=()=>{let open=q("#nav").classList.toggle("open");q("#menu-btn").setAttribute("aria-expanded",String(open))};
q("#nav").addEventListener("click",()=>{q("#nav").classList.remove("open");q("#menu-btn").setAttribute("aria-expanded","false")});
function renderCase(p){const view=q("#case-view");view.replaceChildren();view.dataset.project=p.id;const top=el("div","case-top");top.append(anchor("Tillbaka till projekt","#projekt","btn light"),el("p","eyebrow",p.category));view.append(top,el("h1","",p.title),el("p","case-intro",p.summary));
if(p.demo&&safeUrl(p.demo.url)){const demo=el("section","demo-panel"),copy=el("div","demo-copy"),steps=el("ol","demo-steps");copy.append(el("h2","demo-heading","Testa den interaktiva prototypen"));for(const step of p.demo.steps||[])steps.append(el("li","",step));copy.append(steps);const link=anchor(p.demo.label||"Öppna prototypen",safeUrl(p.demo.url),"btn dark");link.target="_blank";link.rel="noopener noreferrer";demo.append(copy,link);view.append(demo)}
if(Array.isArray(p.feed)&&p.feed.length){const feed=el("figure","instagram-feed"),grid=el("div","instagram-feed-grid");for(const item of p.feed){const src=safeUrl(item.src,"image");if(!src)continue;const img=el("img");img.src=src;img.alt=item.alt||"Utdrag ur Instagramflödet";img.loading="lazy";img.width=706;img.height=941;grid.append(img)}feed.append(grid,el("figcaption","","Utdrag ur mitt Instagramflöde."));view.append(feed)}else view.append(cardCover(p,true));const meta=el("div","case-meta");for(const [label,value] of [["Projekttyp",p.type],["Område",p.category],["Verktyg & metoder",p.tools||"Kvalitativ forskning"]]){const div=el("div");div.append(el("p","eyebrow",label),el("p","",value));meta.append(div)}view.append(meta);const content=el("div","case-content");for(const s of p.sections||[]){const article=el("article");article.append(el("h2","case-section-title",s.title),el("p","",s.text));content.append(article);if(Array.isArray(s.gallery)&&s.gallery.length){const gallery=el("div","case-gallery");for(const item of s.gallery){const url=safeUrl(item.src,"image");if(!url)continue;const fig=el("figure","case-figure"),img=el("img");img.src=url;img.alt=item.caption||p.title;img.loading="lazy";const a=anchor("",url,"gallery-image");a.target="_blank";a.rel="noopener";a.setAttribute("aria-label","Öppna större bild: "+(item.caption||p.title));a.append(img);fig.append(a,el("figcaption","",item.caption||""));gallery.append(fig)}content.append(gallery)}}view.append(content);const next=el("div","case-next");const all=anchor("Alla projekt","#projekt","btn light");all.onclick=()=>{filter="Alla projekt";renderProjects()};next.append(all);let n=data.projects[(data.projects.indexOf(p)+1)%data.projects.length];if(n&&n!==p)next.append(anchor("Nästa projekt: "+n.title,"#case/"+encodeURIComponent(n.id),"btn dark"));view.append(next);q("#home").hidden=true;view.hidden=false;document.title=p.title+" — Inara Tazhbenova";window.scrollTo({top:0,behavior:"instant"});q("#main").focus({preventScroll:true})}
function route(){let hash=location.hash;if(hash.startsWith("#case/")){let id;try{id=decodeURIComponent(hash.slice(6))}catch(_){id=""}const p=data.projects.find(v=>v.id===id);if(p){renderCase(p);return}hash="#projekt"}q("#home").hidden=false;q("#case-view").hidden=true;document.title="Inara Tazhbenova — Digital Designer";let target=document.getElementById(hash.slice(1));if(target)requestAnimationFrame(()=>target.scrollIntoView({block:"start"}));else window.scrollTo(0,0)}
window.addEventListener("hashchange",route);route();
