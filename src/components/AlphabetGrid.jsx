import { useEffect, useMemo, useRef, useState } from 'react';
import { formatCodepoint, formatHtmlEntity } from '../lib/fonts';
import '../css/components/AlphabetGrid.css';

const GLYPH_GROUPS = [
  {
    title: 'Uppercase',
    items: [
      'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
      'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T',
      'U', 'V', 'W', 'X', 'Y', 'Z',
    ],
  },
  {
    title: 'Lowercase',
    items: [
      'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j',
      'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't',
      'u', 'v', 'w', 'x', 'y', 'z',
    ],
  },
  {
    title: 'Numbers',
    items: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
  },
  {
    title: 'Punctuation',
    items: [
      '.', ',', ':', ';', '…', '!', '¡', '?', '¿', '·',
      '•', '*', '#', '/', '\\', '-', '–', '—', '_',
      '(', ')', '{', '}', '[', ']', '‚', '„', '“', '”',
      '‘', '’', '«', '»', '‹', '›', '"', "'",
    ],
  },
  {
    title: 'Symbols & Math',
    items: [
      '@', '&', '¶', '§', '©', '®', '™', '°', '|', '%',
      '+', '−', '×', '÷', '=', '≠', '>', '<', '~', '^',
      '$', '€', '£', '¥', '¢',
    ],
  },
  {
    title: 'Uppercase Extended',
    items: [
      'Á', 'Ă', 'Ǎ', 'Â', 'Ä', 'À', 'Ā', 'Ą', 'Å', 'Ã',
      'Æ', 'Ć', 'Č', 'Ç', 'Ð', 'Ď', 'Đ', 'É', 'Ě', 'Ê',
      'Ë', 'È', 'Ē', 'Ę', 'Ğ', 'Í', 'Î', 'Ï', 'Ì', 'Ī',
      'Ł', 'Ń', 'Ň', 'Ñ', 'Ó', 'Ô', 'Ö', 'Ò', 'Ő', 'Ō',
      'Ø', 'Õ', 'Œ', 'Þ', 'Ŕ', 'Ř', 'Ś', 'Š', 'Ş', 'ẞ',
      'Ť', 'Ú', 'Û', 'Ü', 'Ù', 'Ű', 'Ū', 'Ů', 'Ẃ', 'Ŵ',
      'Ẅ', 'Ẁ', 'Ý', 'Ŷ', 'Ÿ', 'Ỳ', 'Ź', 'Ž', 'Ż',
    ],
  },
  {
    title: 'Lowercase Extended',
    items: [
      'á', 'ă', 'ǎ', 'â', 'ä', 'à', 'ā', 'ą', 'å', 'ã',
      'æ', 'ć', 'č', 'ç', 'ð', 'ď', 'đ', 'é', 'ě', 'ê',
      'ë', 'è', 'ē', 'ę', 'ğ', 'ı', 'í', 'î', 'ï', 'ì',
      'ī', 'ł', 'ń', 'ň', 'ñ', 'ó', 'ô', 'ö', 'ò', 'ő',
      'ō', 'ø', 'õ', 'œ', 'þ', 'ŕ', 'ř', 'ś', 'š', 'ş',
      'ß', 'ť', 'ú', 'û', 'ü', 'ù', 'ű', 'ū', 'ů', 'ẃ',
      'ŵ', 'ẅ', 'ẁ', 'ý', 'ŷ', 'ÿ', 'ỳ', 'ź', 'ž', 'ż',
    ],
  },
];

const SVG_W = 280;
const SVG_H = 240;
const PAD_TOP = 28;
const PAD_BOTTOM = 28;
const USABLE_H = SVG_H - PAD_TOP - PAD_BOTTOM;

// Measure actual drawn letterform metrics via Canvas at fontSize = upm
function measureRealFontMetrics(fontFamily, upm) {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.font = `${upm}px '${fontFamily.replace(/'/g, "\\'")}'`;

    const measure = (ch) => ctx.measureText(ch);
    const capH = Math.round(measure('H').actualBoundingBoxAscent);
    const ascH = Math.round(
      Math.max(
        measure('b').actualBoundingBoxAscent,
        measure('d').actualBoundingBoxAscent,
        measure('h').actualBoundingBoxAscent
      )
    );
    const xH = Math.round(measure('x').actualBoundingBoxAscent);
    const descDepth = Math.round(
      Math.max(
        measure('p').actualBoundingBoxDescent,
        measure('g').actualBoundingBoxDescent,
        measure('y').actualBoundingBoxDescent
      )
    );

    return {
      cap: capH > 0 ? capH : null,
      asc: ascH > 0 ? ascH : null,
      xHeight: xH > 0 ? xH : null,
      desc: descDepth > 15 ? -descDepth : 0,
    };
  } catch {
    return null;
  }
}

