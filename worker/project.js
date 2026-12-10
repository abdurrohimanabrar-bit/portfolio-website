const id=location.pathname.split("/").pop();
const byId=name=>document.getElementById(name);
async function loadProject(){
  const response=await fetch("/api/project/"+encodeURIComponent(id));
  if(!response.ok){byId("detail-title").textContent="Project not found";return;}
  const {project:p}=await response.json();
  document.title=p.title+" — Abdur Rahman Arafat";
  byId("detail-title").textContent=p.title;
  byId("detail-category").textContent=p.category||"SELECTED WORK";
  byId("detail-description").textContent=p.description||"A project by Abdur Rahman Arafat.";
  byId("detail-date").textContent=new Date(p.created_at).toLocaleDateString(undefined,{month:"long",year:"numeric"});
  const tools=byId("detail-tools");tools.replaceChildren();
  for(const name of (p.tools||"").split(",").map(s=>s.trim()).filter(Boolean)){const tag=document.createElement("span");tag.textContent=name;tools.append(tag);}
  if(p.image_url){const img=byId("detail-cover"),viewerImage=byId("viewer-image");img.src=p.image_url;img.alt=p.title;viewerImage.src=p.image_url;viewerImage.alt=p.title;byId("detail-cover-button").hidden=false;}
}
loadProject().catch(()=>{byId("detail-title").textContent="Unable to load project";});
byId("detail-cover-button").addEventListener("click",()=>byId("image-viewer").showModal());
byId("viewer-close").addEventListener("click",()=>byId("image-viewer").close());
byId("image-viewer").addEventListener("click",e=>{if(e.target===e.currentTarget)e.currentTarget.close();});
