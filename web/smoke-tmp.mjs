import { chromium } from "@playwright/test";
const b = await chromium.launch(); const p = await b.newPage(); const errs=[];
p.on("console", m => { if (/Content Security Policy/i.test(m.text())) errs.push(m.text().slice(0,140)); });
p.on("pageerror", e => errs.push("pageerror "+e.message.slice(0,100)));
for (const u of ["/","/viajometro/joao-pessoa-pb","/guia/zeno"]) await p.goto("http://localhost:3103"+u,{waitUntil:"networkidle"});
console.log("dev violations:", errs.length, errs.slice(0,3)); await b.close();
