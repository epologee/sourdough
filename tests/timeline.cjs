const assert = require('node:assert/strict');
const { test } = require('node:test');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

test('Recipe selection preserves amounts and propagates timing', async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, timezoneId: 'Europe/Amsterdam' });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.clock.setFixedTime(new Date('2026-12-11T08:00:00Z'));
    await page.goto(process.env.APP_URL || pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    const steps = () => page.evaluate(() => calculateSteps().map(s => ({ title: s.title, duration: s.duration, ingredients: s.ingredients, start: s.start.getTime(), end: s.end.getTime(), startUncertain: !!s.startUncertain, endUncertain: !!s.endUncertain })));
    const set = (id, value) => page.locator(`#${id}`).evaluate((el, value) => { el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); }, String(value));
    const finish = async () => (await steps()).at(-1).end;
    const michiel = await steps();
    assert.equal(await page.locator('.step-icon svg').count(), 5);
    assert.equal(await page.locator('.step-icon').first().getAttribute('aria-hidden'), 'true');
    assert.deepEqual(michiel.map(s => s.duration), [12, 12, 0.25, 12, 50 / 60]);
    assert.deepEqual(michiel[0].ingredients, ['40g starter', '80g water', '80g patentbloem']);
    assert.deepEqual(michiel[1].ingredients, ['100g starter', '375g water', '575g T65', '10g zout']);
    await page.locator('label[for=rise-room]').click();
    await set('room-hours', 4);
    await set('fridge-hours', 24);
    assert.equal((await steps())[3].duration, 4);
    assert.equal(await page.locator('.step-icon').nth(3).getAttribute('data-icon'), 'rise');
    await page.getByRole('button', { name: 'Jorn', exact: true }).click();
    assert.equal(await page.locator('#recipe-jorn').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#rise-method-group').isVisible(), false);
    assert.equal(await page.locator('#fridge-hours').getAttribute('min'), '12');
    assert.equal(await page.locator('#fridge-hours').getAttribute('max'), '16');
    let jorn = await steps();
    assert.deepEqual(jorn.map(s => s.duration), [3, 40 / 60, 10 / 60, 3, 0.25, 12, 0, 0.5, 0.25]);
    assert.deepEqual(jorn[0].ingredients, ['60 g basisstarter', '60 g bloem', '60 g water']);
    assert.deepEqual(jorn[1].ingredients, ['450 g bloem', '275 ml water']);
    assert.deepEqual(jorn[2].ingredients, ['180 g broodstarter', '10 g zout']);
    assert.equal(jorn[4].startUncertain, false);
    assert.equal(jorn[4].endUncertain, true);
    assert.equal(jorn[8].endUncertain, true);
    assert.match(await page.locator('#finish').innerText(), /Op z’n vroegst/);
    assert.equal(await page.locator('.step').count(), 9);
    assert.equal(await page.locator('.step-icon svg').count(), 9);
    assert.equal(await page.locator('.step-icon svg').evaluateAll(nodes => nodes.every(node => node.querySelector('path,rect,circle,ellipse'))), true);
    assert.equal(await page.locator('.step').nth(6).locator('[data-ref=endTime]').isVisible(), false);
    assert.match(await page.locator('.step').nth(7).innerText(), /240 °C/);
    assert.match(await page.locator('.step').nth(8).innerText(), /185 °C/);
    const earliest = await finish();
    await set('autolyse-minutes', 45);
    await set('bulk-hours', 5);
    await set('fridge-hours', 16);
    await set('shaping-minutes', 8);
    await set('preheat-minutes', 30);
    assert.equal((await finish()) - earliest, (5 + 120 + 240 + 8 + 30) * 60000);
    jorn = await steps();
    assert.equal(jorn.some(s => s.startUncertain || s.endUncertain), false);
    for (let i = 1; i < jorn.length; i++) assert.equal(jorn[i].start, jorn[i - 1].end);
    assert.match(await page.locator('#finish').innerText(), /Vers brood om/);
    await set('preheat-minutes', -5);
    assert.equal((await steps())[6].endUncertain, true);
    assert.equal(await page.locator('#preheat-error').isVisible(), true);
    await set('preheat-minutes', 30);
    await page.getByRole('button', { name: 'Michiel', exact: true }).click();
    assert.equal((await steps())[3].duration, 4);
    assert.equal(await page.locator('#fridge-hours').inputValue(), '24');
    await page.locator('label[for=rise-fridge]').click();
    assert.equal((await steps())[3].duration, 24);
    assert.equal(await page.locator('.step-icon').nth(3).getAttribute('data-icon'), 'fridge');
    assert.equal(await page.locator('.step').count(), 5);
    await page.getByRole('button', { name: 'Jorn', exact: true }).click();
    assert.equal((await steps())[5].duration, 16);
    await page.emulateMedia({ media: 'print' });
    assert.match(await page.locator('#print-meta').innerText(), /Jorn/);
    assert.equal(await page.locator('.sidebar').isVisible(), false);
    assert.equal(await page.locator('.step-icon').first().isVisible(), true);
    await page.emulateMedia({ media: 'screen' });
    await set('autolyse-minutes', 40); await set('bulk-hours', 3); await set('fridge-hours', 12);
    await set('shaping-minutes', ''); await set('preheat-minutes', '');
    for (const width of [390, 768, 1024, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `No horizontal overflow at ${width}px`);
    }
    await page.locator('#technique-links summary').click();
    assert.equal(await page.getByRole('link', { name: 'Vormfilmpjes bij het zuurdesemrecept' }).isVisible(), true);
    await page.getByRole('button', { name: 'Michiel', exact: true }).click();
    assert.equal(await page.getByRole('link', { name: 'Vormfilmpjes bij het zuurdesemrecept' }).isVisible(), true);
    const initialStart = (await steps())[0].start;
    await set('start-time', 48);
    assert.equal((await steps())[0].start - initialStart, 3 * 3600000);
    await page.getByRole('button', { name: 'Starttijd op nu zetten' }).click();
    assert.equal((await steps())[0].start, initialStart);
    await page.locator('#recipe-house').click();
    assert.equal(await page.locator('#recipe-house').getAttribute('aria-pressed'), 'true');
    let house = await steps();
    assert.deepEqual(house.map(s => s.duration), [5, 40 / 60, 5, 20 / 60, 12, 1, 20 / 60, 0.5, 2]);
    assert.deepEqual(house[0].ingredients, ['25 g basisstarter', '50 g bloem', '50 g water']);
    assert.deepEqual(house[1].ingredients, ['450 g sterke tarwebloem', '300 g water']);
    assert.deepEqual(house[2].ingredients, ['100 g rijpe starter', '10 g zout']);
    assert.equal(house[3].endUncertain, true);
    assert.equal(house[8].endUncertain, true);
    assert.match(await page.locator('.step').nth(0).innerText(), /Dan heb je een rijpe starter/);
    assert.match(await page.locator('.step').nth(2).innerText(), /30, 60 en 90 minuten/);
    assert.match(await page.locator('.step').nth(2).innerText(), /bak met deksel/);
    assert.match(await page.locator('.step').nth(4).innerText(), /deksel, bord of zak/);
    assert.match(await page.locator('.step').nth(6).innerText(), /tweede afgedekt in de koelkast/);
    assert.match(await page.locator('.step').nth(7).innerText(), /extra bakronde staat niet/);
    await page.locator('.step a[href="#word-ripe"]').click();
    assert.equal(await page.locator('#baking-words').getAttribute('open'), '');
    assert.equal(await page.locator('#word-ripe').isVisible(), true);
    assert.match(await page.locator('#word-ripe + dd').innerText(), /vóór hij duidelijk inzakt/);
    await set('shaping-minutes', 10);
    const houseFinish = await finish();
    assert.match(await page.locator('#finish').innerText(), /Aansnijden rond/);
    await set('bulk-hours', 6);
    await set('starter-hours', 6);
    await set('fridge-hours', 14);
    assert.equal((await finish()) - houseFinish, 4 * 3600000);
    await page.locator('#recipe-jorn').click();
    assert.equal(await page.locator('#bulk-hours').inputValue(), '3');
    assert.equal(await page.locator('#shaping-minutes').inputValue(), '');
    assert.equal(await page.locator('#preheat-minutes').inputValue(), '');
    await page.locator('#recipe-house').click();
    assert.equal(await page.locator('#bulk-hours').inputValue(), '6');
    assert.equal(await page.locator('#shaping-minutes').inputValue(), '10');
    assert.equal(await page.locator('#preheat-minutes').inputValue(), '60');
    await page.locator('#baking-words').evaluate(el => { el.open = false; });
    await page.emulateMedia({ media: 'print' });
    assert.equal(await page.locator('#baking-words dd').first().isVisible(), true);
    assert.match(await page.locator('#print-meta').innerText(), new RegExp(await page.locator('#recipe-house').innerText()));
    assert.equal(await page.locator('.step').last().isVisible(), true);
    await page.emulateMedia({ media: 'screen' });
    for (const width of [390, 768, 1024, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `Third recipe fits ${width}px`);
    }
    const contrast = (foreground, background) => {
      const luminance = color => color.match(/[\d.]+/g).slice(0, 3).map(Number).map(n => n / 255).map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4).reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0);
      const a = luminance(foreground), b = luminance(background);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    };
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.getByRole('button', { name: 'Jorn', exact: true }).click();
      const pairs = await page.evaluate(() => {
        const pairs = [];
        for (let minute = 0; minute < 1440; minute++) {
          const date = new Date(2026, 11, 11, Math.floor(minute / 60), minute % 60);
          const colors = stepColors(date);
          for (const role of ['text', 'subtle', 'crust', 'duration']) pairs.push({ label: `${minute}: ${role}`, foreground: colors[role], background: colors.bg });
        }
        for (const selector of ['.step-title', '.step-desc', '.step-duration', '.step-start-time', '.ingredient']) {
          for (const node of document.querySelectorAll(selector)) pairs.push({ label: selector, foreground: getComputedStyle(node).color, background: getComputedStyle(node.closest('.step')).backgroundColor });
        }
        return pairs;
      });
      for (const pair of pairs) assert.ok(contrast(pair.foreground, pair.background) >= 4.5, `${scheme} ${pair.label}: contrast ${contrast(pair.foreground, pair.background)}`);
      await page.getByRole('button', { name: 'Jorn', exact: true }).focus();
      await page.keyboard.press('Space');
      assert.equal(await page.locator('#recipe-jorn').getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('#finish').getAttribute('aria-live'), 'polite');
    }
    assert.deepEqual(errors, []);
    console.log('Passed: recipe amounts, timing propagation, unknown durations, mode isolation, print, shared links, responsive layouts.');
  } finally { await browser.close(); }
});
