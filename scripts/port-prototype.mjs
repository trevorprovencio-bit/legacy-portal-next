// One-time port of the clickable prototype into React components.
// Reads scripts/prototype-boards.js (the prototype's screens, with fake names already applied)
// and writes one component per screen to src/components/boards/, their styles to
// src/app/boards.css, and the class list to src/lib/classes.json.
// After the port, the generated files are ordinary source: edit them directly.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { parseDocument } from 'htmlparser2';
import postcss from 'postcss';
import prefixer from 'postcss-prefix-selector';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'scripts/prototype-boards.js'), 'utf8'), ctx);
const BOARDS = ctx.window.__BOARDS;

const OUT = path.join(ROOT, 'src/components/boards');
fs.mkdirSync(OUT, { recursive: true });

const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
const ONLY_HOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
const HANDWRITTEN = new Set(['Sidebar']); // rebuilt by hand in src/components/shell
const SKIP = (n) => n.startsWith('Class-'); // class pages become one dynamic route

const EVENTS = {
  click: 'onClick', change: 'onChange', input: 'onInput', keydown: 'onKeyDown', keyup: 'onKeyUp', submit: 'onSubmit',
  focus: 'onFocus', blur: 'onBlur', mouseenter: 'onMouseEnter', mouseleave: 'onMouseLeave', scroll: 'onScroll',
};
const ATTR = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength',
  colspan: 'colSpan', rowspan: 'rowSpan', autocomplete: 'autoComplete', autofocus: 'autoFocus',
  crossorigin: 'crossOrigin', 'xlink:href': 'xlinkHref', 'xmlns:xlink': 'xmlnsXlink', viewbox: 'viewBox',
  preserveaspectratio: 'preserveAspectRatio', enterkeyhint: 'enterKeyHint', inputmode: 'inputMode',
  spellcheck: 'spellCheck', datetime: 'dateTime',
};
const BOOL = new Set(['disabled', 'hidden', 'required', 'readOnly', 'multiple', 'open', 'autoFocus', 'checked', 'selected']);
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

