// Minimal rich text for dialogue texts — pure, Node-testable.
//
//   Blank line        → new paragraph
//   [label](https://…) → link
//   *pāli*            → italic
//   **word**          → bold
//   MN 44, SN 22.89, AN 3.65, DN 1, Sn 4.9, Dhp 1, Ud 1.10
//                     → link to the sutta: German translations on
//                       palikanon.com, English (Sujato) on SuttaCentral —
//                       the same scheme as the Near-Misses maps.
//
// parseRich() returns paragraphs of inline tokens; renderRich() (DOM) lives
// in lib/render.js so this file stays free of document access.

const PK = 'https://www.palikanon.com/';
const SC = 'https://suttacentral.net/';
const pad = (n, l) => String(n).padStart(l, '0');
const DHP = [[1,20],[21,32],[33,43],[44,59],[60,75],[76,89],[90,99],[100,115],[116,128],[129,145],[146,156],[157,166],[167,178],[179,196],[197,208],[209,220],[221,234],[235,255],[256,272],[273,289],[290,305],[306,319],[320,333],[334,359],[360,382],[383,423]];

export function refURL(coll, a, b, lang = 'de') {
  const n = parseInt(a, 10);
  const m = b ? parseInt(b, 10) : 0;
  if (lang === 'en') {
    const sj = s => `${SC}${s}/en/sujato`;
    switch (coll) {
      case 'DN': return sj(`dn${n}`);
      case 'MN': return sj(`mn${n}`);
      case 'SN': return sj(`sn${n}.${m || 1}`);
      case 'AN': return sj(`an${n}.${m || 1}`);
      case 'Ud': return sj(`ud${n}.${m || 1}`);
      case 'Sn': return sj(`snp${n}.${m || 1}`);
      case 'Dhp': { const r = DHP.find(r => n >= r[0] && n <= r[1]) || DHP[0]; return sj(`dhp${r[0]}-${r[1]}`); }
    }
    return null;
  }
  switch (coll) {
    case 'DN': return `${PK}digha1/dn${pad(n, 2)}.html`;
    case 'MN': return `${PK}majjhima/zumwinkel/m${pad(n, 3)}z.html`;
    case 'SN':
      if (n === 12 && m) return `${PK}samyutta/sam12_${Math.ceil(m / 10) * 10}.html#s12_${m}`;
      if (n === 22 && m) return `${PK}samyutta/sam22_${pad(Math.ceil(m / 10) * 10, 3)}.html#s22_${m}`;
      return `${PK}samyutta/sam${pad(n, 2)}.html${m ? `#s${n}_${m}` : ''}`;
    case 'AN': return `${PK}angutt/a${pad(n, 2)}_000_idx.html`;
    case 'Ud': return `${PK}khuddaka/udana/ud_${n}.htm`;
    case 'Sn': return `${PK}khuddaka/sn/sn_00.html`;
    case 'Dhp': return `${PK}khuddaka/dhp/dhp.html`;
  }
  return null;
}

// palikanon.com has no per-sutta pages we can address for these
// collections; the German link goes to the index, so an English link to
// the exact sutta on SuttaCentral is added next to it.
export const INDEX_ONLY_DE = new Set(['AN', 'Sn']);

// One pass over inline markup. Order of alternatives matters: links first,
// so a canon reference inside a link label is not linked twice.
const INLINE = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*\n]+)\*|(?<![\p{L}\d])(DN|MN|SN|AN|Sn|Ud|Dhp) (\d+)(?:\.(\d+))?/gu;

export function parseInline(text, lang = 'de') {
  const out = [];
  let last = 0;
  for (const m of String(text).matchAll(INLINE)) {
    if (m.index > last) out.push({ type: 'text', text: text.slice(last, m.index) });
    if (m[1]) out.push({ type: 'link', text: m[1], href: m[2] });
    else if (m[3]) out.push({ type: 'strong', text: m[3] });
    else if (m[4]) out.push({ type: 'em', text: m[4] });
    else {
      const href = refURL(m[5], m[6], m[7], lang);
      out.push(href ? { type: 'link', text: m[0], href, canon: true } : { type: 'text', text: m[0] });
      if (href && lang === 'de' && INDEX_ONLY_DE.has(m[5])) {
        out.push({ type: 'link', text: 'EN', href: refURL(m[5], m[6], m[7], 'en'), canon: true, alt: true, title: 'Englische Übersetzung dieser Lehrrede (SuttaCentral)' });
      }
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ type: 'text', text: text.slice(last) });
  return out;
}

export function parseRich(text, lang = 'de') {
  return String(text ?? '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => parseInline(p, lang));
}

// Plain text without markup (for titles, aria labels, tests).
export function plain(text) {
  return parseRich(text).map(p => p.map(t => t.text).join('')).join('\n\n');
}

// Link into a Near-Misses map entry (the catalogue has id anchors).
export const NEAR_MISSES = 'https://mkaul.github.io/near-misses/';
export function nearMissURL(entry, lang = 'de', map = 'buddha') {
  return `${NEAR_MISSES}map-${map}.html${lang === 'en' ? '?lang=en' : ''}#${entry}`;
}
