import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { inspectContrast } from './contrast-render.mjs';
import { pages, serve, mobile, executablePath, root, decodeHero } from './server.mjs';

const widths = [360, 390, 430];
const files = [...pages, '404.html'];
const read = file => readFile(path.join(root, file), 'utf8');
const robots = await read('robots.txt');
const site = new URL(robots.match(/^Sitemap: (\S+)$/m)[1]).origin;
const locations = [...(await read('sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
if (!robots.includes('Sitemap: ' + site + '/sitemap.xml') || locations.length !== pages.length ||
    pages.some(file => !locations.includes(site + '/' + (file === 'index.html' ? '' : file)))) {
  throw Error('Inconsistent site origin or sitemap routes');
}
const descriptions = new Set();
const forbidden = /ice[\s-]+bath|sauna|steam[\s-]+room|(?:cold[\s-]+)?plunge|jacuzzi/i;
for (const file of files) {
  const source = await read(file);
  if (forbidden.test(source)) throw Error('Unverified facility reference in ' + file);
}
const {server, origin} = await serve();
const issues = [];
let browser;

function inspectLayout() {
  const errors = [];
  if(!['HTML','BODY'].every(tag=>getComputedStyle(document.querySelector(tag)).overflowX==='clip')) errors.push('Missing overflow clip');
  const scope = document.querySelector('dialog[open]') || document.body;
  for (const el of new Set([document.documentElement, document.body, scope])) {
    if (el.scrollWidth > el.clientWidth) errors.push('Horizontal overflow on ' + el.tagName);
  }
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    if (!node.textContent.trim() || node.parentElement.closest('script,style,svg')) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    if (range.getBoundingClientRect().height && node.parentElement.checkVisibility() &&
        parseFloat(getComputedStyle(node.parentElement).fontSize) < 16) {
      errors.push('Small text: ' + node.textContent.trim());
    }
  }
  for (const el of scope.querySelectorAll('a,button,summary,input,select,textarea')) {
    if (!el.checkVisibility({visibilityProperty:true})) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 44 || rect.height < 44) errors.push('Small target: ' + el.outerHTML.slice(0,120));
  }
  const footer = document.querySelector('footer');
  for (const summary of footer.querySelectorAll('summary')) {
    if (getComputedStyle(summary).textTransform!=='uppercase' || getComputedStyle(summary).letterSpacing!=='normal') errors.push('Footer heading type');
    if (summary.getBoundingClientRect().height < 56) errors.push('Small footer summary');
  }
  for (const link of footer.querySelectorAll('a')) {
    if (link.checkVisibility() && (link.scrollWidth>link.offsetWidth+1 || link.getBoundingClientRect().right>innerWidth || link.offsetHeight>55)) errors.push('Wrapped or clipped footer link');
    if (getComputedStyle(link).textDecorationLine.includes('underline')) errors.push('Footer underline at rest');
  }
  if (footer.querySelector('.big').scrollWidth > footer.querySelector('.big').clientWidth + 1) errors.push('Wordmark overflow');
  return errors;
}

async function inspectReferences({trainingPage, site, pages}) {
  const errors = [];
  const missing = location.pathname === '/404.html';
  const canonical = site + (location.pathname === '/index.html' ? '/' : location.pathname);
  const links = document.querySelectorAll('link[rel=canonical]');
  if (links.length !== 1 || links[0]?.getAttribute('href') !== canonical) errors.push('Invalid canonical URL');
  if (missing !== !!document.querySelector('meta[name=robots][content*=noindex]')) errors.push('Invalid indexing directive');
  if (missing && !document.querySelector('.hero a[href="/"]')) errors.push('Missing return link');
  function meta(key, expected) {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    const tags = document.querySelectorAll('meta[' + attr + '="' + key + '"]');
    const value = tags[0]?.content;
    if (tags.length !== 1 || !value?.trim() || (expected !== undefined && value !== expected)) errors.push('Invalid ' + key);
    return value;
  }
  const description = meta('description');
  meta('theme-color', getComputedStyle(document.documentElement).getPropertyValue('--slate').trim());
  meta('og:type', 'website');
  meta('og:site_name', 'A25 Gym');
  meta('og:url', canonical);
  meta('og:image:width', '1200');
  meta('og:image:height', '630');
  meta('og:image:alt');
  meta('twitter:card', 'summary_large_image');
  for (const prefix of ['og:', 'twitter:']) {
    meta(prefix + 'title', document.title);
    meta(prefix + 'description', description);
    meta(prefix + 'image', site + '/images/whatsapp-preview.jpg');
  }
  const head = document.querySelector('header');
  if (head.innerText.includes('<a ') || head.querySelector('.word').getBoundingClientRect().bottom > 53 ||
      head.querySelector('.mark').getBoundingClientRect().bottom > 53) errors.push('Masthead outside its top fade');
  const urls = new Set();
  const expected = new URL('https://wa.me/971561122376');
  function checkReference(value, base, isLink = false) {
    let url;
    try {
      url = new URL(value, base);
    } catch {
      errors.push('Invalid URL ' + value);
      return;
    }
    if (isLink && /wa\.me/i.test(value)) {
      if (url.origin !== expected.origin || url.pathname !== expected.pathname ||
          url.username || url.password || url.hash || /%(?![0-9a-f]{2})/i.test(value) ||
          [...url.searchParams.keys()].some(key => key !== 'text') ||
          (url.search && (url.searchParams.getAll('text').length !== 1 || !url.searchParams.get('text')?.trim()))) {
        errors.push('Invalid WhatsApp link ' + value);
      }
    }
    if (isLink && url.hostname === 'wa.me' && !url.searchParams.get('text')?.startsWith("Hello A25 Gym, ")) errors.push('Incorrect prefill');
    if (url.protocol === 'tel:' && url.href !== 'tel:+971561122376') errors.push('Incorrect phone');
    if (url.hostname.endsWith('google.com') && url.href !== 'https://www.google.com/maps/search/?api=1&query=A25%20Gym%20Sheikh%20Khalifa%20City%20Ras%20Al%20Khaimah&query_place_id=ChIJ4dhp4t919j4Rg1nF78warp4') errors.push('Incorrect Maps link');
    // Resolve the configured public URLs against this test server, including preview assets.
    if (url.origin === site) url = new URL(url.pathname + url.search + url.hash, location.origin);
    if (url.origin === location.origin) urls.add(url.href);
    else if (!isLink && !['data:', 'blob:'].includes(url.protocol)) errors.push('Remote asset ' + value);
  }
  for (const el of document.querySelectorAll('[src],[href],[srcset],[imagesrcset],meta[property="og:image"],meta[property="og:url"],meta[name="twitter:image"]')) {
    for (const key of ['src','href','srcset','imagesrcset','content']) {
      const value = el.getAttribute(key);
      if (!value) continue;
      const items = key.endsWith('srcset') ? value.split(',').map(item => item.trim().split(/\s+/)[0]) : [value];
      for (const item of items) {
        if (missing && !/^(?:\/|https?:\/\/|tel:|#)/.test(item)) errors.push('Relative 404 URL ' + item);
        checkReference(item, document.baseURI, el.tagName === 'A');
      }
    }
  }
  const visitedSheets = new Set();
  function inspectSheet(sheet) {
    if (visitedSheets.has(sheet)) return;
    visitedSheets.add(sheet);
    const base = sheet.href || document.baseURI;
    for (const rule of sheet.cssRules) {
      for (const match of rule.cssText.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/gi)) checkReference(match[1], base);
      if (rule.styleSheet) inspectSheet(rule.styleSheet);
    }
  }
  for (const sheet of document.styleSheets) inspectSheet(sheet);
  if (!missing) {
    for(const el of document.querySelectorAll('.hero-copy,.hero-copy *,header,header .word,header button.toggle')){
      const style=getComputedStyle(el);
      if(style.backgroundColor!=='rgba(0, 0, 0, 0)' || style.backgroundImage!=='none') errors.push('Box behind '+el.tagName);
    }
  }
  const floating = document.querySelector('a.float[hidden][inert]');
  if (!floating || floating.href !== document.querySelector('.closing .primary').href ||
      floating.getAttribute('aria-label') !== 'Chat with A25 Gym on WhatsApp') errors.push('Incorrect floating WhatsApp link');
  const messages = {
    "404": "I'd like to ask about joining.",
    "index": "I'd like to ask about joining.",
    "training": "I'd like to ask about Training.",
    "training/strength-training": "I'd like to ask about Strength training.",
    "training/free-weights": "I'd like to ask about Free weights.",
    "training/cardio-and-conditioning": "I'd like to ask about Cardio & conditioning.",
    "training/general-fitness": "I'd like to ask about General fitness.",
    "how-to-join": "I have a question about How to join.",
    "training-guide": "I'd like to ask about the Training guide.",
    "style-inspiration": "I have a question about a photo in Style inspiration.",
    "about": "I read your About page and would like to visit.",
    "faq": "I'd like to ask about FAQ & joining.",
    "contact": "I'm on your Contact page and would like to check opening times."
  };
  const route = location.pathname.slice(1).replace(/\.html$/, '') || 'index';
  for (const link of document.querySelectorAll('a[href*="wa.me"]')) {
    if (new URL(link.href).searchParams.get('text') !== 'Hello A25 Gym, ' + messages[route]) errors.push('Incorrect page prefill');
  }
  if (/\p{Script=Arabic}/u.test(document.documentElement.outerHTML) || document.querySelector('[lang="ar"], [dir="rtl"]')) errors.push('Expected English only');
  const word = document.querySelector('.word');
  if (word.getBoundingClientRect().right >= head.querySelector('.toggle').getBoundingClientRect().left) errors.push('Header collision');
  if (!missing) {
    if (document.querySelector('.hero img').alt !== document.querySelector('.hero picture').dataset.alt) errors.push('Wrong portrait alt');
    const heroLinks = [...document.querySelectorAll('.hero a')];
    if (route === 'index' ? heroLinks.length !== 1 || heroLinks[0].hash !== '#story' : heroLinks.length) errors.push('Hero links');
    const height = route === 'index' ? innerHeight : Math.max(520, innerHeight * .78);
    if (Math.abs(document.querySelector('.hero').offsetHeight - height) > 1) errors.push('Unexpected hero height');
  }
  const current = document.querySelector('#menu [aria-current]');
  if (missing ? current : current?.pathname !== '/' + route + '.html') errors.push('Incorrect current route');
  if (!document.querySelector('.closing').textContent.includes('Opening times are confirmed on WhatsApp.')) errors.push('Missing opening guidance');
  const social='https://www.instagram.com/a25gym/';
  const accounts=[...document.querySelectorAll('a[href*="instagram.com"]')];
  if (accounts.length !== (route==='contact'?3:2) || accounts.some(a=>a.href!==social || !a.closest('footer') && route!=='contact')) errors.push('Unexpected Instagram link');
  for (const a of document.links) {
    if (a.origin !== location.origin && !['www.google.com','wa.me'].includes(a.hostname) && a.protocol!=='tel:' && a.href!==social) errors.push('Unexpected external destination');
  }
  const fonts = [...document.querySelectorAll('link[rel=preload][as=font][type="font/woff2"][crossorigin]')];
  if (fonts.length !== 2 || !['display','body'].every(face =>
    fonts.some(link => link.href === location.origin + '/fonts/' + face + '.woff2'))) errors.push('Incorrect font preloads');
  if (document.styleSheets.length !== 1 || !document.querySelector('link[rel=stylesheet][href$="site.css"]') ||
      !document.querySelector('script[defer][src$="site.js"]')) errors.push('Unexpected CSS or script loading');
  const preloads = [...document.querySelectorAll('link[rel=preload][as=image]')];
  const sources = [...document.querySelectorAll('.hero source, .hero img')];
  if (preloads.length !== sources.length || sources.some(source => !preloads.some(link =>
      link.fetchPriority === 'high' && link.imageSrcset === source.srcset && link.imageSizes === source.sizes &&
      link.type === 'image/webp' && (!source.media || link.media === source.media)))) errors.push('Hero preloads');
  if (document.querySelector('.hero :is(button,.primary,a[href*="wa.me"])')) errors.push('Unexpected hero action');
  if (document.querySelectorAll('.hero h1').length!==1 || document.querySelectorAll('.hero p').length!==1) errors.push('Hero structure');
  if (!document.querySelector('button.toggle[aria-controls="menu"][aria-expanded="false"][aria-label="Open menu"]') || !document.querySelector('dialog#menu')) errors.push('Menu contract');
  if (route==='how-to-join' && document.querySelectorAll('.step').length!==8) errors.push('Joining sequence');
  if (route==='faq' && document.querySelectorAll('main details').length!==9) errors.push('Missing questions');
  if(document.querySelector('.float').tagName!=='A' || document.querySelectorAll('.float').length!==1) errors.push('Floating anchor contract');
  const ratings = [...document.body.textContent.matchAll(/\d\.\d on Google/g)];
  if (ratings.length !== 1 || ratings[0]?.[0] !== '4.6 on Google' ||
      !document.querySelector('.closing').innerText.includes('4.6 on Google') ||
      /\d[\d,]*\s+reviews/i.test(document.body.textContent)) errors.push('Invalid rating or placement');
  const tel = document.querySelector('.closing a[href="tel:+971561122376"]');
  const mapLinks = [...document.querySelectorAll('.closing a')].filter(link => link.hostname === 'www.google.com');
  if (!tel || !['Open in Google Maps','Read our reviews on Google'].every(label => mapLinks.some(link => link.textContent === label))) errors.push('Missing contact details');

  for(const el of document.querySelectorAll('footer summary')) if(el.getBoundingClientRect().height<44) errors.push('Small footer summary');
  for(const el of document.querySelectorAll('footer a')) if(getComputedStyle(el).textDecorationLine.includes('underline')) errors.push('Footer underline at rest');
  if(document.querySelectorAll('footer details').length!==3) errors.push('Missing footer groups');
  if(!document.querySelector('footer .big[aria-hidden="true"]')) errors.push('Missing decorative wordmark');
  const menuRoutes = [...document.querySelectorAll('#menu nav a')].map(a=>a.pathname);
  const order = pages.map(file => missing && file === 'index.html' ? '/' : '/' + file);
  if (menuRoutes.join() !== order.join()) errors.push('Menu routes');
  for (const source of document.querySelectorAll('img, picture source')) {
    if (!source.sizes || source.sizes.includes('auto') || !source.srcset ||
        !source.srcset.split(',').every(item => /-(\d+)\.webp\s+\1w$/.test(item.trim()))) errors.push('Invalid WebP candidates or sizes');
    if (!(Number(source.getAttribute('width')) > 0 && Number(source.getAttribute('height')) > 0)) errors.push('Missing image dimensions');
  }
  for (const image of document.images) {
    const hero = !!image.closest('.hero');
    if (!image.closest('picture') || !image.src.endsWith('.webp') || !image.alt.trim()) errors.push('Incomplete image metadata');
    if (hero ? image.loading === 'lazy' || image.fetchPriority !== 'high' :
        image.loading !== 'lazy' || image.decoding !== 'async') errors.push('Image loading');
  }
  for(const el of document.querySelectorAll('.step picture')) {
    const r=el.getBoundingClientRect();
    if(el.closest('.step').querySelector('.caption').getBoundingClientRect().top < r.bottom-1) errors.push('Portrait must precede step copy');
    if(Math.abs(r.width/r.height-.8)>.015) errors.push('Step image aspect ratio');
  }
  if (trainingPage) {
    for (const selector of ['.foreword','.included','.making','.finishing','.audience','.questions','.enquiry','.closing']) {
      if (!document.querySelector(selector)) errors.push('Missing ' + selector);
    }
    if (document.querySelectorAll('.step').length !== 3 || document.querySelectorAll('main details').length !== 5) errors.push('Incomplete training sections');
    if (![...document.querySelectorAll('h2')].some(h => h.textContent === 'Who it’s for')) errors.push('Missing audience');
    const name = document.querySelector('h1')?.textContent.trim();
    const prefill = "Hello A25 Gym, I'd like to ask about " + name + ".";
    if (![...document.querySelectorAll('a[href^="https://wa.me/"]')].some(link =>
      new URL(link.href).searchParams.get('text') === prefill)) errors.push('Missing exact training enquiry');
  }
  await Promise.all([...urls].map(async href => {
    const url = new URL(href);
    try {
      if (/\.(webp|jpg)$/.test(url.pathname)) {
        // Decode every candidate, even those outside the current viewport or density.
        const img = new Image();
        img.src = url.href;
        await img.decode();
        const width = Number(url.pathname.match(/-(\d+)\.webp$/)?.[1]);
        if (width && img.naturalWidth !== width) errors.push('Wrong width for ' + href);
        if (url.pathname === '/images/whatsapp-preview.jpg' &&
            (img.naturalWidth !== 1200 || img.naturalHeight !== 630)) errors.push('Wrong preview size');
        return;
      }
      const response = await fetch(url, {method:url.hash ? 'GET' : 'HEAD'});
      if (!response.ok) {
        errors.push('Missing ' + href);
      } else if (url.hash) {
        const html = new DOMParser().parseFromString(await response.text(), 'text/html');
        if (!html.getElementById(decodeURIComponent(url.hash.slice(1)))) errors.push('Missing fragment ' + href);
      }
    } catch (error) {
      errors.push('Cannot check ' + href + ' (' + error.message + ')');
    }
  }));
  return errors;
}

async function inspectDetails(page, report, trainingPage) {
  const details = await page.locator('details').all();
  if (trainingPage && !details.length) report('Missing training FAQs');
  for (const item of details) {
    const summary = item.locator(':scope > summary');
    const name = await summary.textContent();
    const wasOpen = await item.evaluate(el => el.open);
    await summary.focus();
    await page.keyboard.press('Enter');
    if (await item.evaluate(el => el.open) === wasOpen) report('Enter failed on ' + name);
    await page.keyboard.press('Space');
    if (await item.evaluate(el => el.open) !== wasOpen) report('Space failed on ' + name);
  }
}

try {
  for (const [route,file,code] of [['/', 'index.html', 200], ['/missing/nested/page/', '404.html', 404]]) {
    const response = await fetch(origin + route);
    if (response.status !== code || await response.text() !== await read(file)) issues.push('Wrong response for ' + route);
  }
  browser = await chromium.launch({executablePath,args:['--no-sandbox']});
  for (const file of files) {
    const route = '/' + file;
    const trainingPage = file.startsWith('training/');
    for (const width of widths) {
      const page = await browser.newPage(mobile(width));
      const report = message => issues.push(route + ' ' + width + ': ' + message);
      page.on('pageerror', error => report(error.message));
      page.on('console', msg => { if (msg.type() === 'error') report(msg.text()); });
      page.on('requestfailed', req => report(req.failure()?.errorText + ' ' + req.url()));
      page.on('response', response => { if (response.status() >= 400) report(response.status() + ' ' + response.url()); });
      page.on('request', request => { if (new URL(request.url()).origin !== origin) report('Remote request ' + request.url()); });
      await page.goto(origin + route);
      await page.evaluate(() => document.fonts.ready);
      if (file !== '404.html') await page.evaluate(decodeHero);
      const content = await page.evaluate(() => document.documentElement.outerHTML + '\n' + document.body.innerText);
      if (forbidden.test(content)) report('Unverified facility reference');
      (await page.evaluate(inspectLayout)).forEach(report);
      (await page.evaluate(inspectReferences, {trainingPage,site,pages})).forEach(report);
      if (width === widths[0]) {
        const description = await page.locator('meta[name=description]').getAttribute('content');
        if (descriptions.has(description)) report('Duplicate meta description');
        descriptions.add(description);
      }
      (await page.evaluate(inspectContrast)).forEach(report);
      for (const disclosure of await page.locator('details').all()) {
        await disclosure.evaluate(el => el.open = true);
        (await page.evaluate(inspectLayout)).forEach(report);
        (await page.evaluate(inspectContrast)).forEach(report);
        await disclosure.evaluate(el => el.open = false);
      }
      const floating = page.locator('.float');
      if (await floating.isVisible() || !await floating.evaluate(el => el.inert)) report('Floating link active at the hero');
      const action=await page.locator('.closing .primary').getAttribute('href');
      if ((await page.locator('a.float').getAttribute('href'))!==action || !action.startsWith('https://wa.me/971561122376?text=')) report('Page action mismatch');
      await page.evaluate(() => scrollTo(0, document.querySelector('.hero').offsetHeight - 18));
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      if (await floating.isVisible() || !await floating.evaluate(el => el.inert)) report('Link active before hero fully out');
      await page.evaluate(() => scrollTo(0, document.querySelector('.hero').offsetHeight + 10));
      await floating.waitFor({state:'visible'});
      if (await floating.evaluate(el => el.inert || el.tagName!=='A' || el.offsetWidth < 44 || el.offsetHeight < 44 || !document.querySelector('header.past-hero') || el.href!==document.querySelector('.closing .primary').href || el.getBoundingClientRect().bottom>innerHeight-12 || el.getBoundingClientRect().right>innerWidth-12)) report('Invalid floating link or header after hero');
      if (width===390) {
        await page.emulateMedia({reducedMotion:'reduce'});
        if(file==='index.html') {
          const lanes = await page.locator('.rack .lane').all();
          if (lanes.length!==4) report('Expected four training links');
          for(const lane of lanes) {
            const valid = await lane.evaluate(el => {
              const name = el.getAttribute('aria-labelledby');
              return el.pathname.startsWith('/training/') && el.querySelector('picture').dataset.image===name &&
                el.querySelector('h3').id===name && el.offsetWidth>=44 && el.offsetHeight>=44;
            });
            if (!valid) report('Training directory mismatch');
          }
        }
        if (file==='style-inspiration.html') {
          const zoom=page.getByRole('button',{name:'Enlarge image 1'});
          await zoom.click();
          (await page.evaluate(inspectLayout)).forEach(report);
          (await page.evaluate(inspectContrast)).forEach(report);
          await page.keyboard.press('ArrowRight');
          if (await page.locator('#viewer picture').getAttribute('data-image')!=='detail-1') report('Album arrow');
          await page.getByRole('button',{name:'Previous image'}).click();
          if (await page.locator('#viewer picture').getAttribute('data-image')!=='gallery-2') report('Album button');
          await page.keyboard.press('Escape');
          await page.waitForFunction(()=>document.querySelectorAll('.gallery picture').length===4 && document.activeElement===document.querySelector('.zoom'));
        }
      }
      if (trainingPage && width===390) {
        await page.getByRole('button',{name:'Next detail'}).click();
        await page.waitForFunction(()=>document.querySelector('.reel').scrollLeft>100);
        await page.getByRole('button',{name:'Previous detail'}).click();
        await page.waitForFunction(()=>document.querySelector('.reel').scrollLeft<2);
      }
      await page.evaluate(()=>scrollTo(0,0));
      await floating.waitFor({state:'hidden'});
      if (!await floating.evaluate(el=>el.inert)) report('Floating link not inert on return');
      // Align to the top so even the short error page has passed its directory.
      await page.locator('.closing .primary').evaluate(el => el.scrollIntoView({block:'start',behavior:'instant'}));
      await floating.waitFor({state:'visible'});
      await inspectDetails(page, report, trainingPage);
      await page.evaluate(()=>scrollTo(0,0));
      await floating.waitFor({state:'hidden'});
      const toggle = page.getByRole('button',{name:'Open menu'});
      await toggle.click();
      if (!await page.getByRole('dialog').isVisible() || await toggle.getAttribute('aria-expanded') !== 'true') report('Menu failed to open');
      (await page.evaluate(inspectLayout)).forEach(report);
      (await page.evaluate(inspectContrast)).forEach(report);
      const menuItems=page.locator('#menu a,#menu button');
      await menuItems.last().focus();
      await page.keyboard.press('Tab');
      if(!await menuItems.first().evaluate(el=>el===document.activeElement)) report('Tab escaped menu');
      await page.keyboard.press('Shift+Tab');
      if(!await menuItems.last().evaluate(el=>el===document.activeElement)) report('Shift+Tab escaped menu');
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('dialog[open]') && document.activeElement === document.querySelector('.toggle'));
      await page.close();
    }
    for(const width of [768,1280]) {
      const page = await browser.newPage({viewport:{width,height:900}});
      await page.goto(origin + route);
      await page.evaluate(()=>document.fonts.ready);
      (await page.evaluate(inspectContrast)).forEach(e=>issues.push(route+' '+width+': '+e));
      const errors = await page.evaluate(()=>{
        const failures=[];
        if (document.documentElement.scrollWidth>innerWidth) failures.push('Overflow');
        const visible = document.querySelector('footer .columns');
        if (document.querySelector('footer .big').scrollWidth>document.querySelector('footer .big').clientWidth+1) failures.push('Desktop wordmark width');
        if (visible.children.length!==3 || !visible.offsetHeight || document.querySelector('footer .compact').offsetHeight) failures.push('Desktop footer');
        for(const a of visible.querySelectorAll('a')) if(a.offsetHeight<44 || a.offsetWidth<44 || a.getBoundingClientRect().right>innerWidth+1 || getComputedStyle(a).textDecorationLine!=='none' || a.scrollWidth>a.offsetWidth+1) failures.push('Footer links');
        for(const [i,step] of [...document.querySelectorAll('.step')].entries()) {
          const img = step.querySelector('picture').getBoundingClientRect();
          const label = step.querySelector('.caption').getBoundingClientRect();
          if (Math.abs(img.width/img.height-.8)>.015 || (img.left<label.left)!==(i%2===0)) failures.push('Step layout');
        }
        return failures;
      });
      issues.push(...errors.map(e=>route+' '+width+': '+e));
      await page.close();
    }
    if (trainingPage) {
      const page = await browser.newPage({...mobile(390), javaScriptEnabled:false});
      await page.goto(origin + route);
      await inspectDetails(page, message => issues.push(route + ' without JavaScript: ' + message), true);
      await page.close();
    }
    console.log(route, widths.join('/'));
  }
} finally {
  await browser?.close();
  server.close();
}
console.log(issues.length ? issues.join('\n') : 'ALL OK at 360/390/430 on ' + files.length +
  ' pages including 404. Verified metadata, links, images, text, tap targets, overflow, browser errors, contrast, menu, footer and contact details.');
process.exitCode = issues.length ? 1 : 0;
