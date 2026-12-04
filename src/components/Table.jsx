import '../css/components/Table.css';

function formatField(value) {
  if (Array.isArray(value)) {
    return value.join(', ') || 'N/A';
  }
  return value || 'N/A';
}

function Table({
  designer = [],
  tags = [],
  similarFonts = [],
  tools,
  writingSystems,
  license,
  published,
  formats = [],
}) {
  const designerName = designer.find((item) => item?.name)?.name || 'N/A';
  const designerUrl = designer.find((item) => item?.url)?.url || null;

  return (
    <table className="SpecTable">
      <thead>
        <tr>
          <th>Field</th>
          <th>Value</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Designed by</td>
          <td className={designerUrl ? 'SpecTable__link-cell' : undefined}>
            {designerUrl ? (
              <a
                className="SpecTable__cell-link"
                href={designerUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {designerName} ↗
              </a>
            ) : (
              designerName
            )}
          </td>
        </tr>
        <tr>
          <td>Tags</td>
          <td>
            {Array.isArray(tags) && tags.length > 0 ? (
              <div className="SpecTable__tags">
                {tags.map((tag) => (
                  <span key={tag} className="FontDemo__tag">
                    {tag}
                  </span>
                ))}
              </div>
            ) : (
              'N/A'
            )}
          </td>
        </tr>
        {Array.isArray(similarFonts) && similarFonts.length > 0 && (
          <tr>
            <td>Similar fonts</td>
            <td>{formatField(similarFonts)}</td>
          </tr>
        )}
        <tr>
          <td>Built with</td>
          <td>{formatField(tools)}</td>
        </tr>
        <tr>
          <td>Writing systems</td>
          <td>{formatField(writingSystems)}</td>
        </tr>
        <tr>
          <td>Formats</td>
          <td className="mono">
            {formats.length > 0 ? formats.join(', ') : 'woff2, woff, otf'}
          </td>
        </tr>
        <tr>
          <td>License</td>
          <td>{formatField(license)}</td>
        </tr>
        <tr>
          <td>Published</td>
          <td className="mono">{formatField(published)}</td>
        </tr>
      </tbody>
    </table>
  );
}

export default Table;
