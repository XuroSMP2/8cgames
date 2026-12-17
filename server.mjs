// Eigenständiger Server für Fly.io (oder jeden anderen Node-Host): liefert die Seiten aus und betreibt die API.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';

process.env.STORAGE_DIR||='./data'; // Dateispeicher; auf Fly liegt er auf dem Volume unter /data
const ROOT=path.dirname(fileURLToPath(import.meta.url));
const PORT=+process.env.PORT||8080;
if(!process.env.ADMIN_PASSWORD)console.warn('Hinweis: ADMIN_PASSWORD ist nicht gesetzt, der Admin-Login ist deaktiviert.');
const api=(await import('./netlify/functions/api.mjs')).default;

const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json','.ico':'image/x-icon','.svg':'image/svg+xml'};
const TEXT=new Set(['.html','.js','.mjs','.css','.webmanifest','.svg']);
// Nur diese Dateien sind öffentlich: Seiten im Hauptordner sowie js/ und shared/
const allowed=rel=>{const ext=path.extname(rel);if(!TYPES[ext])return false;const parts=rel.split('/');
 if(parts.some(x=>!x||x.startsWith('.')))return false;return parts.length==1?ext!='.mjs':['js','shared'].includes(parts[0])};
const cache=new Map();

// Alle API-Anfragen laufen nacheinander. So kann kein Lese-Ändern-Schreiben-Ablauf mit einem anderen kollidieren.
let chain=Promise.resolve();
const serial=fn=>{const p=chain.then(fn,fn);chain=p.catch(()=>{});return p};

async function handleApi(req,res){
 const chunks=[];let size=0;for await(const c of req){size+=c.length;if(size>1e6){res.writeHead(413);return res.end()}chunks.push(c)}
 const headers=new Headers();for(const[k,v]of Object.entries(req.headers))if(typeof v=='string')headers.set(k,v);
 const hasBody=!['GET','HEAD','DELETE'].includes(req.method);
 const r=await serial(()=>api(new Request('http://'+(req.headers.host||'localhost')+req.url,{method:req.method,headers,body:hasBody?Buffer.concat(chunks):undefined})));
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}

function serveFile(req,res,url){
 let rel=decodeURIComponent(url.pathname);if(rel=='/')rel='/index.html';if(rel=='/admin')rel='/admin.html';
 rel=path.posix.normalize(rel).replace(/^\/+/,'');
 const file=path.join(ROOT,rel);
 if(!allowed(rel)||!file.startsWith(ROOT+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404,{'content-type':'text/plain; charset=utf-8'});return res.end('Nicht gefunden')}
 const ext=path.extname(rel),st=fs.statSync(file);
 const h={'content-type':TYPES[ext],'cache-control':rel=='sw.js'||ext=='.html'?'no-cache':'public, max-age=300'};
 let body=cache.get(file);if(!body||body.t!=st.mtimeMs){const raw=fs.readFileSync(file);body={t:st.mtimeMs,raw,gz:TEXT.has(ext)?zlib.gzipSync(raw):null};cache.set(file,body)}
 if(body.gz&&/\bgzip\b/.test(req.headers['accept-encoding']||'')){h['content-encoding']='gzip';h.vary='accept-encoding';res.writeHead(200,h);return res.end(req.method=='HEAD'?undefined:body.gz)}
 res.writeHead(200,h);res.end(req.method=='HEAD'?undefined:body.raw)}

const server=http.createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://x');
  if(url.pathname=='/healthz'){res.writeHead(200,{'content-type':'text/plain'});return res.end('ok')}
  if(url.pathname.startsWith('/api/'))return await handleApi(req,res);
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
  serveFile(req,res,url)}
 catch(e){console.error(e);if(!res.headersSent)res.writeHead(500,{'content-type':'text/plain'});res.end('Serverfehler')}});
server.listen(PORT,'0.0.0.0',()=>console.log('8cgames läuft auf Port '+PORT+', Daten in '+path.resolve(process.env.STORAGE_DIR)));
for(const sig of['SIGTERM','SIGINT'])process.on(sig,()=>server.close(()=>process.exit(0)));
