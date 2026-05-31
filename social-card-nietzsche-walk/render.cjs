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

  // Wait for fonts and lucide icons
  await page.waitForTimeout(2000);

  const targets = [
    ['#xhs-01', 'xhs-01-cover.png',        1080, 1440],
    ['#xhs-02', 'xhs-02-brain-science.png', 1080, 1440],
    ['#xhs-03', 'xhs-03-decision.png',      1080, 1440],
    ['#xhs-04', 'xhs-04-action.png',        1080, 1440],
  ];

  for (const [selector, filename, w, h] of targets) {
    const el = await page.$(selector);
    if (!el) { console.error(`NOT FOUND: ${selector}`); continue; }
    await el.screenshot({ path: path.join(outDir, filename) });
    console.log(`✓ ${filename}  ${w}×${h}`);
  }

  await browser.close();
  console.log('\nDone → output/');
})();
