import { useEffect, useState } from 'react';
import { fetchFontCatalog } from '../lib/fonts.js';
import FontDemo from '../components/FontDemo.jsx';

function Home() {
  const [fonts, setFonts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = 'Mother Type';
    let cancelled = false;
    fetchFontCatalog()
      .then((data) => {
        if (!cancelled) setFonts(Array.isArray(data) ? data : []);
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
  }, []);

  if (loading) {
    return <div className="StatusBox">Loading...</div>;
  }

  if (error) {
    return <div className="StatusBox">Error: {error.message}</div>;
  }

  return (
    <div>
      {fonts.map((font) => {
        const family = font.metadata?.typeface_family || {};
        return (
          <FontDemo
            key={font.name}
            title={family.name || font.name}
            text={family.sample_text?.[0]?.en_us || 'The quick brown fox jumps over the lazy dog'}
            fontFamily={font.name}
            link={font.url}
            showDownload={true}
            showSpecs={false}
          />
        );
      })}
    </div>
  );
}

export default Home;
