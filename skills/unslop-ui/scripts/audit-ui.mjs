#!/usr/bin/env node
// Portable Unslop UI DOM and geometry audit script.
// Measures automatable signals from the 30 unslop-ui rules across viewports and color schemes.
// Each finding is a prompt to inspect the rendered screen, not a blind pass/fail gate.
//
// Usage:
//   node audit-ui.mjs <base-url> [--pages /,/about] [--widths 390,1440] [--schemes light]
//                     [--out ./unslop-report.json] [--shots ./unslop-shots]
//
// Environment overrides:
//   PLAYWRIGHT_PATH  Path to playwright or playwright-core entry point
//   CHROME_PATH      Path to Chromium/Chrome executable (used automatically with playwright-core)

import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
if (!argv[0] || argv[0] === '--help' || argv[0] === '-h') {
  console.log(
    'Usage: node audit-ui.mjs <base-url> [--pages /,/about] [--widths 390,1440] [--schemes light] [--out report.json] [--shots dir]'
  );
  process.exit(0);
}

const baseUrl = argv[0].replace(/\/$/, '');
const arg = (k, d) => {
  const i = argv.indexOf('--' + k);
  return i > -1 && argv[i + 1] ? argv[i + 1] : d;
};

const pages = arg('pages', '/').split(',').map(p => (p.startsWith('/') ? p : '/' + p));
const widths = arg('widths', '390,1440').split(',').map(Number).filter(n => Number.isFinite(n) && n > 0);
const schemes = arg('schemes', 'light').split(',').filter(s => s === 'light' || s === 'dark');
if (!widths.length) {
  console.error('Error: --widths must contain at least one positive viewport width (e.g. 390,1440).');
  process.exit(2);
}
if (!schemes.length) {
  console.error('Error: --schemes must contain light and/or dark.');
  process.exit(2);
}
const outFile = arg('out', './unslop-report.json');
const shotsDir = arg('shots', '');

function loadPlaywright() {
  const req = createRequire(import.meta.url);
  const candidates = [
    process.env.PLAYWRIGHT_PATH,
    'playwright',
    'playwright-core',
    '/opt/node-tools/node_modules/playwright/index.js',
  ].filter(Boolean);

  for (const mod of candidates) {
    try {
      const loaded = req(mod);
      if (loaded?.chromium) {
        return { chromium: loaded.chromium, isCore: /playwright-core/.test(String(mod)) };
      }
    } catch {
      // try next candidate
    }
  }
  throw new Error(
    'Could not load playwright or playwright-core. Install one or set PLAYWRIGHT_PATH.'
  );
}

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  return candidates.find(p => fs.existsSync(p));
}