function buildMetricLayout(metrics, measured) {
  const upm = metrics?.units_per_em || 1000;
  const cap = measured?.cap ?? (metrics?.cap_height > 0 ? metrics.cap_height : null);
  const asc = measured?.asc ?? metrics?.typo_ascender ?? metrics?.ascender ?? Math.round(upm * 0.75);
  const xHeight = measured?.xHeight ?? (metrics?.x_height > 0 ? metrics.x_height : null);
  const desc = measured ? measured.desc : (metrics?.descender ?? 0);

  const topMetric = Math.max(asc || 0, cap || 0, upm * 0.5);
  const bottomMetric = Math.min(desc || 0, 0);
  const totalSpan = Math.max(topMetric - bottomMetric, upm * 0.5);
  const scale = USABLE_H / totalSpan;
  const fontSizePx = upm * scale;
  const baselineY = PAD_TOP + topMetric * scale;
  const yOf = (u) => baselineY - u * scale;

  const candidates = [{ key: 'base', label: 'Base', value: 0, y: yOf(0), accent: true }];

  // If ascender and cap height are effectively equal (within 12 font units), label as Cap/Asc once
  if (cap && asc && Math.abs(cap - asc) <= 12) {
    candidates.push({ key: 'cap', label: 'Cap', value: cap, y: yOf(cap), accent: false });
  } else {
    if (asc) candidates.push({ key: 'asc', label: 'Asc', value: asc, y: yOf(asc), accent: false });
    if (cap) candidates.push({ key: 'cap', label: 'Cap', value: cap, y: yOf(cap), accent: false });
  }

  if (desc < 0) {
    candidates.push({ key: 'desc', label: 'Desc', value: desc, y: yOf(desc), accent: false });
  }

  if (xHeight && (!cap || Math.abs(xHeight - cap) > 25) && (!asc || Math.abs(xHeight - asc) > 25)) {
    candidates.push({ key: 'xh', label: 'x-H', value: xHeight, y: yOf(xHeight), accent: false });
  }

  const guides = [];
  for (const item of candidates) {
    const collides = guides.some((existing) => Math.abs(existing.y - item.y) < 14);
    if (!collides) {
      guides.push(item);
    }
  }

  return { upm, scale, fontSizePx, baselineY, guides };
}

