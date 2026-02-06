const restaurants = [
  { id:"waldschenke", name:"Waldschenke", cuisine:"Griechisch", phone:"07361 / 74203", restDay:"Montag", info:"", websiteURL:"", lunchType:"pdf", lunchURL:"assets/pdfs/Waldschenke Mittag.pdf", menuType:"pdf", menuURL:"assets/pdfs/Waldschenke Speisekarte.pdf" },
  { id:"labussola", name:"La Bussola", cuisine:"Italiener", phone:"07361 / 62205", restDay:"Dienstag", info:"Kein Mittagstisch vorhanden", websiteURL:"", lunchType:"none", lunchURL:"", menuType:"pdf", menuURL:"assets/pdfs/La Bussola Speisekarte .pdf" },
  { id:"lotus", name:"Lotus Ekelasiate", cuisine:"Asiate", phone:"07361 / 9757667", restDay:"Mittwoch", info:"", websiteURL:"https://www.lotusviet.de/", lunchType:"link", lunchURL:"https://www.lotusviet.de/mittagskarte/", menuType:"link", menuURL:"https://www.lotusviet.de/hauptspeisen/" },
  { id:"dafernando", name:"Da Fernando am E-Center", cuisine:"Pasta", phone:"0176 / 41357303", restDay:"Sonntag", info:"Wird nachgereicht", websiteURL:"", lunchType:"none", lunchURL:"", menuType:"none", menuURL:"" },
  { id:"anh", name:"ANH Asia Imbiss am E-Center", cuisine:"Asiate", phone:"07361 / 9751779", restDay:"Sonntag", info:"Wird nachgereicht", websiteURL:"", lunchType:"none", lunchURL:"", menuType:"none", menuURL:"" },
  { id:"niyo", name:"Niyo Kebab", cuisine:"Döner", phone:"07361 / 5568266", restDay:"", info:"Infos werden nachgereicht", websiteURL:"", lunchType:"none", lunchURL:"", menuType:"none", menuURL:"" },
  { id:"gourmetexpress", name:"Gourmet Express (Lieferung)", cuisine:"Lieferung", phone:"07361 / 975412", restDay:"", info:"Bis 9:30 Uhr bestellen", websiteURL:"https://www.g-e-s.org/speisekarten-angebote/speisekarten/", lunchType:"none", lunchURL:"", menuType:"link", menuURL:"https://www.g-e-s.org/speisekarten-angebote/speisekarten/" }
];

const weekdayDE = ["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"];
const todayName = () => weekdayDE[new Date().getDay()];
const elGrid = document.getElementById("grid");
const elSearch = document.getElementById("search");
const elOpenToday = document.getElementById("openToday");
const elCuisine = document.getElementById("cuisineFilter");
const elHasLunch = document.getElementById("hasLunch");
const toast = document.getElementById("toast");

function isOpenToday(r){ return !r.restDay || r.restDay !== todayName(); }
function escapeHTML(s){ return (s||"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;"); }
function digitsOnlyPhone(raw){ return (raw||"").replaceAll(" ","").replaceAll("/",""); }
function domainOf(url){ try { return new URL(url).hostname.replace(/^www\./,""); } catch { return ""; } }

const FAV_KEY = "kks_favorites_v1";
function getFavs(){ try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY) || "[]")); } catch { return new Set(); } }
function setFavs(set){ localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(set))); }
function toggleFav(id){ const favs=getFavs(); favs.has(id)?favs.delete(id):favs.add(id); setFavs(favs); }

let toastTimer=null;
function showToast(text, buttonText, onClick, ms=5200){
  if(!toast) return;
  toast.innerHTML = `<div class="toast__text">${escapeHTML(text)}</div>${buttonText?`<button class="toast__btn" id="toastBtn">${escapeHTML(buttonText)}</button>`:""}`;
  toast.classList.add("toast--show");
  const btn=document.getElementById("toastBtn");
  if(btn && onClick){ btn.onclick=()=>{ try{ onClick(); } finally{ hideToast(); } }; }
  clearTimeout(toastTimer);
  toastTimer=setTimeout(hideToast, ms);
}
function hideToast(){ if(!toast) return; toast.classList.remove("toast--show"); toast.innerHTML=""; }

document.querySelector(".brand")?.addEventListener("click", ()=>{
  if(elSearch) elSearch.value="";
  if(elOpenToday) elOpenToday.checked=false;
  if(elHasLunch) elHasLunch.checked=false;
  if(elCuisine) elCuisine.value="";
  window.scrollTo({top:0, behavior:"smooth"});
  render();
});

const CUISINE_OPTIONS = ["", "Döner", "Pizza", "Pasta", "Griechisch", "Italiener", "Asiate", "Lieferung"];
function initCuisineFilter(){
  if(!elCuisine) return;
  while(elCuisine.options.length>1) elCuisine.remove(1);
  CUISINE_OPTIONS.slice(1).forEach(c=>{
    const opt=document.createElement("option");
    opt.value=c; opt.textContent=c;
    elCuisine.appendChild(opt);
  });
}

