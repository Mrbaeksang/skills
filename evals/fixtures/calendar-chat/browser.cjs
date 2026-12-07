// Optional local browser control for hosts with playwright-core and Chromium.
const { chromium } = require('playwright-core');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function run(build, request, buttons) {
  if (!['A', 'B'].includes(build) || !request) {
    throw new Error('Usage: node browser.cjs A|B REQUEST [BUTTON ...]');
  }
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN,
    chromiumSandbox: true,
  });
  try {
    const page = await browser.newPage();
    const url = pathToFileURL(path.join(__dirname, 'index.html'));
    url.searchParams.set('build', build);
    await page.goto(url.href);
    await page.getByRole('textbox', { name: '메시지' }).fill(request);
    for (const name of buttons) {
      await page.getByRole('button', { name, exact: true }).click({ timeout: 3000 });
      console.log(JSON.stringify({ build, clicked: name, screen: await page.locator('body').innerText() }));
    }
  } finally {
    await browser.close();
  }
}
run(process.argv[2], process.argv[3], process.argv.slice(4)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
