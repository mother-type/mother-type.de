import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';
import YAML from 'yaml';

const orgName = 'mother-type';
const apiUrl = `https://api.github.com/orgs/${orgName}/repos`;

// Get the directory name using import.meta.url
const currentFileUrl = new URL(import.meta.url);
const currentDir = path.dirname(currentFileUrl.pathname);
const outputFile = path.join(currentDir, '..', 'public', 'repos_metadata.json'); // Adjusted output path

// Function to convert CamelCase to kebab-case
function camelToKebabCase(str) {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

// Parse OpenType/TrueType binary tables to extract metrics and Unicode coverage
function parseFontBinary(buf) {
  if (!buf || buf.length < 12) return null;
  const numTables = buf.readUInt16BE(4);
  const tables = {};
  for (let i = 0; i < numTables; i++) {
    const off = 12 + i * 16;
    if (off + 16 > buf.length) break;
    const tag = buf.toString('ascii', off, off + 4);
    const offset = buf.readUInt32BE(off + 8);
    const length = buf.readUInt32BE(off + 12);
    if (offset + length <= buf.length) {
      tables[tag] = buf.subarray(offset, offset + length);
    }
  }

  const metrics = {};
  if (tables.maxp && tables.maxp.length >= 6) {
    metrics.glyph_count = tables.maxp.readUInt16BE(4);
  }
  if (tables.head && tables.head.length >= 44) {
    metrics.units_per_em = tables.head.readUInt16BE(18);
    metrics.y_min = tables.head.readInt16BE(38);
    metrics.y_max = tables.head.readInt16BE(42);
  }
  if (tables.hhea && tables.hhea.length >= 10) {
    metrics.ascender = tables.hhea.readInt16BE(4);
    metrics.descender = tables.hhea.readInt16BE(6);
    metrics.line_gap = tables.hhea.readInt16BE(8);
  }
  if (tables['OS/2'] && tables['OS/2'].length >= 74) {
    const os2 = tables['OS/2'];
    const os2Version = os2.readUInt16BE(0);
    metrics.typo_ascender = os2.readInt16BE(68);
    metrics.typo_descender = os2.readInt16BE(70);
    if (os2Version >= 2 && os2.length >= 90) {
      const xHeight = os2.readInt16BE(86);
      const capHeight = os2.readInt16BE(88);
      if (xHeight > 0) metrics.x_height = xHeight;
      if (capHeight > 0) metrics.cap_height = capHeight;
    }
  }

  const codepoints = new Set();
  if (tables.cmap && tables.cmap.length >= 4) {
    const cmap = tables.cmap;
    const numSubtables = cmap.readUInt16BE(2);
    let fmt4Offset = null;
    let fmt12Offset = null;

    for (let i = 0; i < numSubtables; i++) {
      const recOff = 4 + i * 8;
      if (recOff + 8 > cmap.length) break;
      const platformID = cmap.readUInt16BE(recOff);
      const encodingID = cmap.readUInt16BE(recOff + 2);
      const subOffset = cmap.readUInt32BE(recOff + 4);
      if (subOffset + 2 > cmap.length) continue;
      const format = cmap.readUInt16BE(subOffset);
      const isUnicode = platformID === 0 || (platformID === 3 && (encodingID === 1 || encodingID === 10));
      if (!isUnicode) continue;
      if (format === 12 && fmt12Offset === null) fmt12Offset = subOffset;
      if (format === 4 && fmt4Offset === null) fmt4Offset = subOffset;
    }

    if (fmt12Offset !== null && fmt12Offset + 16 <= cmap.length) {
      const numGroups = cmap.readUInt32BE(fmt12Offset + 12);
      for (let i = 0; i < numGroups; i++) {
        const gOff = fmt12Offset + 16 + i * 12;
        if (gOff + 12 > cmap.length) break;
        const start = cmap.readUInt32BE(gOff);
        const end = cmap.readUInt32BE(gOff + 4);
        for (let cp = start; cp <= end; cp++) {
          codepoints.add(cp);
        }
      }
    } else if (fmt4Offset !== null && fmt4Offset + 14 <= cmap.length) {
      const segCountX2 = cmap.readUInt16BE(fmt4Offset + 6);
      const segCount = segCountX2 / 2;
      const endCodesOff = fmt4Offset + 14;
      const startCodesOff = endCodesOff + segCountX2 + 2;
      const idDeltasOff = startCodesOff + segCountX2;
      const idRangeOffsetsOff = idDeltasOff + segCountX2;

      for (let i = 0; i < segCount; i++) {
        const endCode = cmap.readUInt16BE(endCodesOff + i * 2);
        const startCode = cmap.readUInt16BE(startCodesOff + i * 2);
        if (startCode === 0xffff) continue;
        const idDelta = cmap.readInt16BE(idDeltasOff + i * 2);
        const idRangeOffset = cmap.readUInt16BE(idRangeOffsetsOff + i * 2);

        for (let cp = startCode; cp <= endCode; cp++) {
          let gid = 0;
          if (idRangeOffset === 0) {
            gid = (cp + idDelta) & 0xffff;
          } else {
            const ro = idRangeOffsetsOff + i * 2 + idRangeOffset + (cp - startCode) * 2;
            if (ro + 2 <= cmap.length) {
              gid = cmap.readUInt16BE(ro);
              if (gid !== 0) gid = (gid + idDelta) & 0xffff;
            }
          }
          if (gid !== 0) {
            codepoints.add(cp);
          }
        }
      }
    }
  }

  return {
    metrics,
    coverage: Array.from(codepoints).sort((a, b) => a - b),
  };
}

async function fetchFontInspection(repoName) {
  const formats = [];
  for (const ext of ['woff2', 'woff', 'otf']) {
    try {
      const url = `https://raw.githubusercontent.com/${orgName}/${repoName}/main/fonts/${repoName}-Regular.${ext}`;
      const res = await fetch(url, { method: 'HEAD' });
      if (res.ok) formats.push(ext);
    } catch {
      // ignore missing format
    }
  }

  let fontInfo = null;
  if (formats.includes('otf')) {
    try {
      const otfUrl = `https://raw.githubusercontent.com/${orgName}/${repoName}/main/fonts/${repoName}-Regular.otf`;
      const res = await fetch(otfUrl);
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        fontInfo = parseFontBinary(buf);
      }
    } catch (error) {
      console.error(`Error inspecting OTF for ${repoName}:`, error);
    }
  }

  return {
    formats,
    metrics: fontInfo?.metrics || null,
    coverage: fontInfo?.coverage || [],
  };
}