const scanPage = () => {
  const r = {};
  const cs = e => getComputedStyle(e);
  const box = e => e.getBoundingClientRect();
  const vis = e => {
    const s = cs(e);
    const b = box(e);
    return s.visibility !== 'hidden' && s.display !== 'none' && parseFloat(s.opacity) > 0 && b.width > 1 && b.height > 1;
  };
  const own = e =>
    [...e.childNodes]
      .filter(n => n.nodeType === 3)
      .map(n => n.textContent)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  const tag = e =>
    e.tagName.toLowerCase() +
    (typeof e.className === 'string' && e.className.trim()
      ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.')
      : '') +
    ' "' +
    (e.innerText || e.getAttribute('aria-label') || e.getAttribute('placeholder') || '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 60) +
    '"';
  const clear = c => !c || c === 'transparent' || /rgba?\([^)]*,\s*0(\.0+)?\)$/.test(c);
  const bordered = e => {
    const s = cs(e);
    return ['Top', 'Right', 'Bottom', 'Left'].every(
      k => parseFloat(s['border' + k + 'Width']) >= 1 && s['border' + k + 'Style'] !== 'none' && !clear(s['border' + k + 'Color'])
    );
  };

  const all = [...document.querySelectorAll('body *')].filter(e => !e.closest('svg') || e.tagName === 'svg').filter(vis);
  const textEls = all.filter(e => own(e).length > 1);

  // 1. Decoration
  r.leftStripes = all
    .filter(e => {
      const s = cs(e);
      const b = box(e);
      return (
        parseFloat(s.borderLeftWidth) >= 2 &&
        parseFloat(s.borderTopWidth) < 1 &&
        parseFloat(s.borderRightWidth) < 1 &&
        s.borderLeftStyle !== 'none' &&
        !clear(s.borderLeftColor) &&
        b.height > 32
      );
    })
    .map(tag);

  r.gradients = all
    .filter(e => {
      const s = cs(e);
      return /gradient\(/i.test(s.backgroundImage) || s.webkitBackgroundClip === 'text' || s.backgroundClip === 'text';
    })
    .map(tag);

  r.glows = all
    .filter(e => {
      const s = cs(e);
      return (
        s.textShadow !== 'none' ||
        /blur\(/.test(s.filter) ||
        (s.boxShadow !== 'none' && / (2[0-9]|[3-9]\d|\d{3,})px /.test(s.boxShadow))
      );
    })
    .map(tag);

  r.emojiIcons = textEls
    .filter(e => /\p{Extended_Pictographic}/u.test(own(e).replace(/[©®™]/g, '')))
    .map(tag);

  r.characterIcons = textEls
    .filter(e => /[✓✕×★→←↑↓✨•]/.test(own(e)))
    .map(tag);

  r.sparkleIcons = all
    .filter(e => {
      const cls = typeof e.className === 'string' ? e.className : e.getAttribute('class') || '';
      const aria = e.getAttribute('aria-label') || '';
      return /✨/.test(own(e)) || /sparkle|magic-wand|ai-stars/i.test(cls + ' ' + aria);
    })
    .map(tag);

  r.pulsingDots = all
    .filter(e => {
      const s = cs(e);
      const b = box(e);
      return b.width < 24 && b.height < 24 && s.animationName !== 'none' && s.animationIterationCount.includes('infinite');
    })
    .map(tag);

  r.nestedBorders = all
    .filter(e => bordered(e) && !e.matches('input,select,textarea,button,a,table,th,td'))
    .filter(e => {
      for (let p = e.parentElement; p; p = p.parentElement) if (bordered(p)) return true;
      return false;
    })
    .map(tag);

  // 2. Words
  const norm = s => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  r.repeatingPlaceholders = [...document.querySelectorAll('input,textarea')]
    .filter(vis)
    .filter(el => {
      const ph = norm(el.getAttribute('placeholder'));
      if (!ph) return false;
      const lbl = el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : el.closest('label');
      const lblText = norm(lbl?.innerText || el.getAttribute('aria-label') || '');
      return lblText && (ph === lblText || ph === 'enter ' + lblText || ph === 'your ' + lblText);
    })
    .map(tag);

  r.hypeWords = textEls
    .filter(e =>
      /\b(seamless(ly)?|unlock|effortless(ly)?|supercharge|elevate|cutting-edge|game-chang\w+|transformative|leverage|holistic|unleash|reimagin\w+|harness|robust|delve|tapestry)\b/i.test(
        own(e)
      )
    )
    .map(tag);

  r.eyebrows = [...document.querySelectorAll('h1,h2,h3')]
    .filter(vis)
    .map(h => {
      const p = h.previousElementSibling;
      if (!p || !vis(p) || /^H[1-6]$/.test(p.tagName)) return null;
      const t = (p.innerText || '').trim();
      return t && t.length < 48 && parseFloat(cs(p).fontSize) < parseFloat(cs(h).fontSize) * 0.65 && !p.querySelector('img,button')
        ? `"${t}" above "${h.innerText.trim().replace(/\s+/g, ' ').slice(0, 60)}"`
        : null;
    })
    .filter(Boolean);

  r.trackedUppercase = textEls
    .filter(e => {
      const s = cs(e);
      const fs = parseFloat(s.fontSize);
      const ls = parseFloat(s.letterSpacing) || 0;
      const t = own(e);
      return s.textTransform === 'uppercase' && fs <= 14 && ls >= fs * 0.06 && t.length > 2 && t.length < 48;
    })
    .map(tag);

  r.vagueButtons = all
    .filter(e => e.matches('a,button,[role=button],input[type=submit]'))
    .filter(e =>
      /^(submit|ok|confirm|go|view|more|send|learn more|read more|click here|get started|explore|discover|see more|continue)[\s→›>.]*$/i.test(
        (e.innerText || e.value || '').trim()
      )
    )
    .map(tag);

  r.decorativePunctuation = textEls
    .filter(e => /[¶§]|\u2014|(\.{3}|…)\s*$/.test(own(e)))
    .map(tag);

  r.numbers = [
    ...new Set(
      textEls
        .map(own)
        .filter(t => /^\D{0,3}\d[\d,.]*\s*(\+|%|x|k|m)?\s*$/i.test(t) || /\d\+/.test(t))
    ),
  ].slice(0, 40);

  const M = '(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*';
  const dateKinds = {
    'Month D, YYYY': new RegExp(`\\b${M}\\.? \\d{1,2}, \\d{4}`),
    'D Month YYYY': new RegExp(`\\b\\d{1,2} ${M}\\.? \\d{4}`),
    ordinal: new RegExp(`\\d(st|nd|rd|th) (of )?${M}|${M} \\d{1,2}(st|nd|rd|th)`),
    numeric: /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b/,
  };
  r.dateFormats = Object.fromEntries(
    Object.entries(dateKinds)
      .map(([k, x]) => [k, textEls.map(own).filter(t => x.test(t)).map(t => t.match(x)[0]).slice(0, 5)])
      .filter(([, v]) => v.length)
  );

  const moneyKinds = {
    dollarSymbol: /\$\d[\d,.]*/,
    usdCode: /\bUSD\s?\d[\d,.]*/,
    ghsCode: /\bGHS\s?\d[\d,.]*/,
    cediSymbol: /(?:GH)?₵\s?\d[\d,.]*/,
  };
  r.currencyFormats = Object.fromEntries(
    Object.entries(moneyKinds)
      .map(([k, x]) => [k, textEls.map(own).filter(t => x.test(t)).map(t => t.match(x)[0]).slice(0, 5)])
      .filter(([, v]) => v.length)
  );

  // 3. Hierarchy
  const btns = all.filter(
    e =>
      e.matches('button,[role=button],input[type=submit],a') &&
      (e.matches('button,[role=button],input') || !clear(cs(e).backgroundColor) || bordered(e))
  );
  const filledBtns = btns.filter(e => {
    const b = box(e);
    return !clear(cs(e).backgroundColor) && b.height >= 28 && b.height < 84 && (e.innerText || e.value || '').trim();
  });
  const btnGroups = new Map();
  filledBtns.forEach(e => {
    const p = e.parentElement;
    btnGroups.set(p, [...(btnGroups.get(p) || []), e]);
  });
  r.competingButtons = [...btnGroups.values()]
    .filter(g => g.length > 1 && new Set(g.map(e => cs(e).backgroundColor)).size < g.length)
    .map(g => g.map(e => (e.innerText || e.value).trim().slice(0, 30)).join(' | '));

  const badgeCandidates = all.filter(e => {
    const s = cs(e);
    const b = box(e);
    const t = own(e);
    return (
      t.length > 1 &&
      t.length < 28 &&
      b.height <= 30 &&
      parseFloat(s.borderTopLeftRadius) >= 8 &&
      (!clear(s.backgroundColor) || bordered(e)) &&
      !e.matches('button,a,input,select')
    );
  });
  const badgeByParent = new Map();
  badgeCandidates.forEach(e => {
    const listParent = e.closest('ul,ol,tbody,section,main') || e.parentElement;
    badgeByParent.set(listParent, [...(badgeByParent.get(listParent) || []), own(e)]);
  });
  r.repeatedBadges = [...badgeByParent.values()]
    .filter(arr => arr.length >= 3)
    .map(arr => `${arr.length} badges: ${[...new Set(arr)].slice(0, 4).join(', ')}`);

  r.fontSizes = [...new Set(textEls.map(e => Math.round(parseFloat(cs(e).fontSize))))].sort((a, b) => a - b);
  r.fontSizeCount = r.fontSizes.length;

  r.smallMobileInputs =
    innerWidth <= 480
      ? [...document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea')]
          .filter(vis)
          .filter(e => parseFloat(cs(e).fontSize) < 16)
          .map(e => `${Math.round(parseFloat(cs(e).fontSize))}px ` + tag(e))
      : [];

  // 4. Alignment
  const leftEdges = {};
  const rightEdges = {};
  textEls
    .filter(e => !e.closest('header,footer,svg,[aria-hidden=true]') && box(e).width > 60)
    .forEach(e => {
      const b = box(e);
      if (['left', 'start'].includes(cs(e).textAlign)) {
        const lx = Math.round(b.left);
        (leftEdges[lx] = leftEdges[lx] || []).push(e);
      }
      const rx = Math.round(b.right);
      (rightEdges[rx] = rightEdges[rx] || []).push(e);
    });
  const lxs = Object.keys(leftEdges).map(Number);
  r.leftEdgeNearMisses = lxs
    .filter(x => leftEdges[x].length < 3 && lxs.some(y => y !== x && Math.abs(x - y) <= 8 && leftEdges[y].length >= 3))
    .map(x => `${x}px ${tag(leftEdges[x][0])}`);

  const containers = [...document.querySelectorAll('main > *, section, article')]
    .filter(vis)
    .filter(e => box(e).width > 240);
  const cRights = {};
  containers.forEach(e => {
    const rx = Math.round(box(e).right);
    (cRights[rx] = cRights[rx] || []).push(e);
  });
  const rxs = Object.keys(cRights).map(Number);
  r.rightEdgeNearMisses = rxs
    .filter(x => cRights[x].length < 2 && rxs.some(y => y !== x && Math.abs(x - y) <= 8 && cRights[y].length >= 2))
    .map(x => `${x}px ${tag(cRights[x][0])}`);

  const h1 = document.querySelector('h1');
  r.h1Rect = h1 && vis(h1) ? { left: Math.round(box(h1).left), right: Math.round(box(h1).right), width: Math.round(box(h1).width) } : null;
  const main = document.querySelector('main');
  r.mainRect = main && vis(main) ? { left: Math.round(box(main).left), right: Math.round(box(main).right), width: Math.round(box(main).width) } : null;
  const f = document.querySelector('footer');
  const footerLefts = f ? [...f.querySelectorAll('a,p')].filter(vis).map(e => Math.round(box(e).left)) : [];
  r.footerLeft = footerLefts.length ? Math.min(...footerLefts) : null;

  const standardScale = new Set([0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80, 96]);
  const gaps = new Set();
  all.forEach(e => {
    const s = cs(e);
    if (!s.display.includes('flex') && !s.display.includes('grid')) return;
    for (const g of [s.rowGap, s.columnGap]) {
      const px = Math.round(parseFloat(g));
      if (Number.isFinite(px) && px > 0) gaps.add(px);
    }
  });
  r.gapValues = [...gaps].sort((a, b) => a - b);
  r.offScaleGaps = r.gapValues.filter(g => !standardScale.has(g));

  // 5. Behavior & Scrollbars
  r.partlyClickable = all
    .filter(e => e.matches('li,article,[class*=card],[class*=row]') && box(e).width > 200 && !e.closest('a'))
    .filter(e => {
      const a = [...e.querySelectorAll('a[href],button')].filter(vis);
      if (a.length !== 1 || !e.querySelector('h2,h3,h4,img')) return false;
      const l = a[0];
      const b = box(l);
      const c = box(e);
      if (b.width * b.height > c.width * c.height * 0.5) return false;
      const after = getComputedStyle(l, '::after');
      return !(after.position === 'absolute' && after.content !== 'none');
    })
    .map(tag);

  // Inspect same-origin stylesheets for :hover rules not inside @media (hover: hover) or (any-hover: hover)
  const unguardedHover = [];
  const walkRules = (rules, inHoverMedia) => {
    for (const rule of rules) {
      if (rule.type === CSSRule.MEDIA_RULE) {
        const cond = rule.conditionText || rule.media?.mediaText || '';
        walkRules(rule.cssRules, inHoverMedia || /\b(?:any-)?hover\s*:\s*hover\b/i.test(cond));
      } else if (rule.type === CSSRule.STYLE_RULE) {
        if (/:hover\b/.test(rule.selectorText || '') && !inHoverMedia) {
          unguardedHover.push(rule.selectorText.trim().slice(0, 80));
        }
        if (rule.cssRules && rule.cssRules.length) {
          walkRules(rule.cssRules, inHoverMedia);
        }
      } else if (rule.cssRules) {
        walkRules(rule.cssRules, inHoverMedia);
      }
    }
  };
  for (const sheet of [...document.styleSheets]) {
    try {
      if (sheet.cssRules) walkRules(sheet.cssRules, false);
    } catch {
      // cross-origin stylesheet
    }
  }
  r.unguardedHoverCount = unguardedHover.length;
  r.unguardedHoverSample = [...new Set(unguardedHover)].slice(0, 15);

  const imgLabel = src => (src.startsWith('data:') ? 'data-uri-image' : src.split('/').pop().slice(0, 60));
  r.brokenImages = [...document.images]
    .filter(i => i.complete && i.naturalWidth === 0 && i.currentSrc)
    .map(i => imgLabel(i.currentSrc));

  r.imagesWithoutSize = [...document.images]
    .filter(i => vis(i) && !(i.getAttribute('width') && i.getAttribute('height')) && cs(i).aspectRatio === 'auto' && cs(i).position !== 'absolute')
    .map(i => imgLabel(i.currentSrc));

  r.overflowX = Math.max(0, document.documentElement.scrollWidth - innerWidth);

  const htmlCs = cs(document.documentElement);
  r.scrollbar = {
    width: htmlCs.scrollbarWidth || 'auto',
    gutter: htmlCs.scrollbarGutter || 'auto',
  };

  for (const k in r) if (Array.isArray(r[k])) r[k] = [...new Set(r[k])];
  return r;
};

const { chromium, isCore } = loadPlaywright();
const execPath = process.env.CHROME_PATH || (isCore ? findChromeExecutable() : undefined);
if (isCore && !execPath) {
  throw new Error('playwright-core loaded, but no Chrome/Chromium binary was found. Install Chrome or set CHROME_PATH.');
}
const browser = await chromium.launch(execPath ? { executablePath: execPath } : {});

if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true });

const results = [];
for (const scheme of schemes) {
  for (const pg of pages) {
    for (const width of widths) {
      const ctx = await browser.newContext({
        viewport: { width, height: width < 700 ? 844 : 900 },
        colorScheme: scheme,
        reducedMotion: 'no-preference',
      });
      const p = await ctx.newPage();
      await p.addInitScript(() => {
        window.__cls = 0;
        try {
          new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) window.__cls += entry.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
        } catch {
          // unsupported
        }
      });

      try {
        const resp = await p.goto(baseUrl + pg, { waitUntil: 'load', timeout: 30000 });
        await p.waitForTimeout(800);
        const H = await p.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < H; y += 600) {
          await p.evaluate(pos => scrollTo(0, pos), y);
          await p.waitForTimeout(50);
        }
        await p.evaluate(() => scrollTo(0, 0));
        await p.waitForTimeout(400);
        const cls = await p.evaluate(() => +window.__cls.toFixed(3));
        const data = await p.evaluate(scanPage);

        // Quick scroll-blank check on a fresh page
        const fresh = await ctx.newPage();
        await fresh.goto(baseUrl + pg, { waitUntil: 'load', timeout: 30000 });
        await fresh.waitForTimeout(600);
        const blankOnScroll = new Set();
        for (let y = 700; y < H; y += 700) {
          await fresh.evaluate(pos => scrollTo({ top: pos, behavior: 'instant' }), y);
          await fresh.waitForTimeout(50);
          const hidden = await fresh.evaluate(() =>
            [...document.querySelectorAll('h1,h2,h3,p,img')]
              .filter(e => {
                const b = e.getBoundingClientRect();
                if (b.top > innerHeight * 0.8 || b.bottom < 0 || !b.height || e.closest('[aria-hidden=true]')) return false;
                let o = 1;
                for (let n = e; n; n = n.parentElement) o *= +getComputedStyle(n).opacity;
                return o < 0.5;
              })
              .map(e => e.tagName.toLowerCase() + ' "' + (e.innerText || e.alt || '').trim().slice(0, 50) + '"')
          );
          hidden.forEach(x => blankOnScroll.add(x));
        }
        await fresh.close();

        if (shotsDir) {
          const slug = (pg === '/' ? 'home' : pg.replace(/^\//, '').replace(/\//g, '_')).slice(0, 60);
          await p.screenshot({
            path: path.join(shotsDir, `${slug}-${width}-${scheme}.jpg`),
            fullPage: true,
            type: 'jpeg',
            quality: 65,
          });
        }

        results.push({
          page: pg,
          width,
          scheme,
          status: resp?.status() ?? 0,
          cls,
          blankOnScroll: [...blankOnScroll],
          ...data,
        });
      } catch (err) {
        results.push({ page: pg, width, scheme, error: String(err.message || err).slice(0, 200) });
      }
      await ctx.close();
    }
  }
}

await browser.close();

// Rule 24: compute cross-page left-edge / width drift per viewport width & scheme
const crossPageDrift = [];
for (const scheme of schemes) {
  for (const width of widths) {
    const subset = results.filter(r => !r.error && r.width === width && r.scheme === scheme && r.h1Rect);
    if (subset.length < 2) continue;
    const lefts = [...new Set(subset.map(r => r.h1Rect.left))];
    if (lefts.length > 1) {
      crossPageDrift.push({
        width,
        scheme,
        metric: 'h1.left',
        values: subset.map(r => `${r.page}=${r.h1Rect.left}px`),
      });
    }
  }
}

const report = { baseUrl, auditedAt: new Date().toISOString(), crossPageDrift, pages: results };
fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(report, null, 2));

