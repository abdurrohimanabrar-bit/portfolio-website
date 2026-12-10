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
  for(const [name,file] of [["Photoshop","photoshop.svg"],["Illustrator","illustrator.svg"],["After Effects","aftereffects.svg"],["Maya","maya.svg"],["Substance 3D Painter","painter.svg"],["Figma","figma.svg"]]){const chip=document.createElement("span");chip.className="floating-tool";const icon=document.createElement("img");icon.src="/logos/"+file;icon.alt=name;chip.append(icon);floats.append(chip);}
  hero.insertBefore(floats,hero.querySelector(".hero-inner"));
  const ticker=document.createElement("div");ticker.className="hero-ticker";ticker.setAttribute("aria-hidden","true");const part="GRAPHIC DESIGN  ✳  3D VISUALS  ✳  FORM & FUNCTION  ✳  VISUAL STORYTELLING  ✳  ";ticker.innerHTML="<span>"+part.repeat(4)+"</span>";hero.insertBefore(ticker,hero.querySelector(".hero-foot"));
}
if(!motionReduced&&window.matchMedia("(pointer:fine)").matches){const glow=document.createElement("div");glow.className="ambient-glow";glow.setAttribute("aria-hidden","true");document.body.append(glow);let pointerFrame=0;window.addEventListener("pointermove",event=>{const x=event.clientX,y=event.clientY;if(pointerFrame)cancelAnimationFrame(pointerFrame);pointerFrame=requestAnimationFrame(()=>{glow.style.transform="translate("+(x-180)+"px,"+(y-180)+"px)";});},{passive:true});}
