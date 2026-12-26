import {chromium} from '@playwright/test'
import {mkdir} from 'node:fs/promises'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
page.on('pageerror',e=>console.log(e.message))
await page.goto('http://127.0.0.1:4173/');await page.waitForSelector('.globe-zone[data-renderer="webgl"]',{timeout:30000});await page.waitForTimeout(1800)
await mkdir('.cache',{recursive:true});await page.screenshot({path:'.cache/desktop.png'});console.log(await page.locator('h1').innerText(),await page.locator('footer').innerText())
await page.setViewportSize({width:390,height:844});await page.waitForTimeout(800);await page.screenshot({path:'.cache/mobile.png'})
await browser.close()
