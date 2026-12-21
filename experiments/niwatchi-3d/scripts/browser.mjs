import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { serve } from './serve.mjs';

export async function session(fn) {
  const server = await serve();
  const url = 'http://127.0.0.1:' + server.address().port;
  const executablePath =
    process.env.CHROMIUM || ['/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync);
  let browser;
  try {
    browser = await chromium.launch({
      executablePath,
      args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
    });
    const page = await browser.newPage();
    page.on('console', (msg) => {
      if (msg.type() !== 'debug') console.log(msg.text());
    });
    page.on('pageerror', (e) => console.error(e));
    await page.goto(url + '/qa/studio.html');
    return await fn(page, url, browser);
  } finally {
    await browser?.close();
    server.close();
  }
}
