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
    assert.match(await page.locator('#finish').innerText(), /nog zonder voorverwarmen/);
    assert.doesNotMatch(await page.locator('#finish').innerText(), /nog zonder vormtijd/);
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
    assert.match(await page.locator('.paper-meta').innerText(), /Jorn/);
    assert.equal(await page.locator('.sidebar').isVisible(), false);
    assert.equal(await page.locator('.paper-number').first().isVisible(), true);
    await page.emulateMedia({ media: 'screen' });
    await set('autolyse-minutes', 40); await set('bulk-hours', 3); await set('fridge-hours', 12);
    await set('shaping-minutes', ''); await set('preheat-minutes', '');
    for (const width of [390, 768, 1024, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `No horizontal overflow at ${width}px`);
    }
    assert.equal(await page.getByRole('link', { name: 'Vormfilmpjes bij het zuurdesemrecept' }).isVisible(), true);
    await page.getByRole('button', { name: 'Michiel', exact: true }).click();
    assert.equal(await page.getByRole('link', { name: 'Vormfilmpjes bij het zuurdesemrecept' }).isVisible(), true);
    const initialStart = (await steps())[0].start;
    await set('start-time', 48);
    assert.equal((await steps())[0].start - initialStart, 3 * 3600000);
    await page.getByRole('button', { name: 'Starttijd op nu zetten' }).click();
    assert.equal((await steps())[0].start, initialStart);
    await page.locator('#recipe-house').click();
    let house = await steps();
    assert.deepEqual(house.map(s => s.duration), [5, 40 / 60, 10, 20 / 60, 12, 50 / 60, 2]);
    assert.deepEqual(house[0].ingredients, ['25 g basisstarter', '50 g bloem', '50 g water']);
    assert.deepEqual(house[1].ingredients, ['450 g sterke tarwebloem', '300 g water']);
    assert.deepEqual(house[2].ingredients, ['100 g rijpe starter', '10 g zout']);
    assert.equal(house[3].endUncertain, true);
    assert.equal(await page.locator('input[type=range]:visible').count(), 1, 'Only the start time remains a slider');
    assert.equal(await page.locator('input[type=number]:visible').count(), 0);
    assert.equal(await page.locator('.gantt-screen .gantt-row').count(), 7);
    assert.equal(await page.locator('.step:visible').count(), 1);
    await page.locator('.gantt-screen .gantt-row').first().click();
    assert.match(await page.locator('.step:visible').innerText(), /Dan heb je een rijpe starter/);
    assert.equal(await page.locator('.timing-window').first().locator('.window-band').count(), 0, 'Unknown starter window is not invented');
    assert.equal(await page.locator('.step:visible .timing-advice').isVisible(), true);
    assert.match(await page.locator('.step:visible .timing-advice').innerText(), /Voed opnieuw/);
    for (const [temperature, duration, rise] of [['18', 15, 100], ['21', 10, 75], ['24', 6, 50], ['27', 4.25, 30]]) {
      await page.locator('#dough-temperature').selectOption(temperature);
      assert.equal((await steps())[2].duration, duration);
      await page.locator('.gantt-screen .gantt-row').nth(2).click();
      assert.match(await page.locator('.step:visible .readiness').innerText(), new RegExp(`${rise}%`));
    }
    await page.locator('#dough-temperature').selectOption('21');
    await page.locator('.gantt-screen .gantt-row').nth(4).click();
    assert.match(await page.locator('.step:visible').innerText(), /deksel, bord of zak/);
    assert.match(await page.locator('.step:visible').innerText(), /Voorverwarmen loopt.*naast.*niet als extra uur/);
    await page.locator('.gantt-screen .gantt-row').first().focus();
    await page.clock.setFixedTime(new Date('2026-12-11T08:01:00Z'));
    await page.evaluate(() => render());
    assert.equal(await page.locator('.gantt-screen .gantt-row').first().evaluate(el => el === document.activeElement), true, 'Minute updates retain keyboard focus');
    const referenceBounds = await page.locator('.gantt-screen .gantt-reference').evaluateAll(nodes => nodes.map(node => parseFloat(node.style.left) + parseFloat(node.style.width)));
    assert.equal(referenceBounds.every(end => end <= 100.01), true, 'Reference windows are not clipped');
    await page.clock.setFixedTime(new Date('2026-12-11T08:00:00Z'));
    await page.evaluate(() => render());
    await page.locator('.gantt-screen .gantt-row').nth(2).click();
    await page.locator('.step:visible a[href="#word-ripe"]').click();
    assert.equal(await page.locator('#word-ripe').isVisible(), true);
    const output = (await steps())[5].end;
    assert.match(await page.locator('#finish').innerText(), /Uit de oven ≥/);
    const outputLabel = await page.evaluate(time => formatTime(new Date(time)), output);
    assert.match(await page.locator('#finish').innerText(), new RegExp(outputLabel));
    assert.match(await page.locator('.gantt-screen .gantt-output-time').innerText(), new RegExp(outputLabel));
    assert.equal(await page.locator('.gantt-screen .gantt-row').nth(5).locator('.gantt-bar').count(), 2, 'One baking row has covered and open segments');
    await set('start-time', 92);
    assert.equal(new Date((await steps())[0].start).getUTCHours(), 22, '23:00 local start stays available');
    await page.getByRole('button', { name: 'Starttijd op nu zetten' }).click();
    await page.locator('#recipe-jorn').click();
    assert.equal(await page.locator('#bulk-hours').inputValue(), '3');
    assert.equal(await page.locator('#shaping-minutes').inputValue(), '');
    assert.equal(await page.locator('#preheat-minutes').inputValue(), '');
    for (const mode of ['michiel', 'jorn', 'house']) {
      await page.locator(`#recipe-${mode}`).click();
      await page.emulateMedia({ media: 'print' });
      assert.equal(await page.locator('button:visible').count(), 0);
      assert.equal(await page.locator('input:visible').count(), 0);
      assert.equal(await page.locator('select:visible').count(), 0);
      assert.equal(await page.locator('.paper-step:visible').count(), mode === 'house' ? 7 : mode === 'jorn' ? 9 : 5);
      const pdf = await page.pdf({ format: 'A4', printBackground: true });
      assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length, 1, `${mode} prints on one A4`);
      for (const step of await steps()) {
        for (const amount of step.ingredients || []) assert.ok((await page.locator('.print-recipe').innerText()).includes(amount));
      }
      assert.equal(await page.locator('#baking-words dd').first().isVisible(), false);
      await page.emulateMedia({ media: 'screen' });
    }
    for (const width of [390, 768, 1024, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `Third recipe fits ${width}px`);
      assert.equal(await page.locator('.gantt-screen .gantt-output-time').evaluate(el => { const a = el.getBoundingClientRect(), b = el.parentElement.getBoundingClientRect(); return a.left >= b.left && a.right <= b.right; }), true, `Oven time fits ${width}px axis`);
    }
    await page.setViewportSize({ width: 390, height: 1000 });
    const dateBoundaries = await page.evaluate(() => {
      useNow = false;
      for (let quarter = 0; quarter < 96; quarter++) {
        startTimeInput.value = quarter; render();
        const box = document.getElementById('gantt').getBoundingClientRect();
        const text = [...document.querySelectorAll('.gantt-screen .gantt-day')].map(el => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect(); });
        if (text.some(rect => rect.left < box.left - 1 || rect.right > box.right + 1)) return false;
        if (text.some((rect, i) => i && rect.left < text[i - 1].right)) return false;
      }
      useNow = true; render(); return true;
    });
    assert.equal(dateBoundaries, true, 'Day headings fit across every start-time position');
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

