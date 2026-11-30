import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// Exercise the real hook and animation with a deterministic frame clock and
// minimal DOM/hook adapters; actual page rendering is also checked in-browser.
const root = new URL('../', import.meta.url);
const utility = fs.readFileSync(new URL('src/utils/scroll.js', root), 'utf8').replaceAll('export function ', 'function ');
const hook = fs.readFileSync(new URL('src/hooks/useCaseSectionNavigation.js', root), 'utf8')
  .replace(/^import .*;\n/gm, '').replace('export default function ', 'function ');

function scenario({ height = 600, contentHeight = 4600, positions = [100, 1000, 2000, 3000, 4300] } = {}) {
  let time = 0, nextFrame = 0, state, writes = 0;
  const pending = new Map(), cleanups = [], updates = [];
  class Surface {
    listeners = new Map();
    addEventListener(name, fn) {
      const list = this.listeners.get(name) ?? new Set();
      list.add(fn); this.listeners.set(name, list);
    }
    removeEventListener(name, fn) { this.listeners.get(name)?.delete(fn); }
    dispatch(name, event = {}) { for (const fn of this.listeners.get(name) ?? []) fn({ target: this, ...event }); }
    closest() { return null; }
  }
  const window = new Surface();
  Object.assign(window, {
    performance: { now: () => time }, location: { hash: '' },
    requestAnimationFrame: fn => { const id = ++nextFrame; pending.set(id, fn); return id; },
    cancelAnimationFrame: id => pending.delete(id),
  });
  const scroll = new Surface();
  let top = 0;
  Object.assign(scroll, {
    clientHeight: height, clientTop: 0, scrollHeight: contentHeight,
    getBoundingClientRect: () => ({ top: 0 }),
    contains: target => target === scroll || sections.includes(target),
  });
  Object.defineProperty(scroll, 'scrollTop', {
    get: () => top,
    set: value => {
      const next = Math.max(0, Math.min(value, scroll.scrollHeight - scroll.clientHeight));
      writes++;
      if (next !== top) { top = next; scroll.dispatch('scroll'); }
    },
  });
  const sections = positions.map((position, index) => ({
    id: `section-${index}`, position,
    getBoundingClientRect() { return { top: this.position - top }; },
  }));
  const page = {
    querySelector: selector => sections.find(({ id }) => selector === `#${id}`),
    closest: () => scroll,
  };
  const document = { body: new Surface() };
  const context = vm.createContext({
    window, document,
    ResizeObserver: class { observe() {} disconnect() {} },
    useCallback: fn => fn,
    useRef: initial => ({ current: initial }),
    useState: initial => {
      state = initial;
      return [state, next => { const value = typeof next === 'function' ? next(state) : next; if (value !== state) updates.push(value); state = value; }];
    },
    useEffect: fn => { const cleanup = fn(); if (cleanup) cleanups.push(cleanup); },
  });
  vm.runInContext(`${utility}\n${hook}\nthis.result = useCaseSectionNavigation(input);`,
    Object.assign(context, { input: { pageRef: { current: page }, scrollRootRef: { current: scroll }, sectionLinks: sections.map(({ id }) => ({ id })) } }));
  const step = (ms = 16) => {
    time += ms;
    const callbacks = [...pending.values()]; pending.clear();
    callbacks.forEach(fn => fn(time));
  };
  const flush = () => {
    let count = 0;
    while (pending.size && count++ < 200) step();
    assert.equal(pending.size, 0, 'animation and ScrollSpy must go idle');
  };
  flush(); updates.length = 0;
  return {
    scroll, window, document, sections, updates, pending, step, flush,
    click: index => context.result.handleSectionNavigation({ preventDefault() {} }, `section-${index}`),
    active: () => state, writes: () => writes,
    cleanup: () => cleanups.reverse().forEach(fn => fn()),
  };
}

