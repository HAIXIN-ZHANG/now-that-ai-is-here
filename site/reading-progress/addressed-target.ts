// The heading or passage inside the article that the URL fragment names.
export function addressedTarget(article: HTMLElement, includePassages = false) {
  try {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = document.getElementById(id);
    if (!target || !article.contains(target)) return null;
    return target.matches('h1,h2,h3,h4,h5,h6,.legacy-heading-target') ||
      (includePassages && target.matches('p[data-passage-section]')) ? target : null;
  } catch {
    return null;
  }
}