test('Moving the start slider keeps earlier and later times on today', async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  try {
    const page = await browser.newPage({ timezoneId: 'Europe/Amsterdam' });
    await page.clock.setFixedTime(new Date('2026-12-11T15:00:30Z'));
    await page.goto(process.env.APP_URL || pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    for (const recipe of ['jorn', 'house', 'michiel']) {
      await page.locator(`#recipe-${recipe}`).click();
      await page.getByRole('button', { name: 'Starttijd op nu zetten' }).click();
      const starts = await page.evaluate(() => {
        const result = [];
        for (const quarter of [60, 68, 64, ...Array.from({ length: 96 }, (_, i) => i)]) {
          startTimeInput.value = quarter;
          startTimeInput.dispatchEvent(new Event('input', { bubbles: true }));
          const first = calculateSteps()[0].start;
          result.push({ quarter, date: first.getDate(), minute: first.getHours() * 60 + first.getMinutes(), label: formatDate(first) });
        }
        return result;
      });
      for (const start of starts) {
        assert.equal(start.date, 11, `${recipe}: quarter ${start.quarter} stays on today`);
        assert.equal(start.minute, start.quarter * 15);
        assert.equal(start.label, 'vandaag');
      }
      await page.getByRole('button', { name: 'Starttijd op nu zetten' }).click();
      assert.equal(await page.evaluate(() => getStartTime().getTime()), Date.parse('2026-12-11T15:00:30Z'));
    }
  } finally { await browser.close(); }
});

