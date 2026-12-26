/* Small renderer for the page templates: {{values}}, sc-if, sc-for and shared components. */
(() => {
  class DCLogic {
    constructor(props) { this.props = props || {}; }
    setState(next) { Object.assign(this.state, next); this.redraw(); }
  }
  const words = { true: true, false: false };
  const look = (key, scope) => { key = key.trim(); return key in words ? words[key] : key.split('.').reduce((v, k) => v == null ? v : v[k], scope); };
  const fill = (text, scope) => {
    const whole = text.match(/^\{\{([^}]*)\}\}$/);
    return whole ? look(whole[1], scope) : text.replace(/\{\{([^}]*)\}\}/g, (_, k) => look(k, scope) ?? '');
  };
  function draw(node, scope, out) {
    if (node.nodeType === 3) { out.append(document.createTextNode(fill(node.data, scope) ?? '')); return; }
    if (node.nodeType !== 1) return;
    const kids = (s, target) => node.childNodes.forEach(c => draw(c, s, target));
    const tag = node.localName;
    if (tag === 'sc-if') { if (fill(node.getAttribute('value'), scope)) kids(scope, out); return; }
    if (tag === 'sc-for') { fill(node.getAttribute('list'), scope).forEach(item => kids({ ...scope, [node.getAttribute('as')]: item }, out)); return; }
    if (tag === 'dc-import') {
      const host = document.createElement('div'); out.append(host);
      fetch(node.getAttribute('name').toLowerCase() + '.html').then(r => r.text()).then(html =>
        mount(new DOMParser().parseFromString(html, 'text/html'), host, { start: node.getAttribute('start') }));
      return;
    }
    const el = document.createElementNS(node.namespaceURI, node.localName); let value;
    for (const { name, value: raw } of [...node.attributes]) {
      const v = fill(raw, scope);
      if (/^on/.test(name)) { el.addEventListener(name === 'onchange' ? 'input' : name.slice(2), v); }
      else { el.setAttribute(name, v); if (name === 'value') value = v; }
    }
    kids(scope, el);
    if (value !== undefined && 'value' in el) el.value = value;
    out.append(el);
  }
  const FOCUS = 'a,button,input,select';
  function mount(doc, host, props) {
    const nodes = doc.querySelector('template').content.childNodes;
    const Component = new Function('DCLogic', doc.querySelector('[data-logic]').textContent + ';return Component')(DCLogic);
    const c = new Component(props);
    c.redraw = () => {
      const active = document.activeElement, at = host.contains(active) ? [...host.querySelectorAll(FOCUS)].indexOf(active) : -1;
      const caret = at >= 0 && active.matches('input') ? active.selectionStart : null;
      const spots = [...host.querySelectorAll('[data-scroll]')].map(e => [e.dataset.scroll, e.scrollTop]);
      const next = document.createDocumentFragment(), values = c.renderVals();
      nodes.forEach(n => draw(n, values, next));
      host.replaceChildren(next);
      spots.forEach(([k, y]) => { const e = host.querySelector(`[data-scroll="${k}"]`); if (e) e.scrollTop = y; });
      if (at >= 0) {
        const again = host.querySelectorAll(FOCUS)[at];
        if (again && again.localName === active.localName) { again.focus({ preventScroll: true }); if (caret !== null) again.setSelectionRange(caret, caret); }
      }
    };
    c.redraw();
  }
  mount(document, document.getElementById('page'), { start: location.hash.slice(1) || undefined });
})();
