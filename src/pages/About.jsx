import { useEffect, useState } from 'react';
import ColorPicker from '../components/ColorPicker.jsx';

function About() {
  const [textColor, setTextColor] = useState('var(--ink)');

  useEffect(() => {
    document.title = 'About — Mother Type';
  }, []);

  return (
    <div className="AboutPage">
      <div className="section-header">
        <h2 className="section-header__title">About</h2>
      </div>
      <div className="AboutPage__inner">
        <ColorPicker onColorChange={setTextColor} selectedColor={textColor} text="Ink" />
        <h1 style={{ color: textColor }}>Mother Type</h1>
        <p>
          Mother Type is an open-source type foundry committed to making type design more
          accessible. All of our typefaces are free to use, modify, and distribute under the{' '}
          <a href="https://openfontlicense.org" target="_blank" rel="noopener noreferrer">
            SIL Open Font License (OFL)
          </a>
          . We ask that you credit the designer and foundry when using our typefaces.
        </p>

        <div className="AboutSpecList">
          <div className="AboutSpecList__item">
            <span className="DetailMetrics__label">License</span>
            <span className="DetailMetrics__value">SIL OFL 1.1</span>
          </div>
          <div className="AboutSpecList__item">
            <span className="DetailMetrics__label">Repository</span>
            <span className="DetailMetrics__value">UFR v0.3</span>
          </div>
          <div className="AboutSpecList__item">
            <span className="DetailMetrics__label">Formats</span>
            <span className="DetailMetrics__value">WOFF2 / WOFF / OTF</span>
          </div>
        </div>

        <p>
          Our typefaces are shared and distributed via the{' '}
          <a
            href="https://github.com/mother-type/Unified-Font-Repository"
            target="_blank"
            rel="noopener noreferrer"
          >
            Unified Font Repository
          </a>
          . These repositories also serve as the Content Management System for this website: update
          a typeface repository and the site updates with it — acting as a living directory of
          updatable fonts and an open avenue for collaboration.
        </p>

        <h2 style={{ color: textColor }}>Submissions</h2>
        <p>
          If you would like to submit a font, email us at{' '}
          <a href="mailto:itsprinterscanner@gmail.com">itsprinterscanner@gmail.com</a>, or fork the{' '}
          <a
            href="https://github.com/mother-type/Unified-Font-Repository"
            target="_blank"
            rel="noopener noreferrer"
          >
            Unified Font Repository
          </a>{' '}
          on GitHub.
        </p>
      </div>
    </div>
  );
}

export default About;