function expr(e, scope, used) {
  e = e.trim();
  if (/^(true|false|null)$/.test(e) || /^-?\d+(\.\d+)?$/.test(e) || /^'.*'$|^".*"$/.test(e)) return e;
  const parts = e.split('.');
  if (!scope.has(parts[0])) used.add(parts[0]);
  return parts.join('?.');
}
const js = (s) => JSON.stringify(s);
function interpTemplate(str, scope, used) {
  let out = '`';
  let last = 0;
  str.replace(HOLE, (m, e, i) => {
    out += str.slice(last, i).replace(/[`\\$]/g, (c) => '\\' + c);
    out += '${T(' + expr(e, scope, used) + ')}';
    last = i + m.length;
    return m;
  });
  out += str.slice(last).replace(/[`\\$]/g, (c) => '\\' + c) + '`';
  return out;
}
const hasHole = (s) => /\{\{/.test(s);

function styleObj(str, scope, used) {
  const decls = [];
  let depth = 0, cur = '';
  for (const ch of str) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { decls.push(cur); cur = ''; } else cur += ch;
  }
  decls.push(cur);
  const props = [];
  for (const d of decls) {
    const i = d.indexOf(':');
    if (i < 0) continue;
    const k = d.slice(0, i).trim();
    const v = d.slice(i + 1).trim();
    if (!k) continue;
    const key = k.startsWith('--') ? js(k) : camel(k.replace(/^-(webkit|moz|ms)-/, (_, p) => (p === 'ms' ? 'ms-' : p[0].toUpperCase() + p.slice(1) + '-')).replace(/^([A-Z])/, (c) => c));
    const val = hasHole(v) ? interpTemplate(v, scope, used) : js(v);
    props.push(`${key}: ${val}`);
  }
  return `{{ ${props.join(', ')} }}`;
}

function attrsOf(el, scope, used) {
  const tag = el.name;
  const raw = el.attribs || {};
  const keys = Object.keys(raw).map((k) => k.toLowerCase());
  const hasHandler = keys.some((k) => k === 'onchange' || k === 'oninput');
  const out = [];
  for (const [name0, val] of Object.entries(raw)) {
    const lname = name0.toLowerCase();
    if (lname.startsWith('hint-')) continue;
    const whole = ONLY_HOLE.exec(val);
    if (/^on[a-z]+$/.test(lname)) {
      const ev = EVENTS[lname.slice(2)] || 'on' + lname.slice(2, 3).toUpperCase() + lname.slice(3);
      if (whole) out.push(`${ev}={${expr(whole[1], scope, used)}}`);
      continue;
    }
    let name = ATTR[lname] || (lname.startsWith('data-') || lname.startsWith('aria-') ? lname : camel(name0.includes('-') ? lname : name0));
    if (lname === 'style') { out.push(`style=${styleObj(val, scope, used)}`); continue; }
    if (name === 'href') {
      const v = whole ? `R(${expr(whole[1], scope, used)})` : hasHole(val) ? `R(${interpTemplate(val, scope, used)})` : js(val.endsWith('.dc.html') || val.includes('.dc.html#') ? 'ROUTE:' + val : val);
      out.push(`href={${v}}`);
      continue;
    }
    if (name === 'src' && (tag === 'img' || tag === 'source' || tag === 'video')) {
      const v = whole ? expr(whole[1], scope, used) : hasHole(val) ? interpTemplate(val, scope, used) : js(val);
      out.push(`src={P(${v})}`);
      continue;
    }
    if ((name === 'value' || name === 'checked') && ['input', 'textarea', 'select'].includes(tag)) {
      const reactName = hasHandler ? name : name === 'value' ? 'defaultValue' : 'defaultChecked';
      if (name === 'checked') out.push(`${reactName}={${whole ? `B(${expr(whole[1], scope, used)})` : 'true'}}`);
      else out.push(`${reactName}={${whole ? `T(${expr(whole[1], scope, used)})` : hasHole(val) ? interpTemplate(val, scope, used) : js(val)}}`);
      continue;
    }
    if (BOOL.has(name)) {
      out.push(whole ? `${name}={B(${expr(whole[1], scope, used)})}` : name);
      continue;
    }
    if (whole) out.push(`${name}={A(${expr(whole[1], scope, used)})}`);
    else if (hasHole(val)) out.push(`${name}={${interpTemplate(val, scope, used)}}`);
    else out.push(`${name}=${js(val)}`);
  }
  return out;
}

function textJsx(t, scope, used) {
  if (!t) return '';
  if (/^\s+$/.test(t)) return t.includes('\n') ? '{" "}' : '{" "}';
  let out = '';
  let last = 0;
  const lit = (s) => (s ? '{' + js(s.replace(/\s*\n\s*/g, ' ')) + '}' : '');
  t.replace(HOLE, (m, e, i) => {
    out += lit(t.slice(last, i));
    out += '{T(' + expr(e, scope, used) + ')}';
    last = i + m.length;
    return m;
  });
  out += lit(t.slice(last));
  return out;
}

function gen(nodes0, scope, used, imports, ind) {
  let out = '';
  const ws = (n) => n && n.type === 'text' && /^\s*$/.test(n.data);
  const nodes = [...nodes0];
  while (nodes.length && ws(nodes[0])) nodes.shift();
  while (nodes.length && ws(nodes[nodes.length - 1])) nodes.pop();
  for (const n of nodes) {
    if (n.type === 'text') { out += textJsx(n.data, scope, used); continue; }
    if (n.type !== 'tag' && n.type !== 'script' && n.type !== 'style') continue;
    const tag = n.name;
    if (tag === 'helmet' || tag === 'script' || tag === 'style') continue;
    if (tag === 'sc-for') {
      const list = (n.attribs.list || '').replace(HOLE, '$1');
      const as = n.attribs.as || 'item';
      const listExpr = expr(list, scope, used);
      const inner = new Set([...scope, as, '$index']);
      out += `\n${ind}{L(${listExpr}).map((${as}, $index) => (\n${ind}  <React.Fragment key={$index}>${gen(n.children, inner, used, imports, ind + '    ')}</React.Fragment>\n${ind}))}`;
      continue;
    }
    if (tag === 'sc-if') {
      const m = ONLY_HOLE.exec(n.attribs.value || '');
      const cond = m ? expr(m[1], scope, used) : 'false';
      out += `\n${ind}{${cond} ? (<>${gen(n.children, scope, used, imports, ind + '  ')}</>) : null}`;
      continue;
    }
    if (tag === 'dc-import') {
      const name = n.attribs.name;
      imports.add(name);
      const props = Object.entries(n.attribs)
        .filter(([k]) => k !== 'name' && !k.startsWith('hint-'))
        .map(([k, v]) => `${camel(k)}={${hasHole(v) ? interpTemplate(v, scope, used) : js(v)}}`);
      out += `\n${ind}<${name}${props.length ? ' ' + props.join(' ') : ''} />`;
      continue;
    }
    const isLink = tag === 'a';
    const T2 = isLink ? 'DcLink' : tag;
    const attrs = attrsOf(n, scope, used).join(' ');
    const kids = gen(n.children || [], scope, used, imports, ind + '  ');
    const VOID = /^(input|img|br|hr|meta|link|source|area|col|wbr|path|circle|rect|line|polyline|polygon|ellipse|stop|use)$/;
    if (!kids.trim() && VOID.test(tag)) out += `\n${ind}<${T2}${attrs ? ' ' + attrs : ''} />`;
    else out += `\n${ind}<${T2}${attrs ? ' ' + attrs : ''}>${kids}</${T2}>`;
  }
  return out;
}

// ---------- styles ----------
let css = '/* Styles carried over from the prototype, scoped to each screen (.b-<Screen>). Generated by scripts/port-prototype.mjs. */\n';
const cssFor = (name, helmet) => {
  const blocks = [...helmet.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  if (!blocks.trim()) return '';
  const pre = `.b-${name}`;
  return postcss([
    prefixer({
      prefix: pre,
      transform: (prefix, selector, prefixed) => {
        if (/^(body|html|:root)$/.test(selector)) return prefix;
        if (/^(body|html)\s/.test(selector)) return prefix + selector.replace(/^(body|html)/, '');
        return prefixed;
      },
    }),
  ]).process(blocks, { from: undefined }).css;
};

// ---------- class pages ----------
const classes = [];
const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[–—]/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
for (const [name, b] of Object.entries(BOARDS)) {
  if (!name.startsWith('Class-')) continue;
  const m = /cls="([^"]+)"/.exec(b.html);
  if (m) { const cls = m[1].replace(/&amp;/g, '&'); classes.push({ board: name, cls, slug: slug(cls) }); }
}
fs.writeFileSync(path.join(ROOT, 'src/lib/classes.json'), JSON.stringify(classes, null, 2) + '\n');

// ---------- components ----------
let count = 0;
for (const [name, b] of Object.entries(BOARDS)) {
  if (SKIP(name)) continue;
  css += `\n/* ${name} */\n` + cssFor(name, b.helmet);
  if (HANDWRITTEN.has(name)) continue;
  const doc = parseDocument(b.html, { lowerCaseAttributeNames: false, lowerCaseTags: true, recognizeSelfClosing: true });
  const used = new Set();
  const imports = new Set();
  let body = gen(doc.children, new Set(), used, imports, '      ');
  body = body.replace(/"ROUTE:([^"]+)"/g, (_, h) => js(routeOf(h)));
  const logic = (b.logic || '').trim() || 'class Component extends DCLogic {}';
  const defaults = Object.keys(b.defaults || {}).length ? `\n  static defaultProps = ${JSON.stringify(b.defaults)};` : '';
  const imp = [...imports].map((i) => (i === 'Sidebar' ? `import Sidebar from '@/components/shell/Sidebar';` : `import ${i} from './${i}';`)).join('\n');
  const src = `'use client';
// ${b.title}. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import DcLink from '@/components/DcLink';
${imp}

${logic}

export default class ${name} extends Component {${defaults}
  render() {
    const vals = this.renderVals() || {};
    const { ${[...used].join(', ')} } = vals;
    return (
      <div className="b-${name}" style={{ display: 'contents' }}>${body}
      </div>
    );
  }
}
`;
  fs.writeFileSync(path.join(OUT, name + '.jsx'), src);
  count++;
}
fs.writeFileSync(path.join(ROOT, 'src/app/boards.css'), '@layer components {\n' + css + '\n}\n');
console.log(count, 'screens ported,', classes.length, 'class pages');

function routeOf(h) {
  const m = /^([A-Za-z0-9-]+)\.dc\.html(#.*)?$/.exec(h);
  const routes = {
    Main: '/', Schedule: '/schedule', Calendar: '/calendar', ClassPage: '/classes', Volunteering: '/volunteering', Payments: '/payments',
    Checkout: '/payments/checkout', Registration: '/registration', Messages: '/messages', Resources: '/resources',
    CharterPacket: '/resources/charter-packet', DocViewer: '/resources/handbook', Events: '/events', LunchOrder: '/lunch',
    Account: '/account', SignIn: '/sign-in', Admin: '/admin', MobileHome: '/m', MobileSchedule: '/m/schedule',
    MobileShift: '/m/shift', MobilePay: '/m/pay', MobileMore: '/m/more', Promos: '/promos',
  };
  const c = classes.find((x) => x.board === m[1]);
  return (c ? `/classes/${c.slug}` : routes[m[1]] ?? '/') + (m[2] ?? '');
}
