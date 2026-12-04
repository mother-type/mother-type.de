import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  fetchFontCatalog,
  getFontDownloadUrl,
  getFontFaceCss,
  getFontRepoUrl,
} from '../lib/fonts.js';
import FontDemo from '../components/FontDemo.jsx';
import Waterfall from '../components/Waterfall.jsx';
import AlphabetGrid from '../components/AlphabetGrid.jsx';
import ImageFetcher from '../components/ImageFetcher.jsx';
import Table from '../components/Table.jsx';

function Detail() {
  const { id } = useParams();
  const [fontData, setFontData] = useState(null);
  const [otherFonts, setOtherFonts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchFontCatalog()
      .then((catalog) => {
        if (cancelled) return;
        const matchingFont = catalog.find((font) => font.url === id);
        if (!matchingFont) {
          throw new Error('Font not found');
        }
        setFontData(matchingFont);
        setOtherFonts(catalog.filter((font) => font.url !== id));
        const displayName = matchingFont.metadata?.typeface_family?.name || matchingFont.name;
        document.title = `${displayName} — Mother Type`;
      })
      .catch((err) => {
        if (!cancelled) setError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <div className="StatusBox">Loading...</div>;
  }

  if (error) {
    return (
      <div className="StatusBox">
        <p>Error: {error.message}</p>
        <Link to="/" className="button">
          ← Back
        </Link>
      </div>
    );
  }

  return <Font fontData={fontData} otherFonts={otherFonts} />;
}

function Font({ fontData, otherFonts }) {
  const [copiedCss, setCopiedCss] = useState(false);

  const { name, metadata, formats = [], metrics, coverage = [] } = fontData;
  const { typeface_family } = metadata || {};
  const {
    name: fontName = 'N/A',
    sample_text: sampleText = [],
    description,
    desccription,
    designer = [],
    tags = [],
    similar_fonts = [],
    tools = 'N/A',
    writing_systems = 'N/A',
    license = 'N/A',
    published = 'N/A',
  } = typeface_family || {};

  const fontDescription = description || desccription || 'N/A';
  const primarySample = sampleText[0]?.en_us || 'The quick brown fox jumps over the lazy dog';
  const sourceUrl = getFontRepoUrl(name);
  const downloadUrl = getFontDownloadUrl(name);
  const fontFaceSnippet = getFontFaceCss(name, fontName);

  const handleCopyCss = async () => {
    try {
      await navigator.clipboard.writeText(fontFaceSnippet);
      setCopiedCss(true);
      setTimeout(() => setCopiedCss(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div>
      <div className="DetailNav">
        <Link to="/" className="DetailNav__back">
          ← All Typefaces
        </Link>
      </div>

      <FontDemo
        title={fontName}
        text={primarySample}
        fontFamily={name}
        link={fontData.url}
        showDownload={false}
        showSpecs={true}
        formats={formats}
        glyphCount={metrics?.glyph_count}
      />

      <section className="section-box">
        <div className="section-header">
          <h2 className="section-header__title">Specification</h2>
        </div>

        <div className="DetailSpecGrid">
          <div className="DetailSpecGrid__col">
            <div className="DetailActions">
              <a className="button" href={downloadUrl} download>
                Download (.zip) ↓
              </a>
              <a
                className="button button--secondary"
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Source Files ↗
              </a>
              <button
                type="button"
                className="button button--secondary"
                onClick={handleCopyCss}
              >
                {copiedCss ? 'Copied @font-face ✓' : 'Copy @font-face'}
              </button>
            </div>

            <Table
              designer={designer}
              tags={tags}
              similarFonts={similar_fonts}
              tools={tools}
              writingSystems={writing_systems}
              license={license}
              published={published}
              formats={formats}
            />
          </div>

          <div className="DetailSpecGrid__col">
            <div className="DetailAbout">
              <h3 className="DetailAbout__heading">About {fontName}</h3>
              <p className="DetailAbout__text">{fontDescription}</p>
            </div>

            {metrics && (
              <div className="DetailMetrics">
                <div className="DetailMetrics__item">
                  <span className="DetailMetrics__label">Glyphs</span>
                  <span className="DetailMetrics__value">{metrics.glyph_count ?? '—'}</span>
                </div>
                <div className="DetailMetrics__item">
                  <span className="DetailMetrics__label">Units per em</span>
                  <span className="DetailMetrics__value">{metrics.units_per_em ?? '—'}</span>
                </div>
                <div className="DetailMetrics__item">
                  <span className="DetailMetrics__label">Asc / Desc</span>
                  <span className="DetailMetrics__value">
                    {metrics.ascender ?? '—'} / {metrics.descender ?? '—'}
                  </span>
                </div>
                <div className="DetailMetrics__item">
                  <span className="DetailMetrics__label">Mapped</span>
                  <span className="DetailMetrics__value">{coverage.length || '—'}</span>
                </div>
              </div>
            )}

            <div className="DetailSnippetWrap">
              <pre className="DetailSnippet">
                <code>{fontFaceSnippet}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      <Waterfall fontFamily={name} initialText={primarySample} />

      <AlphabetGrid fontFamily={name} coverage={coverage} metrics={metrics} />

      <ImageFetcher repoName={name} />

      {otherFonts.length > 0 && (
        <section className="section-box">
          <div className="section-header">
            <h2 className="section-header__title">More Typefaces</h2>
          </div>

          <style>{otherFonts.map((item) => getFontFaceCss(item.name)).join('\n')}</style>

          <div className="MoreFontsGrid">
            {otherFonts.map((item) => {
              const fam = item.metadata?.typeface_family || {};
              return (
                <Link key={item.name} to={`/fonts/${item.url}`} className="MoreFontsCard">
                  <div className="MoreFontsCard__top">
                    <span className="MoreFontsCard__name">{fam.name || item.name}</span>
                  </div>
                  <div
                    className="MoreFontsCard__preview"
                    style={{ fontFamily: `'${item.name.replace(/'/g, "\\'")}', sans-serif` }}
                  >
                    {fam.sample_text?.[0]?.en_us || fam.name || item.name}
                  </div>
                  <div className="MoreFontsCard__meta">
                    <span>{(fam.tags || []).slice(0, 2).join(', ')}</span>
                    <span>View ➬</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default Detail;
