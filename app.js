"use strict";
const $=id=>document.getElementById(id), key="vade-aberto-v1";
const fold=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const date=s=>/^\d{4}-\d{2}-\d{2}$/.test(s??"")?s.split("-").reverse().join("/"):s||"sem data";
const safe=u=>{try{const x=new URL(u);return x.protocol==="https:"?x.href:""}catch{return ""}};
const node=(tag,text="",klass="")=>{const el=document.createElement(tag);el.textContent=text;if(klass)el.className=klass;return el};
const pretty=(n)=>"Art. "+n;
const ref=(sigla,n)=>"#"+encodeURIComponent(sigla)+"/"+encodeURIComponent(n);
let db=[],cache=new Map(), current=null, article=null, amount=35, stamp=0, reading=false;
let prefs={tema:"claro",favoritos:[]};
function clean(v){return {tema:v?.tema==="escuro"?"escuro":"claro",favoritos:[...new Set(Array.isArray(v?.favoritos)?v.favoritos.filter(x=>typeof x==="string"&&/^#[A-Z0-9-]{2,25}\/[0-9.A-Z-]{1,18}$/.test(x)):[])].slice(0,500)}}
try{prefs=clean(JSON.parse(localStorage.getItem(key)||"{}"))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(prefs));return true}catch{$("estado").textContent="O navegador não permitiu salvar. Use Exportar para guardar esta sessão.";return false}}
function theme(){document.documentElement.dataset.tema=prefs.tema;$("tema").textContent=prefs.tema==="escuro"?"Tema claro":"Tema escuro"}
function favs(){const box=$("favoritos");box.replaceChildren();for(const id of prefs.favoritos){const p=id.slice(1).split("/");const a=node("a",p[0]+" · "+pretty(decodeURIComponent(p[1])));a.href=id;box.append(a)}if(!box.firstChild)box.append(node("p","Nenhum artigo salvo.","miudo"))}
function index(){if(!current)return;const token=fold($("busca").value).trim();const arr=current.artigos.filter(a=>!token || (/^(?:art\.?\s*)?\d+[.0-9-]*[a-z]?$/i.test(token)?fold(a.numero).replaceAll(".","").startsWith(token.replace(/^art\.?\s*/,"").replaceAll(".","")):fold(a.numero).includes(token)||a.dispositivos.some(d=>fold(d.texto).includes(token))));$("resultado").textContent=arr.length+" artigo(s)"+(token?" encontrado(s)":" nesta norma");const box=$("indice");box.replaceChildren();for(const a of arr.slice(0,amount)){const link=node("a",pretty(a.numero));link.href=ref(current.sigla,a.numero);if(a===article)link.setAttribute("aria-current","true");box.append(link)}$("mais").hidden=arr.length<=amount}
function render(){const a=article,l=current; $("diploma").textContent=l.norma;$("titulo").textContent=l.sigla+" · "+pretty(a.numero);
const entry=db.find(x=>x.sigla===l.sigla);
$("frescor").textContent="Fonte consultada em "+date(l.consultado_em)+". "+(entry?.recorte||"");
$("fonte").href=safe(l.fonte);$("fonte").hidden=!safe(l.fonte);
const area=$("artigo");area.replaceChildren();for(const d of a.dispositivos){area.append(node("p",d.texto));for(const n of d.notas){const b=node("aside",n.nota,"nota");b.setAttribute("role","note");const u=safe(n.fonte);if(u){const link=node("a","Fonte da nota ↗");link.href=u;link.target="_blank";link.rel="noopener noreferrer";b.append(link)}area.append(b)}}
$("favoritar").disabled=$("compartilhar").disabled=false;
const saved=prefs.favoritos.includes(ref(l.sigla,a.numero));$("favoritar").textContent=saved?"Remover favorito":"Salvar artigo";$("favoritar").setAttribute("aria-pressed",String(saved));
const i=l.artigos.indexOf(a);$("anterior").disabled=i<=0;$("proximo").disabled=i>=l.artigos.length-1;index();
if(reading){$("leitura").focus({preventScroll:true});$("leitura").scrollIntoView({block:"start"});reading=false}}
async function go(){const token=++stamp;let k,n;try{[k,n]=location.hash.slice(1).split("/").map(decodeURIComponent)}catch{};const hit=db.find(x=>x.sigla===k)||db[0];if(!hit)return;
$("estado").textContent="Carregando...";
try{let l=cache.get(hit.sigla);if(!l){const r=await fetch("dados/"+hit.sigla+".json");if(!r.ok)throw Error();l=await r.json();cache.set(hit.sigla,l)}if(token!==stamp)return;
if(current?.sigla!==l.sigla){$("busca").value="";amount=35}
current=l;article=l.artigos.find(a=>a.numero===n)||l.artigos[0];$("norma").value=l.sigla;render();$("estado").textContent=n&&article.numero!==n?"Esse artigo não foi encontrado. Mostrando o primeiro da norma.":"";
}catch{if(token===stamp)$("estado").textContent="Não foi possível carregar a norma. Tente recarregar a página."}}
function jump(n){if(!n)return;const h=ref(current.sigla,n);if(h===location.hash){$("leitura").focus();return}reading=true;location.hash=h}
$("tema").onclick=()=>{prefs.tema=prefs.tema==="escuro"?"claro":"escuro";theme();save()};
$("norma").onchange=()=>{location.hash=$("norma").value};
$("busca").oninput=()=>{amount=35;index()};
$("indice").onclick=$("favoritos").onclick=e=>{if(e.target.closest("a"))reading=true};
$("mais").onclick=()=>{amount+=35;index()};
$("anterior").onclick=()=>jump(current.artigos[current.artigos.indexOf(article)-1]?.numero);
$("proximo").onclick=()=>jump(current.artigos[current.artigos.indexOf(article)+1]?.numero);
$("favoritar").onclick=()=>{const k=ref(current.sigla,article.numero);prefs.favoritos=prefs.favoritos.includes(k)?prefs.favoritos.filter(x=>x!==k):[...prefs.favoritos,k].slice(-500);render();favs();save()};
$("compartilhar").onclick=async()=>{const u=new URL(ref(current.sigla,article.numero),location.href).href;try{await navigator.clipboard.writeText(u);$("estado").textContent="Link copiado."}catch{const field=node("input");field.value=u;field.readOnly=true;field.setAttribute("aria-label","Link do artigo");$("estado").replaceChildren(field);field.select()}};
$("exportar").onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(prefs,null,2)],{type:"application/json"}));const a=node("a");a.href=u;a.download="meu-vade.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
$("importar").onclick=()=>$("arquivo").click();
$("arquivo").onchange=async()=>{try{const f=$("arquivo").files[0];if(!f)return;if(f.size>100000)throw Error();const parsed=JSON.parse(await f.text());if(!parsed||!Array.isArray(parsed.favoritos))throw Error();const v=clean(parsed);prefs=clean({tema:v.tema,favoritos:[...prefs.favoritos,...v.favoritos]});theme();favs();if(article)render();if(save())$("estado").textContent="Favoritos importados."}catch{$("estado").textContent="O arquivo não parece ser um backup deste Vade."}finally{$("arquivo").value=""}};
theme();favs();window.addEventListener("hashchange",go);
fetch("dados/catalogo.json").then(r=>{if(!r.ok)throw Error();return r.json()}).then(r=>{db=r.normas;$("edicao").textContent="Edição "+date(r.edicao);for(const l of db)$("norma").append(new Option(l.sigla+" · "+l.nome,l.sigla));return go()}).catch(()=>$("estado").textContent="Acervo indisponível. Abra pelo endereço do site ou por um servidor HTTP local.");