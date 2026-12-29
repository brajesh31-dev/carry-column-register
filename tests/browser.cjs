const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/carry-column-register/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  assert.equal((await p.goto(url)).status(),200);
  const read=id=>p.locator("#"+id).textContent();
  const value=id=>p.locator("#"+id).inputValue();
  const click=async id=>{
    if(width<=390)await p.locator("#"+id).tap();
    else await p.locator("#"+id).click();
  };
  await p.waitForFunction(()=>document.getElementById("rows").children.length===6);
  const row=(prefix,key)=>p.locator("#"+prefix+"rows tr[data-row="+key+"] td").allTextContents();
  assert.equal(await read("applied-receipt"),"987 + 76 = 1063 · base 10");
  assert.deepEqual(await row("","digit"),["1","0","6","3"]);
  assert.deepEqual(await row("","input"),["1","1","1","0"]);
  assert.deepEqual(await row("","output"),["0","1","1","1"]);
  assert.equal(await read("decimal-receipt"),"Decimal: 987 + 76 = 1063");
  await click("preset-1");
  assert.deepEqual(await row("draft-","digit"),["1","0","0","0","0"]);
  assert.deepEqual(await row("","digit"),["1","0","6","3"]);
  await click("apply");assert.equal(await read("history"),"1");
  assert.equal(await read("applied-receipt"),"1111 + 1 = 10000 · base 2");
  await click("undo");assert.equal(await read("applied-receipt"),"987 + 76 = 1063 · base 10");
  await click("preset-2");await click("apply");
  assert.deepEqual(await row("","digit"),["1","F","F","F","E"]);
  assert.equal(await read("decimal-receipt"),"Decimal: 65535 + 65535 = 131070");
  assert.equal(await p.locator("#heading th[data-place]").count(),5);
  await p.locator("#base").selectOption("2");
  assert.equal(await value("a"),"FFFF");
  assert.equal(await read("draft-receipt"),"Invalid draft");
  assert.ok(await p.locator("#apply").isDisabled());
  await click("preset-3");await click("apply");
  assert.deepEqual(await row("","digit"),["0"]);
  await p.locator("#a").focus();await p.keyboard.press("ControlOrMeta+a");
  await p.keyboard.type("7");
  assert.equal(await read("draft-receipt"),"7 + 0 = 7 · base 8");
  await p.locator("#a").fill("8");assert.equal(await read("draft-receipt"),"Invalid draft");
  await click("reset");assert.equal(await read("history"),"0");
  assert.deepEqual(await row("","digit"),["1","0","6","3"]);
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth,
    table:document.querySelector(".tablewrap").clientWidth,
    tableScroll:document.querySelector(".tablewrap").scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  if(width===320)assert.ok(layout.tableScroll>layout.table);
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
