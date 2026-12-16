// Each stop consumes native scroll distance. Move the following sections with
// the current one, so even a short section never exposes an empty spacer.
(() => {
  'use strict';
  const enabled = matchMedia('(min-width:701px) and (prefers-reduced-motion:no-preference)');
  const coarse = matchMedia('(pointer:coarse)');
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;width:0;height:100lvh;visibility:hidden;pointer-events:none';
  document.body.append(probe);
  let width = innerWidth;
  const query = new URLSearchParams(location.search);
  const override = query.has('hold') ? Number(query.get('hold')) : NaN;
  const defaults = {'project-1':5, 'project-2':5, 'project-3':10, misc:5, 'project-4':10, 'project-7':0, 'project-8':0};
  const sections = [...document.querySelectorAll('main > section:not(.intro), footer.contact')];
  const stops = sections.filter(el => el.id in defaults).map(el => {
    const gap = document.createElement('div');
    gap.setAttribute('aria-hidden', 'true');
    const vh = defaults[el.id] && [0,5,10,15,20].includes(override) ? override : defaults[el.id];
    return {el, gap, vh, start:0, length:0};
  });
  const animations = [];
  let active = false;
  let timeline = window.ScrollTimeline && new ScrollTimeline({source:document.documentElement});
  const travel = (stop, y) => Math.max(0, Math.min(stop.length, y - stop.start));
  // The animated anchors must keep advancing even when the artwork stands still.
  window.projectHoldTravel = id => {
    const stop = stops.find(s => s.el.id === id);
    return active && stop ? travel(stop, scrollY) : 0;
  };

  // Koch supplies its existing pin travel. Keep the outer padding, artwork
  // and footer together instead of pinning the board inside the section.
  const koch = stops.find(s => s.el.id === 'project-8');
  if (koch && override !== 0) {
    window.setKochTravel = length => {
      const px = Math.max(0, Math.round(length));
      if (koch.px === px) return;
      koch.px = px;
      measure();
    };
  }

  const nostra = stops.find(s => s.el.id === 'project-7');
  if (nostra && override !== 0) {
    window.setNostraTravel = (length, delay) => {
      const px = Math.max(0, Math.round(length));
      if (nostra.px === px && nostra.delay === delay) return;
      nostra.px = px;
      nostra.delay = delay;
      measure();
    };
  }

  let lastShift;
  function update() {
    if (!active) return;
    const y = scrollY;
    const shift = stops.reduce((sum, s) => sum + travel(s, y), 0);
    if (shift === lastShift) return;
    lastShift = shift;
    let prior = 0;
    for (const el of sections) {
      const stop = stops.find(s => s.el === el);
      const offset = shift - prior;
      if (!timeline) el.style.translate = '0 ' + offset + 'px';
      // Hash navigation should target the natural document position.
      el.style.scrollMarginTop = offset + 'px';
      if (stop) prior += stop.length;
    }
  }

  function measure() {
    lastShift = undefined;
    animations.splice(0).forEach(a => a.cancel());
    for (const el of sections) {
      el.style.removeProperty('translate');
      el.style.removeProperty('scroll-margin-top');
    }
    const height = probe.offsetHeight || innerHeight;
    active = enabled.matches && stops.some(s => s.vh);
    for (const s of stops) {
      if (!active) { s.gap.remove(); continue; }
      s.length = s === koch || s === nostra ? (s.px || 0) : Math.round(height * s.vh / 100);
      if (!s.length) { s.gap.remove(); continue; }
      s.gap.style.height = s.length + 'px';
      if (!s.gap.isConnected) s.el.after(s.gap);
    }
    if (!active) return;
    const max = document.documentElement.scrollHeight - height;
    const moving = stops.filter(s => s.length);
    for (const s of moving) s.start = s.el.getBoundingClientRect().top + scrollY + (s.delay || 0);
    // When the last project and footer together fit inside a tall screen,
    // hold at their last reachable position without adding a blank tail.
    if (koch.length) koch.start = Math.min(koch.start, max - koch.length);
    if (moving.at(-1).start + moving.at(-1).length > max) {
      active = false;
      for (const s of stops) s.gap.remove();
      return;
    }
    if (timeline && max > 0) {
      // Tall windows can push Koch back into the previous hold.
      // Sample their combined travel at every slope change, just as update() does.
      const points = new Set([0, max]);
      for (const s of moving) {
        points.add(Math.max(0, Math.min(max, s.start)));
        points.add(Math.max(0, Math.min(max, s.start + s.length)));
      }
      const samples = [...points].sort((a,b) => a-b).map(y => ({
        offset: y / max,
        shift: moving.reduce((sum,s) => sum + travel(s,y), 0)
      }));
      let prior = 0;
      try {
        for (const el of sections) {
          const frames = samples.map(({offset,shift}) => ({
            offset, translate: '0 ' + (shift - prior) + 'px'
          }));
          animations.push(el.animate(frames, {timeline, fill:'both'}));
          prior += stops.find(s => s.el === el)?.length || 0;
        }
      } catch {
        // Use the existing scroll handler for all sections, never a partial timeline.
        animations.splice(0).forEach(a => a.cancel());
        timeline = null;
      }
    }
    update();
  }
  addEventListener('scroll', update, {passive:true});
  enabled.addEventListener('change', measure);
  addEventListener('resize', () => {
    if (coarse.matches && width === innerWidth) return;
    width = innerWidth;
    measure();
  });
  screen.orientation?.addEventListener('change', measure);
  const observer = new ResizeObserver(measure);
  for (const el of [...sections,document.querySelector('#intro')]) observer.observe(el);
  measure();
})();