const summary = {
  maxCls: 0,
  maxOverflowX: 0,
  maxUnguardedHover: 0,
  maxFontSizes: 0,
  nonStandardScrollbars: 0,
};
const skipKeys = new Set(['numbers', 'fontSizes', 'gapValues', 'unguardedHoverSample']);
for (const r of results) {
  if (typeof r.cls === 'number') summary.maxCls = Math.max(summary.maxCls, r.cls);
  if (typeof r.overflowX === 'number') summary.maxOverflowX = Math.max(summary.maxOverflowX, r.overflowX);
  if (typeof r.unguardedHoverCount === 'number') summary.maxUnguardedHover = Math.max(summary.maxUnguardedHover, r.unguardedHoverCount);
  if (typeof r.fontSizeCount === 'number') summary.maxFontSizes = Math.max(summary.maxFontSizes, r.fontSizeCount);
  if (r.scrollbar && (r.scrollbar.width !== 'thin' || !String(r.scrollbar.gutter).includes('stable'))) {
    summary.nonStandardScrollbars += 1;
  }
  for (const [k, v] of Object.entries(r)) {
    if (Array.isArray(v) && !skipKeys.has(k)) {
      summary[k] = (summary[k] || 0) + v.length;
    }
  }
}
console.log('Audit complete:', outFile);
console.log('Summary counts:', JSON.stringify(summary));
if (crossPageDrift.length) console.log('Cross-page drift:', JSON.stringify(crossPageDrift));
const errs = results.filter(r => r.error);
if (errs.length) {
  console.error('Errors:', errs.map(e => `${e.page}@${e.width}(${e.scheme}): ${e.error}`).join('; '));
  process.exit(1);
}