async function fetchData() {
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const repositories = await response.json();

    // Fetch metadata for each repository
    const metadataPromises = repositories.map(async (repo) => {
      const apiUrl = `https://api.github.com/repos/${orgName}/${repo.name}/contents/METADATA.yml`;

      try {
        const response = await fetch(apiUrl);
        if (response.ok) {
          const metadata = await response.json();
          if (metadata && metadata.type === 'file') {
            const metadataContent = Buffer.from(metadata.content, 'base64').toString('utf-8');
            const parsedMetadata = YAML.parse(metadataContent);

            // Convert keys from kebab-case to snake_case without corrupting values like URLs
            const convertedMetadata = convertToSnakeCase(parsedMetadata);
            if (convertedMetadata?.typeface_family) {
              if (!convertedMetadata.typeface_family.description && convertedMetadata.typeface_family.desccription) {
                convertedMetadata.typeface_family.description = convertedMetadata.typeface_family.desccription;
                delete convertedMetadata.typeface_family.desccription;
              }
              if (repo.html_url) {
                convertedMetadata.typeface_family.repository_url = repo.html_url;
              }
            }

            const inspection = await fetchFontInspection(repo.name);

            return {
              name: repo.name,
              metadata: convertedMetadata,
              url: camelToKebabCase(repo.name),
              formats: inspection.formats,
              metrics: inspection.metrics,
              coverage: inspection.coverage,
            };
          }
        }
      } catch (error) {
        console.error(`Error fetching METADATA for ${repo.name}:`, error);
      }
      return null;
    });

    const metadataResults = await Promise.all(metadataPromises);
    const metadataOnly = metadataResults.filter(metadata => metadata !== null && metadata.name !== "Unified-Font-Repository");

    // Create the directory if it doesn't exist
    const dataDirectory = path.dirname(outputFile);
    if (!fs.existsSync(dataDirectory)) {
      fs.mkdirSync(dataDirectory, { recursive: true });
    }

    // Stringify metadata with indentation before writing to file
    const formattedMetadata = JSON.stringify(metadataOnly, null, 2);
    fs.writeFileSync(outputFile, formattedMetadata);
    
    console.log('Metadata fetched and saved successfully.');
  } catch (error) {
    console.error('Error fetching and saving metadata:', error);
    process.exit(1);
  }
}

// Function to convert object keys from kebab-case to snake_case
function convertToSnakeCase(obj) {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(convertToSnakeCase);
  }

  return Object.fromEntries(
    Object.entries(obj).map(([key, value]) => [
      key.replace(/-/g, '_'), // Convert key from kebab-case to snake_case
      convertToSnakeCase(value)
    ])
  );
}

fetchData();
