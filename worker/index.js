const reply = (data, status=200) => new Response(JSON.stringify(data), {status, headers: {"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const defaults = {role:"Professional Graphic Designer",intro:"I shape ideas into visual experiences with clarity, character and depth.",about:"I'm Abdur Rahman Arafat, a professional graphic designer with 4 years of experience and more than 20 completed projects. I work across visual design and 3D, creating thoughtful work for brands, spaces and digital experiences.",experience:"4",projects_count:"20+",about_visible:"1",skills_visible:"1",work_visible:"1",contact_visible:"1",contact_heading:"Let's create something memorable."};
const settingKeys = new Set(Object.keys(defaults));
const clean = (v,max=500) => String(v??"").trim().slice(0,max);
const sameOrigin = req => !req.headers.get("origin") || req.headers.get("origin")===new URL(req.url).origin;
async function isOwner(req,env){
  const id=req.headers.get("oai-authenticated-user-id");
  const email=req.headers.get("oai-authenticated-user-email");
  return !!id && !!email && !!env.OWNER_EMAIL && email.toLowerCase()===env.OWNER_EMAIL.toLowerCase();
}
async function settings(env){const r=await env.DB.prepare("SELECT key,value FROM settings").all();return {...defaults,...Object.fromEntries((r.results||[]).map(x=>[x.key,x.value]))};}
async function projects(env,all=false){const q="SELECT id,title,category,description,tools,image_key,active,created_at FROM projects "+(all?"":"WHERE active=1 ")+"ORDER BY created_at DESC";const r=await env.DB.prepare(q).all();return (r.results||[]).map(x=>({...x,image_url:x.image_key?"/media/"+encodeURIComponent(x.id):null}));}
export default {async fetch(req,env){
  try{
    const path=new URL(req.url).pathname,method=req.method;
    if(path==="/"||path==="/admin"||/^\/projects\/[a-f0-9-]+$/.test(path))return new Response(path==="/"?SITE_HTML:path==="/admin"?ADMIN_HTML:PROJECT_HTML,{headers:{"content-type":"text/html; charset=utf-8"}});
    if(path==="/site.css"||path==="/site.js"||path==="/admin.js"||path==="/project.js")return new Response(path==="/site.css"?SITE_CSS:path==="/site.js"?SITE_JS:path==="/admin.js"?ADMIN_JS:PROJECT_JS,{headers:{"content-type":path.endsWith(".css")?"text/css":"text/javascript","cache-control":"public, max-age=300"}});
    if(path==="/portrait.jpg")return new Response(Uint8Array.from(atob(PORTRAIT_BASE64),c=>c.charCodeAt(0)),{headers:{"content-type":"image/jpeg","cache-control":"public, max-age=86400"}});
    if(path==="/portrait-clear.png")return new Response(Uint8Array.from(atob(PORTRAIT_CLEAR_BASE64),c=>c.charCodeAt(0)),{headers:{"content-type":"image/png","cache-control":"public, max-age=86400","x-content-type-options":"nosniff"}});
    if(/^\/logos\/[a-z]+\.(svg|png)$/.test(path)){const name=path.slice(7),asset=LOGO_ASSETS[name];if(!asset)return new Response("Not found",{status:404});return new Response(Uint8Array.from(atob(asset),c=>c.charCodeAt(0)),{headers:{"content-type":name.endsWith(".svg")?"image/svg+xml":"image/png","cache-control":"public, max-age=86400","x-content-type-options":"nosniff"}});}
    if(path.startsWith("/media/")&&method==="GET"){const id=decodeURIComponent(path.slice(7));const row=await env.DB.prepare("SELECT image_key,active FROM projects WHERE id=?").bind(id).first();if(!row?.image_key||(!row.active&&!(await isOwner(req,env))))return new Response("Not found",{status:404});const obj=await env.BUCKET.get(row.image_key);if(!obj)return new Response("Not found",{status:404});const h=new Headers();obj.writeHttpMetadata(h);h.set("etag",obj.httpEtag);return new Response(obj.body,{headers:h});}
    if(path==="/api/content"&&method==="GET")return reply({settings:await settings(env),projects:await projects(env)});
    const projectPath=path.match(/^\/api\/project\/([a-f0-9-]+)$/);
    if(projectPath&&method==="GET"){const r=await env.DB.prepare("SELECT id,title,category,description,tools,image_key,active,created_at FROM projects WHERE id=? AND active=1").bind(projectPath[1]).first();return r?reply({project:{...r,image_url:r.image_key?"/media/"+encodeURIComponent(r.id):null}}):reply({error:"Project not found"},404);}
    if(path==="/api/contact"&&method==="POST"){
      if(!sameOrigin(req))return reply({error:"Invalid origin"},403);
      const b=await req.json(),name=clean(b.name,100),email=clean(b.email,200),message=clean(b.message,2000);
      if(!name||!/^\S+@\S+\.\S+$/.test(email)||message.length<10)return reply({error:"Enter a name, valid email and message of at least 10 characters."},400);
      await env.DB.prepare("INSERT INTO messages(id,name,email,message,created_at) VALUES(?,?,?,?,?)").bind(crypto.randomUUID(),name,email,message,new Date().toISOString()).run();return reply({ok:true});
    }
    if(path.startsWith("/api/admin")){
      if(!(await isOwner(req,env)))return reply({error:"Sign in as the site owner.",sign_in:"/signin-with-chatgpt?return_to=%2Fadmin"},401);
      if(method!=="GET"&&!sameOrigin(req))return reply({error:"Invalid origin"},403);
      if(path==="/api/admin"&&method==="GET"){const m=await env.DB.prepare("SELECT id,name,email,message,created_at FROM messages ORDER BY created_at DESC LIMIT 100").all();return reply({settings:await settings(env),projects:await projects(env,true),messages:m.results||[]});}
      if(path==="/api/admin/settings"&&method==="PUT"){const b=await req.json();for(const [k,v] of Object.entries(b))if(settingKeys.has(k))await env.DB.prepare("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(k,clean(v,k==="about"?1500:500)).run();return reply({ok:true});}
      if(path==="/api/admin/projects"&&method==="POST"){
        const f=await req.formData(),title=clean(f.get("title"),160),category=clean(f.get("category"),80),description=clean(f.get("description"),1500),tools=clean(f.get("tools"),200),file=f.get("image");
        if(!title)return reply({error:"Project title is required."},400);
        if(!(file instanceof File)||!file.size||file.size>8*1024*1024||!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type))return reply({error:"Choose a JPG, PNG, WebP or GIF image up to 8 MB."},400);
        const id=crypto.randomUUID(),key="projects/"+id;await env.BUCKET.put(key,file.stream(),{httpMetadata:{contentType:file.type}});
        await env.DB.prepare("INSERT INTO projects(id,title,category,description,tools,image_key,active,created_at) VALUES(?,?,?,?,?,?,1,?)").bind(id,title,category,description,tools,key,new Date().toISOString()).run();return reply({ok:true,id},201);
      }
      const p=path.match(/^\/api\/admin\/projects\/([a-f0-9-]+)$/);
      if(p&&method==="PATCH"){const b=await req.json(),r=await env.DB.prepare("SELECT * FROM projects WHERE id=?").bind(p[1]).first();if(!r)return reply({error:"Project not found."},404);const title=b.title===undefined?r.title:clean(b.title,160);if(!title)return reply({error:"Project title is required."},400);await env.DB.prepare("UPDATE projects SET title=?,category=?,description=?,tools=?,active=? WHERE id=?").bind(title,b.category===undefined?r.category:clean(b.category,80),b.description===undefined?r.description:clean(b.description,1500),b.tools===undefined?r.tools:clean(b.tools,200),b.active===undefined?r.active:b.active?1:0,p[1]).run();return reply({ok:true});}
      if(p&&method==="DELETE"){const r=await env.DB.prepare("SELECT image_key FROM projects WHERE id=?").bind(p[1]).first();if(!r)return reply({error:"Project not found."},404);await env.DB.prepare("DELETE FROM projects WHERE id=?").bind(p[1]).run();if(r.image_key)await env.BUCKET.delete(r.image_key);return reply({ok:true});}
      const m=path.match(/^\/api\/admin\/messages\/([a-f0-9-]+)$/);if(m&&method==="DELETE"){await env.DB.prepare("DELETE FROM messages WHERE id=?").bind(m[1]).run();return reply({ok:true});}
    }
    return new Response("Not found",{status:404});
  }catch(e){return reply({error:"Something went wrong. Please try again."},500);}
}};
