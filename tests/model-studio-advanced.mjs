import assert from 'node:assert/strict';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const url = process.env.STUDIO_URL || 'http://127.0.0.1:18856/v2/';
const fixture = 'v2/tests/fixtures/khronos/SimpleSkin/glTF';
const artifacts = process.env.STUDIO_ARTIFACTS || 'viewer-smoke-artifacts/v2-advanced';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
function monitor(page) { page.on('pageerror', error => errors.push(error.message)); }
async function ready(page) {
  await page.goto(url);
  await page.locator('#model-canvas[data-ready="true"]').waitFor();
}
async function frame(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  return page.locator('#model-canvas').screenshot({ style: '#inspector { visibility:hidden; }' });
}
async function setValue(input, value) {
  await input.evaluate((el, next) => {
    el.value = next;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}
function touchPoint(box, id) {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, id };
}
try {
  await mkdir(artifacts, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1060, height: 804 }, reducedMotion: 'reduce', ignoreHTTPSErrors: process.env.STUDIO_PRIVATE_CA === '1' });
  monitor(page);
  await ready(page);
  const original = await frame(page);
  for (const look of ['wireframe', 'material-id']) {
    await page.locator('#look').selectOption(look);
    assert.notDeepEqual(await frame(page), original);
  }
  await page.locator('#look').selectOption('original');
  assert.deepEqual(await frame(page), original);

  await page.locator('#light-details summary').click();
  await page.locator('#lighting').selectOption('duotone');
  const warm = await frame(page);
  assert.notDeepEqual(warm, original);
  await setValue(page.locator('#key-angle'), '76');
  assert.notDeepEqual(await frame(page), warm);
  await page.locator('#reset-light').click();
  assert.deepEqual(await frame(page), warm);
  await page.locator('#outline').check();
  assert.notDeepEqual(await frame(page), warm);
  await page.locator('#vignette').check();
  const capture = page.waitForEvent('download');
  await page.locator('#capture-png').click();
  const png = await capture;
  assert.equal(png.suggestedFilename(), 'Studio sample.png');
  await png.saveAs(artifacts + '/frame.png');
  const pixels = await readFile(artifacts + '/frame.png');
  assert.equal(pixels.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert(pixels.length > 4000);
  await page.locator('#outline').uncheck();
  await page.locator('#vignette').uncheck();

  await page.locator('#colour-guide summary').click();
  await page.locator('#palette-mode').selectOption('triadic');
  const swatches = page.locator('#palette-swatches button');
  assert.equal(await swatches.count(), 6);
  const colour = await swatches.first().innerText();
  await swatches.first().click();
  assert.equal(await page.locator('#backdrop-colour').inputValue(), colour);

  const fileNames = await readdir(fixture);
  const modelName = fileNames.find(name => name.endsWith('.gltf'));
  const source = JSON.parse(await readFile(fixture + '/' + modelName, 'utf8'));
  const duration = Math.max(...source.animations[0].samplers.map(sampler => source.accessors[sampler.input].max[0]));
  source.animations[0].name = 'Original movement';
  source.animations.push({ ...source.animations[0], name: 'Second movement' });
  const files = [];
  for (const name of fileNames) {
    files.push({ name, mimeType: 'application/octet-stream', buffer: name === modelName
      ? Buffer.from(JSON.stringify(source)) : await readFile(fixture + '/' + name) });
  }
  await page.locator('#files').setInputFiles(files);
  await page.waitForFunction(name => document.querySelector('#model-name').textContent === name, modelName);
  await page.locator('#animation-editor summary').click();
  assert.equal(await page.locator('#animation-clip option').count(), 2);
  await page.locator('#animation-clip').selectOption('1');
  await setValue(page.locator('#clip-time'), '500');
  assert.equal(await page.locator('#clip-readout').innerText(), (duration / 2).toFixed(2) + ' / ' + duration.toFixed(2) + ' s');
  assert.equal(await page.locator('#play-animation').isChecked(), false);
  const halfway = await frame(page);
  await setValue(page.locator('#clip-time'), '250');
  assert.notDeepEqual(await frame(page), halfway, 'Seeking evaluates skinned animation');

  const pose = page.getByText('Pose and edit parts', { exact: true });
  await pose.click();
  const bones = page.locator('#model-part option').filter({ hasText: '· Bone' });
  assert(await bones.count() > 0, 'Rig bones are selectable');
  await page.locator('#model-part').selectOption(await bones.last().getAttribute('value'));
  const angle = page.locator('[data-transform="rotate"][data-axis="2"]');
  const before = await frame(page);
  await angle.fill('35');
  await angle.press('Tab');
  assert.notDeepEqual(await frame(page), before, 'Local bone rotation moves the posed skin');
  await page.locator('#undo-model-edit').click();
  assert.equal(await angle.inputValue(), '0');
  assert.deepEqual(await frame(page), before);
  await page.locator('#redo-model-edit').click();
  assert.equal(await angle.inputValue(), '35');
  const saving = page.waitForEvent('download');
  await page.locator('#save-pose').click();
  const saved = await saving;
  await saved.saveAs(artifacts + '/pose.json');
  await page.locator('#reset-pose').click();
  assert.equal(await angle.inputValue(), '0');
  await page.locator('#pose-file').setInputFiles(artifacts + '/pose.json');
  await page.waitForFunction(() => document.querySelector('[data-transform="rotate"][data-axis="2"]').value === '35');
  const mesh = page.locator('#model-part option').filter({ hasText: '· Mesh' }).first();
  await page.locator('#model-part').selectOption(await mesh.getAttribute('value'));
  await page.locator('#palette-target').selectOption('part');
  await swatches.first().click();
  assert.equal(await page.locator('#part-tint').inputValue(), colour);
  await page.locator('#part-hidden').check();
  await page.locator('#undo-model-edit').click();
  assert.equal(await page.locator('#part-hidden').isChecked(), false);
  await page.locator('#clip-loop').selectOption('once');
  await page.locator('#clip-speed').selectOption('2');
  await setValue(page.locator('#clip-time'), '995');
  await page.locator('#play-animation').check();
  await page.waitForFunction(() => !document.querySelector('#play-animation').checked);
  assert.equal(await page.locator('#clip-readout').innerText(), duration.toFixed(2) + ' / ' + duration.toFixed(2) + ' s');

  const phone = await browser.newPage({ viewport: { width: 390, height: 690 }, isMobile: true, hasTouch: true, ignoreHTTPSErrors: process.env.STUDIO_PRIVATE_CA === '1' });
  monitor(phone);
  await ready(phone);
  const reticle = phone.locator('#precisionButton');
  const menu = phone.locator('#precisionMenu');
  const position = touchPoint(await reticle.boundingBox(), 1);
  const cdp = await phone.context().newCDPSession(phone);
  const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  await touch('touchStart', [position]);
  await menu.waitFor();
  const pads = menu.getByRole('menuitem', { name: 'Dual pads' });
  await touch('touchMove', [touchPoint(await pads.boundingBox(), 1)]);
  assert(await pads.evaluate(node => node.classList.contains('selected')), 'Press-drag highlights the visible sector');
  await touch('touchEnd', []);
  await phone.locator('#precisionInstrument[data-mode="dual"]').waitFor();
  const a = touchPoint(await phone.locator('[data-pad-axis="yaw"]').boundingBox(), 2);
  const b = touchPoint(await phone.locator('[data-pad-axis="pitch"]').boundingBox(), 3);
  const view = phone.locator('#precisionValue');
  const originalView = await view.innerText();
  await touch('touchStart', [a]);
  await touch('touchStart', [a, b]);
  await touch('touchMove', [{ ...a, x: a.x + 30 }, { ...b, y: b.y - 45 }]);
  await touch('touchEnd', []);
  assert.notEqual(await view.innerText(), originalView);
  const axes = text => text.match(/-?[\d.]+/g).map(Number);
  const [initialYaw, initialPitch] = axes(originalView);
  const [yaw, pitch] = axes(await view.innerText());
  assert(yaw < initialYaw && pitch < initialPitch, 'Both fingers move their own camera axis');
  await phone.keyboard.press('Escape');
  assert.equal(await phone.locator('#precisionInstrument').isVisible(), false);
  await phone.locator('#undoCamera').tap();
  await reticle.tap();
  await menu.getByRole('menuitem', { name: 'Dual pads' }).tap();
  assert.equal(await view.innerText(), originalView, 'Both movements undo as one camera gesture');
  assert.deepEqual(errors, []);
  console.log('Verified advanced renders, lighting, palette, capture, two clips, scrubbing, bone pose, undo/redo, pose round trip and two-finger radial controls.');
} finally {
  await browser.close();
}
