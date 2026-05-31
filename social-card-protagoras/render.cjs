const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const outDir = path.join(__dirname, 'output');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

  const browser = await chromium.launch({
    executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();

  const htmlPath = 'file://' + path.join(__dirname, 'index.html');
  await page.goto(htmlPath, { waitUntil: 'networkidle' });

  // Wait for fonts + WebGL canvas to render and freeze
  await page.waitForTimeout(3500);

  const targets = [
    ['#xhs-01', 'xhs-01-cover.png'],
    ['#xhs-02', 'xhs-02-reading.png'],
    ['#xhs-03', 'xhs-03-psychology.png'],
    ['#xhs-04', 'xhs-04-decision.png'],
    ['#xhs-05', 'xhs-05-action.png'],
  ];

  for (const [selector, filename] of targets) {
    const el = await page.$(selector);
    if (!el) { console.error(`NOT FOUND: ${selector}`); continue; }
    await el.screenshot({ path: path.join(outDir, filename) });
    console.log(`✓ ${filename}  1080×1440`);
  }

  await browser.close();
  console.log('\nDone → output/');
})();
