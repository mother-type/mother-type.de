import '../css/components/Table.css'

function formatField(value) {
  if (Array.isArray(value)) {
    return value.join(', ') || "N/A";
  }
  return value || "N/A";
}

function Table({ designer, tags, similarFonts, tools, writingSystems, license, published }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Category</th>
          <th>Data</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Designed by</td>
          <td>{designer[0]?.name || "N/A"}</td>
        </tr>
        <tr>
          <td>Tags</td>
          <td>{formatField(tags)}</td>
        </tr>
        <tr>
          <td>Similar Fonts</td>
          <td>{formatField(similarFonts)}</td>
        </tr>
        <tr>
          <td>Built With</td>
          <td>{formatField(tools)}</td>
        </tr>
        <tr>
          <td>Writing systems</td>
          <td>{formatField(writingSystems)}</td>
        </tr>
        <tr>
          <td>License</td>
          <td>{formatField(license)}</td>
        </tr>
        <tr>
          <td>Published</td>
          <td>{formatField(published)}</td>
        </tr>
      </tbody>
    </table>
  );
}

export default Table;
