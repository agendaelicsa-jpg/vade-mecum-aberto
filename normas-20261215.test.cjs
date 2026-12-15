const {test}=require("node:test");
const assert=require("node:assert/strict");
const art=(sigla,n)=>require("./dados/"+sigla+".json").artigos.find(a=>a.numero===n);
test("valores e transcrições de licitações mantêm a fonte",()=>{
 const a=art("LICIT","75");
 for(const [r,v] of [["I ","130.984,20"],["II ","65.492,11"]]){
  const d=a.dispositivos.find(d=>d.texto.startsWith(r));
  assert.ok(d.notas.some(n=>n.nota.includes(v)&&n.fonte.endsWith("/d12807.htm")));
 }
 const b=art("LICIT","178");
 assert.equal(b.dispositivos.length,35);
 assert.ok(b.dispositivos[0].notas.some(n=>n.fonte.endsWith("/del2848compilado.htm")));
});
test("improbidade e LRF trazem ressalva sem misturar o texto legal",()=>{
 const d=art("LIA","12").dispositivos.find(d=>d.texto.startsWith("§ 10 "));
 assert.ok(d.notas.some(n=>n.nota.includes("inconstitucional")&&n.fonte.includes("incidente=6475588")));
 const a=art("LRF","41-A");
 assert.match(a.dispositivos[0].texto,/A partir de 1º de janeiro de 2027/);
 assert.ok(a.dispositivos.every(d=>d.notas.some(n=>n.nota.includes("01/01/2027")&&n.fonte.endsWith("/lcp101.htm"))));
});
