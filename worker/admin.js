const $=id=>document.getElementById(id);
let state={projects:[],messages:[],settings:{}};
async function api(path,options={}){const response=await fetch(path,options);const data=await response.json();if(!response.ok)throw Error(data.error||"Request failed");return data;}
function element(tag,cls,content){const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e;}
async function refresh(){
  try{state=await api("/api/admin");$("admin-auth").hidden=true;$("admin-content").hidden=false;fillSettings();renderProjects();renderMessages();}
  catch(err){$("admin-auth").hidden=false;$("admin-content").hidden=true;}
}
function fillSettings(){const form=$("settings-form");for(const [key,value] of Object.entries(state.settings)){const field=form.elements.namedItem(key);if(!field)continue;if(field.type==="checkbox")field.checked=value==="1";else field.value=value;}}
function renderProjects(){
  const list=$("admin-projects");list.replaceChildren();
  if(!state.projects.length){list.append(element("p","","No projects uploaded yet."));return;}
  for(const p of state.projects){
    const row=element("div","admin-item");
    if(p.image_url){const image=element("img");image.src=p.image_url;image.alt="";row.append(image);}
    const info=element("div","admin-item-info"),title=element("b","",p.title),meta=element("small","",(p.category||"Project")+" · "+(p.active?"Visible":"Hidden"));info.append(title,meta);
    const actions=element("div","item-actions"),label=element("label"),toggle=element("input");toggle.type="checkbox";toggle.checked=!!p.active;label.append(toggle,document.createTextNode("Visible"));toggle.addEventListener("change",async()=>{try{await api("/api/admin/projects/"+p.id,{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({active:toggle.checked})});await refresh();}catch(err){alert(err.message);toggle.checked=!toggle.checked;}});
    const edit=element("button","","Edit");edit.type="button";edit.addEventListener("click",async()=>{const title=prompt("Project title",p.title);if(title===null)return;const category=prompt("Category",p.category||"");if(category===null)return;const description=prompt("Description",p.description||"");if(description===null)return;const tools=prompt("Software used",p.tools||"");if(tools===null)return;try{await api("/api/admin/projects/"+p.id,{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({title,category,description,tools})});await refresh();}catch(err){alert(err.message);}});
    const remove=element("button","danger","Delete");remove.type="button";remove.addEventListener("click",async()=>{if(!confirm("Delete this project and its image permanently?"))return;try{await api("/api/admin/projects/"+p.id,{method:"DELETE"});await refresh();}catch(err){alert(err.message);}});
    actions.append(label,edit,remove);row.append(info,actions);list.append(row);
  }
}
function renderMessages(){
  const list=$("admin-messages");list.replaceChildren();
  if(!state.messages.length){list.append(element("p","","No messages yet."));return;}
  for(const m of state.messages){const row=element("div","admin-item message-item"),info=element("div","admin-item-info");info.append(element("b","",m.name+" · "+m.email),element("small","",new Date(m.created_at).toLocaleString()),element("p","",m.message));const actions=element("div","item-actions"),remove=element("button","danger","Delete");remove.type="button";remove.addEventListener("click",async()=>{if(!confirm("Delete this message?"))return;try{await api("/api/admin/messages/"+m.id,{method:"DELETE"});await refresh();}catch(err){alert(err.message);}});actions.append(remove);row.append(info,actions);list.append(row);}
}
document.querySelectorAll(".admin-tabs button").forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll(".admin-tabs button").forEach(b=>b.classList.toggle("active",b===button));document.querySelectorAll("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==button.dataset.tab);}));
$("settings-form").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget,status=$("settings-status"),data={};for(const key of ["role","intro","about","experience","projects_count","contact_heading"])data[key]=form.elements.namedItem(key).value;for(const key of ["about_visible","skills_visible","work_visible","contact_visible"])data[key]=form.elements.namedItem(key).checked?"1":"0";status.textContent="Saving...";try{await api("/api/admin/settings",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify(data)});status.textContent="Changes saved.";await refresh();}catch(err){status.textContent=err.message;}});
$("project-form").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget,status=$("project-status"),button=form.querySelector("button");button.disabled=true;status.textContent="Uploading...";try{await api("/api/admin/projects",{method:"POST",body:new FormData(form)});form.reset();status.textContent="Project uploaded and visible.";await refresh();}catch(err){status.textContent=err.message;}finally{button.disabled=false;}});
refresh();