function cuisineMatches(r, selected){
  if(!selected) return true;
  if(r.id==="gourmetexpress") return true; // always show
  if(selected==="Döner") return r.id==="niyo";
  if(selected==="Pizza") return r.id==="labussola" || r.id==="niyo";
  if(selected==="Pasta") return r.id==="labussola" || r.id==="dafernando";
  return r.cuisine===selected;
}

function hasLunch(r){
  if(r.id==="gourmetexpress") return true;
  return r.lunchType==="pdf" || r.lunchType==="link";
}

function render(){
  const q=(elSearch?.value||"").trim().toLowerCase();
  const onlyOpen=!!elOpenToday?.checked;
  const cuisine=elCuisine?.value||"";
  const filterLunch=!!elHasLunch?.checked;
  const favs=getFavs();

  const filtered = restaurants.filter(r=>{
    const matches=!q || r.name.toLowerCase().includes(q) || (r.info||"").toLowerCase().includes(q) || (r.cuisine||"").toLowerCase().includes(q);
    const open=!onlyOpen || isOpenToday(r);
    const matchCuisine=cuisineMatches(r,cuisine);
    const matchLunch=!filterLunch || hasLunch(r);
    return matches && open && matchCuisine && matchLunch;
  });

  filtered.sort((a,b)=>{
    const af=favs.has(a.id)?0:1, bf=favs.has(b.id)?0:1;
    if(af!==bf) return af-bf;
    const ao=isOpenToday(a)?0:1, bo=isOpenToday(b)?0:1;
    if(ao!==bo) return ao-bo;
    return a.name.localeCompare(b.name,"de");
  });

  elGrid.innerHTML = filtered.map(r=>tileHTML(r, favs.has(r.id))).join("");

  document.querySelectorAll("[data-action='fav']").forEach(btn=>{
    btn.addEventListener("click",(e)=>{
      e.preventDefault(); e.stopPropagation();
      toggleFav(btn.dataset.id);
      render();
    });
  });

  document.querySelectorAll("[data-open]").forEach(tile=>{
    tile.addEventListener("click",(e)=>{
      if(e.target.closest("[data-action]")) return;
      openModal(tile.dataset.open);
    });
  });
}

function tileHTML(r, fav){
  const open=isOpenToday(r);
  const pill=open?`<span class="pill pill--open">Heute geöffnet</span>`:`<span class="pill pill--closed">Heute geschlossen</span>`;
  const infoLine=r.info?`<div class="tile__info">${escapeHTML(r.info)}</div>`:`<div class="tile__info"> </div>`;
  const rest=r.restDay?`Ruhetag: ${r.restDay}`:"Ruhetag: —";

  return `<article class="tile ${open?"":"tile--closed"}" data-open="${r.id}">
    <div class="tile__top">
      <div>
        <div class="tile__name">${r.name}</div>
        <div class="tile__cuisine">${escapeHTML(r.cuisine||"")}</div>
        ${infoLine}
      </div>
      ${pill}
    </div>
    <div class="tile__meta">
      <div>☎ ${escapeHTML(r.phone)}</div>
      <div>${escapeHTML(rest)}</div>
    </div>
    ${buildBadges(r)}
    ${buildActions(r,fav)}
  </article>`;
}

function buildBadges(r){
  const items=[];
  if((r.lunchType==="pdf"||r.lunchType==="link") && r.lunchURL){
    items.push(`<a class="badge badge--link" href="${r.lunchURL}" target="_blank" rel="noopener">Mittagstisch</a>`);
  } else if(r.lunchType==="none" && r.id!=="labussola" && r.id!=="niyo" && r.id!=="gourmetexpress"){
    items.push(`<span class="badge">Mittagstisch: wird nachgereicht</span>`);
  }

  if((r.menuType==="pdf"||r.menuType==="link") && r.menuURL){
    items.push(`<a class="badge badge--link" href="${r.menuURL}" target="_blank" rel="noopener">Speisekarte</a>`);
  } else if(r.menuType==="none" && r.id!=="gourmetexpress"){
    items.push(`<span class="badge">Speisekarte: wird nachgereicht</span>`);
  }
  return `<div class="badges">${items.join("")}</div>`;
}

function buildActions(r,fav){
  const tel=digitsOnlyPhone(r.phone);
  const call=tel?`<a data-action="call" class="action" href="tel:${tel}">☎ Anrufen</a>`:"";
  const home=r.websiteURL?`<a data-action="home" class="action" href="${r.websiteURL}" target="_blank" rel="noopener">🏠 Startseite</a>`:"";
  const lunch=((r.lunchType==="pdf"||r.lunchType==="link") && r.lunchURL)?`<a data-action="lunch" class="action" href="${r.lunchURL}" target="_blank" rel="noopener">🥗 Mittagstisch</a>`:"";
  const menu=((r.menuType==="pdf"||r.menuType==="link") && r.menuURL)?`<a data-action="menu" class="action" href="${r.menuURL}" target="_blank" rel="noopener">📋 Speisekarte</a>`:"";
  const star=`<button data-action="fav" data-id="${r.id}" class="action action--star" aria-pressed="${fav?"true":"false"}" title="Favorit">${fav?"★":"☆"}</button>`;
  return `<div class="tile__actions">${star}${call}${home}${lunch}${menu}</div>`;
}

