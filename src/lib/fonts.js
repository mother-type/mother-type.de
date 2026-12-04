const GITHUB_ORG = 'mother-type';

let metadataPromise = null;

export function fetchFontCatalog() {
  if (!metadataPromise) {
    metadataPromise = fetch('/repos_metadata.json').then((res) => {
      if (!res.ok) {
        throw new Error('Failed to fetch font catalog');
      }
      return res.json();
    });
  }
  return metadataPromise;
}

export function getFontAssetUrl(repoName, ext) {
  return `https://raw.githubusercontent.com/${GITHUB_ORG}/${repoName}/main/fonts/${repoName}-Regular.${ext}`;
}

export function getFontDownloadUrl(repoName) {
  return `https://github.com/${GITHUB_ORG}/${repoName}/raw/main/fonts/${repoName}.zip`;
}

export function getFontRepoUrl(repoName) {
  return `https://github.com/${GITHUB_ORG}/${repoName}`;
}

export function getFontFaceCss(repoName, displayName = repoName) {
  const safeFamily = displayName.replace(/'/g, "\\'");
  return `@font-face {
  font-family: '${safeFamily}';
  src: url('${getFontAssetUrl(repoName, 'woff2')}') format('woff2'),
       url('${getFontAssetUrl(repoName, 'woff')}') format('woff'),
       url('${getFontAssetUrl(repoName, 'otf')}') format('opentype');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}`;
}

export function formatCodepoint(char) {
  const cp = char.codePointAt(0);
  if (cp === undefined) return '';
  return `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`;
}

export function formatHtmlEntity(char) {
  const cp = char.codePointAt(0);
  if (cp === undefined) return '';
  return `&#${cp};`;
}
