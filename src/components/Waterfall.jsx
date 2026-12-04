import { useEffect, useState } from 'react';

const SIZES = [96, 64, 42, 28, 18, 14];

function Waterfall({ fontFamily, initialText }) {
  const [text, setText] = useState(initialText || 'The quick brown fox jumps over the lazy dog');

  useEffect(() => {
    setText(initialText || 'The quick brown fox jumps over the lazy dog');
  }, [initialText]);

  return (
    <section className="section-box">
      <div className="section-header">
        <h2 className="section-header__title">Waterfall</h2>
      </div>

      <div className="Waterfall__controls">
        <label className="Waterfall__controls-label" htmlFor="waterfall-input">
          Text
        </label>
        <input
          id="waterfall-input"
          type="text"
          className="Waterfall__input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type waterfall sample..."
        />
      </div>

      <div className="Waterfall__rows">
        {SIZES.map((size) => (
          <div className="Waterfall__row" key={size}>
            <span className="Waterfall__size">{size}px</span>
            <div
              className={`${fontFamily}-class Waterfall__sample`}
              style={{ fontSize: `${size}px` }}
            >
              {text || ' '}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Waterfall;