/* Modal */
const modal=document.getElementById("modal");
const mTitle=document.getElementById("mTitle");
const mMeta=document.getElementById("mMeta");
const mPills=document.getElementById("mPills");
const mContact=document.getElementById("mContact");
const mLunch=document.getElementById("mLunch");
const mMenu=document.getElementById("mMenu");
const lunchCard=document.getElementById("lunchCard");

function openModal(id){
  const r=restaurants.find(x=>x.id===id);
  if(!r) return;

  const open=isOpenToday(r);
  mTitle.textContent=r.name;
  mMeta.textContent=open?"Heute geöffnet":`Heute geschlossen (Ruhetag: ${r.restDay||"—"})`;
  mPills.innerHTML=[
    `<span class="pill ${open?"pill--open":"pill--closed"}">${open?"Heute geöffnet":"Heute geschlossen"}</span>`,
    r.cuisine?`<span class="pill pill--neutral">${escapeHTML(r.cuisine)}</span>`:"",
    `<span class="pill pill--neutral">Ruhetag: ${r.restDay||"—"}</span>`,
    r.info?`<span class="pill pill--neutral">${escapeHTML(r.info)}</span>`:""
  ].filter(Boolean).join("");

  const tel=digitsOnlyPhone(r.phone);
  mContact.innerHTML = `
    <div><b>Telefon:</b> <a href="tel:${tel}">${escapeHTML(r.phone)}</a></div>
    ${r.websiteURL?`<div style="margin-top:8px"><b>Startseite:</b> <a href="${r.websiteURL}" target="_blank" rel="noopener">${escapeHTML(domainOf(r.websiteURL) || "öffnen")}</a></div>`:""}
    <div class="smallhint">Tipp: Safari → Teilen → „Zum Dock hinzufügen“ (wie eine App).</div>
  `;

  if(r.id==="labussola" || r.id==="niyo"){
    lunchCard.style.display="none";
  } else if(r.id==="gourmetexpress"){
    lunchCard.style.display="";
    mLunch.innerHTML = `<a href="${r.menuURL}" target="_blank" rel="noopener">Speisekarte</a><div class="smallhint">${escapeHTML(domainOf(r.menuURL))}</div>`;
  } else {
    lunchCard.style.display="";
    mLunch.innerHTML = renderSection(r.lunchType, r.lunchURL, "Mittagstisch");
  }
  mMenu.innerHTML = renderSection(r.menuType, r.menuURL, "Speisekarte");
  modal.showModal();
}

function renderSection(type,url,label){
  if(type==="pdf" && url){
    return `<div class="embed"><iframe src="${url}"></iframe></div>
      <div class="smallhint"><a href="${url}" target="_blank" rel="noopener">${label} in neuem Tab öffnen</a></div>`;
  }
  if(type==="link" && url){
    const dom=domainOf(url);
    return `<a href="${url}" target="_blank" rel="noopener">${label}</a>${dom?`<div class="smallhint">${escapeHTML(dom)}</div>`:""}`;
  }
  if(type==="none") return `<span>Wird nachgereicht.</span>`;
  return `<span>—</span>`;
}

/* Events */
elSearch?.addEventListener("input", render);
elOpenToday?.addEventListener("change", render);
elCuisine?.addEventListener("change", render);
elHasLunch?.addEventListener("change", render);

initCuisineFilter();
render();

/* First-run hint */
const HINT_KEY="kks_dock_hint_v1";
if(!localStorage.getItem(HINT_KEY)){
  localStorage.setItem(HINT_KEY,"1");
  showToast("Tipp: Safari → Teilen → „Zum Dock hinzufügen“ (wie eine App).","Ok",null,8000);
}

/* Back to top */
const toTop=document.getElementById("toTop");
function updateToTop(){
  if(!toTop) return;
  const y=window.scrollY||document.documentElement.scrollTop||0;
  if(y>520) toTop.classList.add("toTop--show");
  else toTop.classList.remove("toTop--show");
}
toTop?.addEventListener("click",()=>window.scrollTo({top:0, behavior:"smooth"}));
window.addEventListener("scroll", updateToTop, {passive:true});
updateToTop();

/* PWA update notice */
if("serviceWorker" in navigator){
  window.addEventListener("load", async ()=>{
    try{
      const reg=await navigator.serviceWorker.register("sw.js");
      reg.addEventListener("updatefound", ()=>{
        const sw=reg.installing;
        if(!sw) return;
        sw.addEventListener("statechange", ()=>{
          if(sw.state==="installed" && navigator.serviceWorker.controller){
            showToast("Neue Version verfügbar.","Neu laden",()=>window.location.reload(),12000);
          }
        });
      });
    }catch(_){}
  });
}
