import { useEffect, useState } from 'react';

function ImageFetcher({ repoName }) {
  const [imageUrls, setImageUrls] = useState([]);
  const [activeImage, setActiveImage] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchImages = async () => {
      try {
        const response = await fetch(
          `https://api.github.com/repos/mother-type/${repoName}/contents/documentation/images`
        );

        if (!response.ok) {
          if (!cancelled) setImageUrls([]);
          return;
        }

        const data = await response.json();
        const urls = Array.isArray(data)
          ? data
              .filter((item) => item.type === 'file' && /\.(webp|png|jpe?g|gif)$/i.test(item.name))
              .map((item) => item.download_url)
          : [];

        if (!cancelled) setImageUrls(urls);
      } catch {
        if (!cancelled) setImageUrls([]);
      }
    };

    fetchImages();
    return () => {
      cancelled = true;
    };
  }, [repoName]);

  useEffect(() => {
    if (!activeImage) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveImage(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeImage]);

  if (imageUrls.length === 0) {
    return null;
  }

  return (
    <section className="section-box">
      <div className="section-header">
        <h2 className="section-header__title">Reference</h2>
      </div>

      <div className="GalleryGrid">
        {imageUrls.map((url, idx) => (
          <button
            type="button"
            className="GalleryCard"
            key={url}
            onClick={() => setActiveImage(url)}
            aria-label={`View specimen image ${idx + 1}`}
          >
            <img src={url} alt={`${repoName} specimen ${idx + 1}`} loading="lazy" />
          </button>
        ))}
      </div>

      {activeImage && (
        <div
          className="Lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveImage(null)}
        >
          <img src={activeImage} alt={`${repoName} enlarged specimen`} />
        </div>
      )}
    </section>
  );
}

export default ImageFetcher;
