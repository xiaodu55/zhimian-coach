/**
 * 生成提报用的项目封面（1200×630）与 ICON（512×512）。
 * 为什么要：知乎提报表单有「项目 ICON」和「点击或拖拽上传封面」两个必填视觉位，
 * 作品页第一眼就是它们，空着会显得没做完。
 *
 * 用法：node scripts/demo/make-cover.mjs
 * 输出：docs/submit-cover.png、docs/submit-icon.png
 */
import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'docs');

function findChromium() {
  const dir = path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright');
  const dirs = fs.readdirSync(dir).filter((d) => d.startsWith('chromium-')).sort().reverse();
  for (const d of dirs) {
    for (const rel of ['chrome-win/chrome.exe', 'chrome-win64/chrome.exe']) {
      const p = path.join(dir, d, rel);
      if (fs.existsSync(p)) return p;
    }
  }
  throw new Error('找不到本机 chromium');
}

const cover = `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:1200px;height:630px;font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;
       background:radial-gradient(900px 520px at 88% -12%, #dbe9ff 0%, transparent 60%),
                  linear-gradient(126deg,#f7fbff 0%,#ffffff 52%,#eef5ff 100%);
       color:#191b1f;display:flex;flex-direction:column;justify-content:center;padding:0 74px;position:relative;overflow:hidden}
  .glow{position:absolute;width:520px;height:520px;border-radius:50%;right:-150px;top:-190px;background:#e2eeff;opacity:.75}
  .badge{display:inline-flex;align-items:center;gap:8px;background:#e8f1ff;color:#0066ff;font-size:19px;font-weight:700;
         padding:8px 16px;border-radius:8px;letter-spacing:.2px}
  h1{font-size:92px;font-weight:800;letter-spacing:-3px;margin:26px 0 14px;line-height:1.1}
  h1 span{color:#0066ff}
  .sub{font-size:27px;color:#4a5361;line-height:1.55;max-width:830px}
  .tags{display:flex;gap:14px;margin-top:34px;flex-wrap:wrap}
  .tag{font-size:20px;color:#364152;background:#fff;border:1px solid #d8e4f5;border-radius:8px;padding:9px 16px}
  .num{position:absolute;right:74px;bottom:58px;text-align:right}
  .num b{display:block;font-size:64px;font-weight:800;color:#0066ff;letter-spacing:-2px;line-height:1}
  .num i{font-style:normal;font-size:19px;color:#767d8a}
</style></head><body>
  <div class="glow"></div>
  <span class="badge">知乎黑客松 S3 · AI × 知识与探索</span>
  <h1>知面<span>陪练</span></h1>
  <p class="sub">把知乎真实高赞语料做成面试与答辩的陪练官：<br/>先拆逻辑，再开口，接着被评委顺着你的回答往下追。</p>
  <div class="tags">
    <span class="tag">🔒 数据只在你浏览器里</span>
    <span class="tag">📚 每条结论可点回知乎原答</span>
    <span class="tag">🎯 92 道真题 · 7 个题单</span>
  </div>
  <div class="num"><b>316</b><i>张知乎观点卡</i></div>
</body></html>`;

const icon = `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:512px;height:512px;display:flex;align-items:center;justify-content:center;
       background:linear-gradient(135deg,#0066ff 0%,#2b8cff 55%,#5aa9ff 100%);
       font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;position:relative;overflow:hidden}
  .ring{position:absolute;width:430px;height:430px;border:2px solid rgba(255,255,255,.22);border-radius:50%}
  .ring2{position:absolute;width:300px;height:300px;border:2px solid rgba(255,255,255,.16);border-radius:50%}
  .mark{color:#fff;font-size:196px;font-weight:800;letter-spacing:-10px;line-height:1;z-index:2;text-shadow:0 8px 24px rgba(0,40,120,.28)}
  .dot{position:absolute;width:18px;height:18px;background:#fff;border-radius:50%;right:96px;top:120px;opacity:.9}
</style></head><body>
  <div class="ring"></div><div class="ring2"></div><div class="dot"></div>
  <div class="mark">知面</div>
</body></html>`;

const browser = await chromium.launch({ executablePath: findChromium() });

async function render(html, width, height, file) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: file, type: 'png' });
  await page.close();
  console.log(`  ${path.relative(ROOT, file)}  ${width}×${height}`);
}

await render(cover, 1200, 630, path.join(OUT, 'submit-cover.png'));
await render(icon, 512, 512, path.join(OUT, 'submit-icon.png'));
await browser.close();
