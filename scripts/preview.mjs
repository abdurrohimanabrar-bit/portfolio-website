import http from "node:http";
import worker from "../dist/server/index.js";
const DB={prepare(){return {bind(){return this},async all(){return {results:[]}},async first(){return null},async run(){return {success:true}}}}};
const env={DB,BUCKET:{async get(){return null}},OWNER_EMAIL:"preview@example.com"};
http.createServer(async(req,res)=>{
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  const request=new Request("http://127.0.0.1:4173"+req.url,{method:req.method,headers:req.headers,body:["GET","HEAD"].includes(req.method)?undefined:Buffer.concat(chunks)});
  const response=await worker.fetch(request,env);
  res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
}).listen(4173,"127.0.0.1",()=>console.log("Local URL: http://127.0.0.1:4173"));
