import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import path from 'node:path';
export async function classroom(url) {
  const dependencies=createRequire(path.resolve(process.env.CAMERA_TEST_DEPS,'package.json'));
  const { chromium }=dependencies('playwright-core');
  const browser=await chromium.launch({...(process.env.CAMERA_TEST_BUNDLED ? {} : {channel:'chrome'}),headless:true,timeout:30000});
  try{
    const page=await browser.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);
    // Since 1.5.13 a retained station opens directly and the practice lab is entered from the top bar.
    await page.locator('#top-practice').waitFor();
    assert.equal(await page.locator('#entry-choice').isHidden(),true);
    assert.ok((await page.locator('#step-title').textContent()).trim());
    await page.locator('#top-practice').click();
    await page.waitForFunction(()=>document.querySelector('#entry-title')?.textContent==='ISP 图像调试实验室');
    const scenes=page.locator('#practice-scenes button');
    assert.equal(await scenes.count(),7);
    for(const item of await scenes.all()){
      await item.click();
      assert.equal(await item.getAttribute('aria-pressed'),'true');
    }
    await page.waitForTimeout(1500);
    // The linear ISP lab must paint its before/after images, not only expose controls.
    const painted=await page.evaluate(()=>[...document.querySelectorAll('canvas')].filter(c=>c.getBoundingClientRect().width>0).map(c=>{
      const off=document.createElement('canvas');off.width=32;off.height=32;const g=off.getContext('2d');g.drawImage(c,0,0,32,32);const d=g.getImageData(0,0,32,32).data;const set=new Set();for(let i=0;i<d.length;i+=4)set.add((d[i]>>3)+','+(d[i+1]>>3)+','+(d[i+2]>>3));return set.size;}));
    assert.ok(painted.filter(colors=>colors>=32).length>=2,`expected painted lab images, got ${JSON.stringify(painted)}`);
    assert.equal(await page.locator('#practice-lab-controls input[type=range]').count(),10);
    for(const mode of ['practice-mode-gamma','practice-mode-lab']){
      await page.locator('#'+mode).click();
      assert.equal(await page.locator('#'+mode).getAttribute('aria-pressed'),'true');
    }
    await page.locator('#entry-continue').click();
    await page.waitForFunction(()=>document.querySelector('#entry-choice')?.hidden===true);
    assert.ok((await page.locator('#step-title').textContent()).trim());
    assert.deepEqual(errors,[]);
    console.log('Verified direct station resume, ISP lab with seven scenes and painted before/after images, both practice modes and return to original station');
  }finally{await browser.close();}
}