const navigation = scenario();
navigation.click(4);
assert.equal(navigation.active(), 'section-4', 'click highlights immediately');
for (let i = 0; i < 40; i++) {
  navigation.step();
  assert.equal(navigation.active(), 'section-4', 'no intermediate highlight during animation');
}
navigation.flush();
assert.equal(navigation.scroll.scrollTop, 4000, 'bottom destination is clamped to actual scroll range');
navigation.scroll.dispatch('scroll'); navigation.flush();
assert.equal(navigation.active(), 'section-4', 'late final scroll event must not reset bottom selection');
assert.deepEqual(navigation.updates, ['section-4']);
navigation.scroll.scrollTop = 1900; navigation.flush();
assert.equal(navigation.active(), 'section-1', 'manual scroll restores ScrollSpy');
navigation.scroll.scrollTop = 4000; navigation.flush();
assert.equal(navigation.active(), 'section-4', 'manual scroll to bottom selects the final section');

const sharedBottom = scenario({ positions: [100, 1000, 2000, 4200, 4400] });
sharedBottom.click(3); sharedBottom.flush();
sharedBottom.scroll.dispatch('scroll'); sharedBottom.flush();
assert.equal(sharedBottom.active(), 'section-3', 'clicking a clamped penultimate section must not select the final section');
sharedBottom.click(4); sharedBottom.flush();
assert.equal(sharedBottom.active(), 'section-4', 'two destinations sharing the scroll limit remain independently selectable');
sharedBottom.scroll.scrollTop = 1900; sharedBottom.flush();
assert.equal(sharedBottom.active(), 'section-1', 'shared scroll limit does not leave ScrollSpy locked');

const rapid = scenario();
rapid.click(4); rapid.step(200); rapid.click(2); rapid.step(50); rapid.click(1); rapid.flush();
assert.equal(rapid.active(), 'section-1');
assert.equal(rapid.scroll.scrollTop, 968, 'latest click wins without competing animations');
assert.deepEqual(rapid.updates, ['section-4', 'section-2', 'section-1']);
rapid.click(1); rapid.flush();
assert.equal(rapid.pending.size, 0, 'same-position navigation completes without waiting for a scroll event');
rapid.scroll.scrollTop = 2100; rapid.flush();
assert.equal(rapid.active(), 'section-2', 'same-position click does not leave ScrollSpy locked');

for (const input of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
  const interrupted = scenario();
  interrupted.click(4); interrupted.step(200);
  if (input === 'keydown') interrupted.window.dispatch(input, { key: 'PageDown', target: interrupted.document.body });
  else interrupted.scroll.dispatch(input);
  interrupted.scroll.scrollTop = 1100;
  interrupted.flush();
  assert.equal(interrupted.active(), 'section-1', `${input} interruption restores ScrollSpy`);
  const writes = interrupted.writes();
  interrupted.step(2000);
  assert.equal(interrupted.writes(), writes, `${input} stops animation writes`);
}

const moving = scenario();
moving.click(3); moving.step(300); moving.sections[3].position += 240; moving.scroll.scrollHeight += 240; moving.flush();
assert.equal(moving.scroll.scrollTop, 3208, 'destination follows content moving during the animation');

const short = scenario({ contentHeight: 400, positions: [0, 100, 200, 280, 350] });
short.click(4); short.flush();
assert.equal(short.active(), 'section-4', 'non-scrollable page preserves click selection and completes');
assert.equal(short.scroll.scrollTop, 0);

const destroyed = scenario();
destroyed.click(4); destroyed.step(200); destroyed.cleanup();
assert.equal(destroyed.pending.size, 0, 'unmount cancels scheduled work');
assert.equal([...destroyed.scroll.listeners.values()].reduce((sum, list) => sum + list.size, 0), 0);
assert.equal([...destroyed.window.listeners.values()].reduce((sum, list) => sum + list.size, 0), 0);
const writes = destroyed.writes(); destroyed.step(2000);
assert.equal(destroyed.writes(), writes, 'unmounted page cannot keep moving shared scroll root');
console.log('TOC regression checks passed: immediate selection, no intermediate highlights, bottom clamp, late events, manual ScrollSpy, rapid clicks, same-position click, wheel/touch/pointer/keyboard interruption, moving content, short pages and cleanup.');
