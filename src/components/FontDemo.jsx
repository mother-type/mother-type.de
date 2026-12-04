import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import sampleTexts from '../sampleTexts';
import { getFontDownloadUrl, getFontFaceCss } from '../lib/fonts';
import Slider from './Slider';
import ColorPicker from './ColorPicker';
import '../css/elements/button.css';
import '../css/components/FontDemo.css';

function getDefaultSize() {
  if (typeof window !== 'undefined' && window.innerWidth < 640) {
    return 44;
  }
  return 76;
}

const DEFAULT_LEADING = 1.15;
const DEFAULT_TRACKING = 1;

function FontDemo({
  title,
  text,
  fontFamily,
  link,
  showDownload = false,
  showSpecs = false,
  formats = [],
  glyphCount,
}) {
  const [fontSize, setFontSize] = useState(getDefaultSize);
  const [leading, setLeading] = useState(DEFAULT_LEADING);
  const [kerning, setKerning] = useState(DEFAULT_TRACKING);
  const [textColor, setTextColor] = useState('var(--ink)');
  const [align, setAlign] = useState('center');
  const [textCase, setTextCase] = useState('none');
  const [inverted, setInverted] = useState(false);

  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.textContent = text;
    }
  }, [text]);

  const getRandomSampleText = () => {
    const randomIndex = Math.floor(Math.random() * sampleTexts.length);
    return sampleTexts[randomIndex];
  };

  const handleShuffleClick = () => {
    if (editorRef.current) {
      editorRef.current.textContent = getRandomSampleText();
    }
  };

  const handleResetClick = () => {
    setFontSize(getDefaultSize());
    setLeading(DEFAULT_LEADING);
    setKerning(DEFAULT_TRACKING);
    setTextColor('var(--ink)');
    setAlign('center');
    setTextCase('none');
    setInverted(false);
    if (editorRef.current) {
      editorRef.current.textContent = text;
    }
  };

  const resolvedTextColor =
    inverted && textColor === 'var(--ink)' ? 'var(--sheet-bg)' : textColor;

  return (
    <section className="FontDemo__wrapper">
      <div className="FontDemo__header">
        {showDownload && link ? (
          <Link to={`/fonts/${link}`} className="FontDemo__identity FontDemo__identity--link">
            <h2 className="FontDemo__title">{title}</h2>
          </Link>
        ) : (
          <div className="FontDemo__identity">
            <h2 className="FontDemo__title">{title}</h2>
            {showSpecs && (
              <div className="FontDemo__specs">
                {glyphCount ? <span>{glyphCount} glyphs</span> : null}
                {formats.length > 0 && <span>{formats.join(', ')}</span>}
              </div>
            )}
          </div>
        )}

        {showDownload && (
          <div className="FontDemo__header-actions">
            <a
              className="button button--secondary FontDemo__header-btn"
              href={getFontDownloadUrl(fontFamily)}
              download
            >
              Zip ↓
            </a>
            {link && (
              <Link className="button FontDemo__header-btn" to={`/fonts/${link}`}>
                Details ➬
              </Link>
            )}
          </div>
        )}
      </div>

      <div className="FontDemo__toolbar">
        <Slider
          title="Size"
          min={16}
          max={200}
          value={fontSize}
          displayValue={`${fontSize}px`}
          onChange={setFontSize}
          step={2}
        />
        <Slider
          title="Leading"
          min={0.7}
          max={2.4}
          value={leading}
          displayValue={leading.toFixed(2)}
          onChange={setLeading}
          step={0.05}
        />
        <Slider
          title="Tracking"
          min={-10}
          max={25}
          value={kerning}
          displayValue={`${kerning > 0 ? `+${kerning}` : kerning}px`}
          onChange={setKerning}
          step={0.5}
        />

        <div className="FontDemo__cell">
          <ColorPicker
            onColorChange={setTextColor}
            selectedColor={textColor}
            text="Ink"
          />
        </div>

        <div className="FontDemo__cell">
          <span className="ColorPicker__label">Align</span>
          <div className="Segmented" role="group" aria-label="Text alignment">
            {[
              { id: 'left', label: 'Left', title: 'Align left' },
              { id: 'center', label: 'Center', title: 'Align center' },
              { id: 'right', label: 'Right', title: 'Align right' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                title={opt.title}
                aria-pressed={align === opt.id}
                className={`Segmented__btn${align === opt.id ? ' is-active' : ''}`}
                onClick={() => setAlign(opt.id)}
              >
                {opt.label[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="FontDemo__cell">
          <span className="ColorPicker__label">Case</span>
          <div className="Segmented" role="group" aria-label="Text case">
            {[
              { id: 'none', label: 'Aa', title: 'Original case' },
              { id: 'uppercase', label: 'AA', title: 'Uppercase' },
              { id: 'lowercase', label: 'aa', title: 'Lowercase' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                title={opt.title}
                aria-pressed={textCase === opt.id}
                className={`Segmented__btn${textCase === opt.id ? ' is-active' : ''}`}
                onClick={() => setTextCase(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="FontDemo__cell FontDemo__cell--last">
          <span className="ColorPicker__label">Tools</span>
          <div className="Segmented">
            <button
              type="button"
              title="Invert canvas"
              aria-pressed={inverted}
              className={`Segmented__btn${inverted ? ' is-active' : ''}`}
              onClick={() => setInverted((prev) => !prev)}
            >
              ◐
            </button>
            <button
              type="button"
              title="Shuffle sample text"
              className="Segmented__btn"
              onClick={handleShuffleClick}
            >
              ↻
            </button>
            <button
              type="button"
              title="Reset controls"
              className="Segmented__btn"
              onClick={handleResetClick}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      <style>{`
        ${getFontFaceCss(fontFamily)}
        .${fontFamily}-class {
          font-family: '${fontFamily.replace(/'/g, "\\'")}', sans-serif;
        }
      `}</style>

      <div className={`FontDemo__stage${inverted ? ' is-inverted' : ''}`}>
        <div
          ref={editorRef}
          contentEditable={true}
          suppressContentEditableWarning={true}
          spellCheck={false}
          className={`${fontFamily}-class FontDemo__content`}
          style={{
            fontSize: `${fontSize}px`,
            lineHeight: leading,
            letterSpacing: `${kerning}px`,
            color: resolvedTextColor,
            textAlign: align,
            textTransform: textCase,
          }}
        />
      </div>
    </section>
  );
}

export default FontDemo;