test('Rhylthyme link exports the fixed default recipe', async () => {
  const program = JSON.parse(require('node:fs').readFileSync(path.resolve(__dirname, '../rhylthyme.json'), 'utf8'));
  assert.equal(program.startTrigger.type, 'manual');
  assert.equal(program.metadata.doughTemperatureC, 21);
  assert.equal(program.tracks[0].steps.length, 7);
  assert.equal(program.tracks[0].steps[2].duration.defaultSeconds, 10 * 3600);
  assert.deepEqual(program.tracks[0].steps[5].alerts.map(alert => alert.offsetSeconds), [20 * 60, 45 * 60]);
  assert.match(program.tracks[0].steps[3].description, /20 minuten/);
  assert.match(program.tracks[0].steps[4].description, /8 tot 16 uur/);
  const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  try {
    const page = await browser.newPage();
    await page.goto(process.env.APP_URL || pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    await page.locator('#recipe-house').click();
    const exportedUrl = await page.locator('#rhylthyme-link').getAttribute('href');
    assert.equal(exportedUrl, 'rhylthyme.json');
    await page.locator('#dough-temperature').selectOption('27');
    assert.equal(await page.locator('#rhylthyme-link').getAttribute('href'), exportedUrl);
    assert.match(await page.locator('#rhylthyme-link').innerText(), /standaard 21 °C/);
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async value => { window.copiedRecipeUrl = value; } } });
    });
    await page.getByRole('button', { name: 'Kopieer Rhylthyme-link voor Yoris', exact: true }).click();
    assert.equal(await page.evaluate(() => window.copiedRecipeUrl), new URL('rhylthyme.json', page.url()).href);
    assert.equal(await page.locator('#export-status').innerText(), 'Yoris-link gekopieerd');
    await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error('Permission denied'); }; });
    await page.locator('#copy-rhylthyme').click();
    assert.match(await page.locator('#export-status').innerText(), /Kopiëren mislukt/);
    assert.equal(await page.locator('#rhylthyme-link').isVisible(), true);
    for (const recipe of ['jorn', 'michiel']) {
      await page.locator(`#recipe-${recipe}`).click();
      assert.equal(await page.locator('#rhylthyme-link').getAttribute('href'), `rhylthyme-${recipe}.json`);
      assert.ok((await page.locator('#rhylthyme-link').innerText()).includes(recipe === 'jorn' ? 'Jorn' : 'Michiel'));
      const data = JSON.parse(require('node:fs').readFileSync(path.resolve(__dirname, `../rhylthyme-${recipe}.json`), 'utf8'));
      assert.equal(data.tracks[0].steps.length, recipe === 'jorn' ? 9 : 5);
      assert.equal(data.startTrigger.type, 'manual');
    }
  } finally { await browser.close(); }
});


test('Recipe hashes survive reload and glossary navigation', async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  try {
    const page = await browser.newPage();
    const base = (process.env.APP_URL || pathToFileURL(path.resolve(__dirname, '../index.html')).href).split('#')[0];
    for (const [hash, recipe] of [['jorn', 'jorn'], ['michiel', 'michiel'], ['yoris', 'house']]) {
      await page.goto(base + '#' + hash);
      assert.equal(await page.locator(`#recipe-${recipe}`).getAttribute('aria-pressed'), 'true');
      await page.reload();
      assert.equal(await page.locator(`#recipe-${recipe}`).getAttribute('aria-pressed'), 'true');
    }
    await page.locator('.step:visible a[href="#word-ripe"]').click();
    assert.equal(new URL(page.url()).hash, '#yoris');
    await page.reload();
    assert.equal(await page.locator('#recipe-house').getAttribute('aria-pressed'), 'true');
    await page.locator('#recipe-jorn').click();
    assert.equal(new URL(page.url()).hash, '#jorn');
    await page.reload();
    assert.equal(await page.locator('#recipe-jorn').getAttribute('aria-pressed'), 'true');
    await page.evaluate(() => { location.hash = 'michiel'; });
    await page.waitForFunction(() => document.getElementById('recipe-michiel').getAttribute('aria-pressed') === 'true');
  } finally { await browser.close(); }
});
