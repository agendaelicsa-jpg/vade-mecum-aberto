const { test }=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {execFileSync}=require("node:child_process");
const catalog=require("./dados/catalogo.json");
const fields=(x,k)=>assert.deepEqual(Object.keys(x).sort(),k.sort());
test("o acervo só contém texto legal, fonte e notas datadas da edição",()=>{
  fields(catalog,["edicao","normas"]);
  assert.match(catalog.edicao,/^\d{4}-\d{2}-\d{2}$/);
  assert.ok(Array.isArray(catalog.normas));
  assert.equal(new Set(catalog.normas.map(x=>x.sigla)).size,catalog.normas.length);
  const src=u=>assert.match(new URL(u).hostname,/(?:^|\.)(?:gov\.br|leg\.br|jus\.br)$/);
  for(const m of catalog.normas){
    fields(m,["sigla","nome","norma","fonte","consultado_em","recorte","total"]);
    assert.match(m.sigla,/^[A-Z0-9]{2,20}$/);
    assert.match(m.consultado_em,/^\d{4}-\d{2}-\d{2}$/);
    src(m.fonte);
    const l=require("./dados/"+m.sigla+".json");
    fields(l,["sigla","nome","norma","fonte","consultado_em","artigos"]);
    assert.equal(m.total,l.artigos.length);
    assert.equal(new Set(l.artigos.map(a=>a.numero)).size,m.total);
    for(const a of l.artigos){
      fields(a,["numero","dispositivos"]);
      assert.match(a.numero,/^\d[\d.]*[A-Z0-9-]*$/);
      assert.ok(a.dispositivos.length);
      for(const d of a.dispositivos){
        fields(d,["texto","notas"]);
        assert.ok(d.texto.trim());
        for(const n of d.notas){fields(n,["nota","fonte"]);assert.ok(n.nota.trim());if(n.fonte)src(n.fonte)}
      }
    }
  }
});
test("sem rastreadores nem APIs da plataforma no leitor",()=>{
 const html=fs.readFileSync("index.html","utf8");
 const js=fs.readFileSync("app.js","utf8");
 assert.doesNotMatch(html, /<script[^>]+src=["']https?:/i);
 assert.doesNotMatch(js, /https?:\/\/|\/api\/|analytics|sendBeacon/);
 execFileSync(process.execPath,["--check","app.js"]);
});
test("CTB 282-A separa a redação atual da futura nesta edição",()=>{
 if(!catalog.normas.some(n=>n.sigla==="CTB")) return;
 const {artigos}=require("./dados/CTB.json");
 const a=artigos.find(item=>item.numero==="282-A");
 assert.match(a.dispositivos[0].texto,/a opção de notificação/);
 assert.match(a.dispositivos[0].notas.at(-1).nota,/01\/01\/2027/);
 assert.match(a.dispositivos.find(d=>d.texto==="§ 5º").notas[0].nota,/Ainda não vigente/);
});
