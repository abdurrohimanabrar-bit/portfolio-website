const byId=id=>document.getElementById(id);
const menu=byId("menu-button");
menu.addEventListener("click",()=>{const open=byId("main-nav").classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
document.querySelectorAll("#main-nav a").forEach(a=>a.addEventListener("click",()=>{byId("main-nav").classList.remove("open");menu.setAttribute("aria-expanded","false");}));
function makeProject(project){
  const card=document.createElement("a");card.className="project-card";card.href="/projects/"+encodeURIComponent(project.id);card.setAttribute("aria-label","View "+project.title);
  if(project.image_url){const img=document.createElement("img");img.src=project.image_url;img.alt=project.title;img.loading="lazy";img.className="project-image";card.append(img);}
  const info=document.createElement("div");info.className="project-info";
  const category=document.createElement("small");category.textContent=project.category||"Creative work";
  const title=document.createElement("h3");title.textContent=project.title;
  const description=document.createElement("p");description.textContent=project.description||"";
  const tools=document.createElement("p");tools.className="tools";tools.textContent=project.tools||"";
  info.append(category,title,description,tools);card.append(info);return card;
}
async function loadContent(){
  try{
    const res=await fetch("/api/content");if(!res.ok)throw Error("Could not load content");
    const {settings:s,projects}=await res.json();
    byId("hero-role").textContent=s.role;byId("hero-intro").textContent=s.intro;byId("stat-experience").textContent=s.experience;byId("stat-projects").textContent=s.projects_count;byId("about-text").textContent=s.about;byId("contact-heading").textContent=s.contact_heading;
    for(const section of ["about","skills","work","contact"])byId(section).hidden=s[section+"_visible"]!=="1";
    if(projects.length)byId("project-grid").replaceChildren(...projects.map(makeProject));
  }catch(e){console.error(e);}
}
/* GitHub Pages uses the public profile already in index.html. */


const motionReduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const siteHeader=document.querySelector(".site-header");
const progress=document.createElement("div");progress.className="scroll-progress";progress.setAttribute("aria-hidden","true");siteHeader.append(progress);
const topButton=document.createElement("button");topButton.className="back-to-top";topButton.type="button";topButton.setAttribute("aria-label","Back to top");topButton.textContent="↑";document.body.append(topButton);
topButton.addEventListener("click",()=>{history.pushState(null,"","#top");document.querySelector("#top").scrollIntoView({behavior:motionReduced?"instant":"smooth"});});
const navigation=[...document.querySelectorAll("#main-nav a[href^='#']")];
function updateScrollState(){
  const y=window.scrollY;siteHeader.classList.toggle("scrolled",y>35);topButton.classList.toggle("show",y>580);
  const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.transform="scaleX("+(max>0?Math.min(1,y/max):0)+")";
  let active="";
  for(const section of document.querySelectorAll("main section[id]"))if(!section.hidden&&section.getBoundingClientRect().top<window.innerHeight*.36)active=section.id;
  for(const link of navigation){const yes=link.getAttribute("href")==="#"+active;link.classList.toggle("active",yes);if(yes)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");}
}
let scrollTick=false;window.addEventListener("scroll",()=>{if(scrollTick)return;scrollTick=true;requestAnimationFrame(()=>{updateScrollState();scrollTick=false;});},{passive:true});updateScrollState();
document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener("click",event=>{const target=document.querySelector(link.getAttribute("href"));if(!target)return;event.preventDefault();history.pushState(null,"",link.getAttribute("href"));target.scrollIntoView({behavior:motionReduced?"instant":"smooth",block:"start"});updateScrollState();}));
const revealTargets=document.querySelectorAll(".section-kicker,.section-head,.section-grid,.skills-block,.project-grid,.contact-layout");
if(!motionReduced&&"IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}},{threshold:.1,rootMargin:"0px 0px -35px 0px"});revealTargets.forEach(target=>{target.classList.add("reveal");observer.observe(target);});}
const hero=document.querySelector(".hero");
if(hero){
  const floats=document.createElement("div");floats.className="float-layer";floats.setAttribute("aria-hidden","true");
  for(const [name,file] of [["Photoshop","photoshop.svg"],["Illustrator","illustrator.svg"],["After Effects","aftereffects.svg"],["Maya","maya.svg"],["Substance 3D Painter","painter.svg"],["Figma","figma.svg"]]){const chip=document.createElement("span");chip.className="floating-tool";const icon=document.createElement("img");icon.src="./logos/"+file;icon.alt=name;chip.append(icon);floats.append(chip);}
  hero.insertBefore(floats,hero.querySelector(".hero-inner"));
  const ticker=document.createElement("div");ticker.className="hero-ticker";ticker.setAttribute("aria-hidden","true");const part="GRAPHIC DESIGN  ✳  3D VISUALS  ✳  FORM & FUNCTION  ✳  VISUAL STORYTELLING  ✳  ";ticker.innerHTML="<span>"+part.repeat(4)+"</span>";hero.insertBefore(ticker,hero.querySelector(".hero-foot"));
}
if(!motionReduced&&window.matchMedia("(pointer:fine)").matches){const glow=document.createElement("div");glow.className="ambient-glow";glow.setAttribute("aria-hidden","true");document.body.append(glow);let pointerFrame=0;window.addEventListener("pointermove",event=>{const x=event.clientX,y=event.clientY;if(pointerFrame)cancelAnimationFrame(pointerFrame);pointerFrame=requestAnimationFrame(()=>{glow.style.transform="translate("+(x-180)+"px,"+(y-180)+"px)";});},{passive:true});}

const toolAssets={
  maya:{file:'maya.svg',detail:'3D modelling, scenes and visual storytelling.'},
  max:{file:'max.svg',detail:'3D visualization and detailed spatial work.'},
  painter:{file:'painter.svg',detail:'Materials, texture painting and surface detail.'},
  rizom:{file:'rizom.png',detail:'UV unwrapping and production workflow.'},
  ps:{file:'photoshop.svg',detail:'Image editing and visual composition.'},
  ai:{file:'illustrator.svg',detail:'Vector graphics and identity design.'},
  ae:{file:'aftereffects.svg',detail:'Motion graphics and animation.'},
  figma:{file:'figma.svg',detail:'Digital interface design and prototyping.'}
};
const toolCards=[...document.querySelectorAll('#skills .skill-card')];
function closeToolCards(except){
  for(const card of toolCards)if(card!==except){card.classList.remove('is-open');card.setAttribute('aria-expanded','false');}
}
toolCards.forEach((card,index)=>{
  const badge=card.querySelector('.skill-icon');
  const key=[...badge.classList].find(value=>toolAssets[value]);
  const config=toolAssets[key];
  const label=card.querySelector('span:nth-child(2)');
  const name=label.textContent.trim();
  badge.textContent='';
  const logo=document.createElement('img');logo.src='./logos/'+config.file;logo.alt='';logo.loading='lazy';badge.append(logo);
  card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label',name+' — show tool details');card.setAttribute('aria-expanded','false');
  card.dataset.tool=key;
  const popup=document.createElement('span');popup.className='tool-popup';popup.id='tool-popup-'+index;popup.setAttribute('role','tooltip');
  const popupName=document.createElement('strong');popupName.textContent=name;
  const popupDetail=document.createElement('span');popupDetail.textContent=config.detail;
  popup.append(popupName,popupDetail);card.append(popup);card.setAttribute('aria-describedby',popup.id);
  card.addEventListener('click',()=>{const open=card.classList.toggle('is-open');closeToolCards(open?card:null);card.setAttribute('aria-expanded',String(open));});
  card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();card.click();}else if(event.key==='Escape'){closeToolCards();card.focus();}});
});
document.addEventListener('pointerdown',event=>{if(!event.target.closest('.skill-card'))closeToolCards();});