function AlphabetGrid({ fontFamily, coverage = [], metrics }) {
  const coverageSet = useMemo(() => new Set(coverage), [coverage]);
  const hasCoverage = coverageSet.size > 0;

  const [selected, setSelected] = useState({ char: 'A', group: 'Uppercase' });
  const [hovered, setHovered] = useState(null);
  const [showGuides, setShowGuides] = useState(true);
  const [measured, setMeasured] = useState(null);
  const [advancePx, setAdvancePx] = useState(null);

  const glyphTextRef = useRef(null);
  const upm = metrics?.units_per_em || 1000;

  useEffect(() => {
    setSelected({ char: 'A', group: 'Uppercase' });
    setHovered(null);
  }, [fontFamily]);

  // Measure actual rendered font metrics once the webfont is loaded
  useEffect(() => {
    let cancelled = false;
    const runMeasure = async () => {
      if (document.fonts) {
        try {
          await document.fonts.load(`${upm}px '${fontFamily.replace(/'/g, "\\'")}'`);
        } catch {
          // ignore
        }
      }
      if (!cancelled) {
        setMeasured(measureRealFontMetrics(fontFamily, upm));
      }
    };
    runMeasure();
    return () => {
      cancelled = true;
    };
  }, [fontFamily, upm]);

  const active = hovered || selected;
  const layout = useMemo(() => buildMetricLayout(metrics, measured), [metrics, measured]);

  useEffect(() => {
    let cancelled = false;
    const measureWidth = () => {
      if (cancelled || !glyphTextRef.current) return;
      try {
        const len = glyphTextRef.current.getComputedTextLength();
        if (Number.isFinite(len) && len > 0) {
          setAdvancePx(len);
        }
      } catch {
        setAdvancePx(null);
      }
    };

    measureWidth();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measureWidth);
    }
    return () => {
      cancelled = true;
    };
  }, [active.char, fontFamily, layout.fontSizePx, measured]);

  const advanceUnits =
    advancePx && layout.scale ? Math.round(advancePx / layout.scale) : null;

  const groups = useMemo(() => {
    return GLYPH_GROUPS.map((group) => {
      const items = group.items.map((char) => ({
        char,
        supported: !hasCoverage || coverageSet.has(char.codePointAt(0)),
      }));
      return {
        title: group.title,
        items,
        supportedCount: items.filter((item) => item.supported).length,
        totalCount: items.length,
      };
    });
  }, [coverageSet, hasCoverage]);

  const leftEdgeX = advancePx ? SVG_W / 2 - advancePx / 2 : null;
  const rightEdgeX = advancePx ? SVG_W / 2 + advancePx / 2 : null;

  return (
    <section className="section-box">
      <div className="section-header AlphabetGrid__header">
        <h2 className="section-header__title">Character Set</h2>

        <div className="AlphabetGrid__controls">
          <button
            type="button"
            className={`filter-pill${showGuides ? ' is-active' : ''}`}
            onClick={() => setShowGuides((prev) => !prev)}
          >
            Metrics: {showGuides ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      <div className="AlphabetGrid">
        <aside className="AlphabetGrid__sidebar">
          <div className="GlyphInspector">
            <div className="GlyphInspector__top">
              <span className="GlyphInspector__code">{formatCodepoint(active.char)}</span>
              <span className="muted">{active.group}</span>
            </div>

            <div className="GlyphInspector__stage">
              <svg
                className="GlyphInspector__svg"
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                role="img"
                aria-label={`Glyph ${active.char} metrics preview`}
              >
                {showGuides &&
                  leftEdgeX !== null &&
                  rightEdgeX !== null && (
                    <g className="GlyphInspector__svg-advance">
                      <line x1={leftEdgeX} y1={0} x2={leftEdgeX} y2={SVG_H} />
                      <line x1={rightEdgeX} y1={0} x2={rightEdgeX} y2={SVG_H} />
                    </g>
                  )}

                {showGuides &&
                  layout.guides.map((guide) => (
                    <g
                      key={guide.key}
                      className={`GlyphInspector__svg-guide${guide.accent ? ' is-base' : ''}`}
                    >
                      <line x1={0} y1={guide.y} x2={SVG_W} y2={guide.y} />
                      <text x={SVG_W - 6} y={guide.y - 3} textAnchor="end">
                        {guide.label} {guide.value}
                      </text>
                    </g>
                  ))}

                <text
                  ref={glyphTextRef}
                  x={SVG_W / 2}
                  y={layout.baselineY}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                  fontSize={layout.fontSizePx}
                  className={`GlyphInspector__svg-char ${fontFamily}-class`}
                >
                  {active.char}
                </text>
              </svg>
            </div>

            <div className="GlyphInspector__meta">
              <div>
                <span className="GlyphInspector__meta-label">Unicode</span>
                <span>{formatCodepoint(active.char)}</span>
              </div>
              <div>
                <span className="GlyphInspector__meta-label">Entity</span>
                <span>{formatHtmlEntity(active.char)}</span>
              </div>
              <div>
                <span className="GlyphInspector__meta-label">Width</span>
                <span>{advanceUnits ? `${advanceUnits} u` : '—'}</span>
              </div>
            </div>
          </div>
        </aside>

        <div className="AlphabetGrid__main">
          {groups.map((group) => (
            <div className="AlphabetGrid__group" key={group.title}>
              <div className="AlphabetGrid__group-header">
                <h3>{group.title}</h3>
                <span className="muted">
                  {group.supportedCount}/{group.totalCount}
                </span>
              </div>
              <ul className="AlphabetGrid__glyphs-list">
                {group.items.map(({ char, supported }) => {
                  const isSelected = selected.char === char;
                  return (
                    <li key={`${group.title}-${char}`}>
                      <button
                        type="button"
                        onClick={() => setSelected({ char, group: group.title })}
                        onMouseEnter={() => setHovered({ char, group: group.title })}
                        onMouseLeave={() => setHovered(null)}
                        className={`AlphabetGrid__cell ${fontFamily}-class${isSelected ? ' is-selected' : ''}${!supported ? ' is-missing' : ''}`}
                        title={`${char} (${formatCodepoint(char)})${supported ? '' : ' — not in font'}`}
                      >
                        {char}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AlphabetGrid;
