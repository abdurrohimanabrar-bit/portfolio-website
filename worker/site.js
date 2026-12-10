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
loadContent();
byId("contact-form").addEventListener("submit",async e=>{
  e.preventDefault();const form=e.currentTarget,status=byId("contact-status"),button=form.querySelector("button");
  button.disabled=true;status.textContent="Sending...";
  try{
    const data=Object.fromEntries(new FormData(form));const res=await fetch("/api/contact",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data)});const result=await res.json();
    if(!res.ok)throw Error(result.error||"Could not send your message.");
    form.reset();status.textContent="Thanks! Your message has been sent.";
  }catch(err){status.textContent=err.message;}finally{button.disabled=false;}
});
