import type { Locale } from '../../config/i18n.ts';
import { withBasePath } from '../../config/deployment.ts';
import { inHeadingFont } from '../../content/heading-font.ts';
import { routeHref, type volumeOneStudy } from '../../content/volume-one-study.ts';
import { studyRoutes } from '../../styled-system/recipes/study-routes.js';

type Study = ReturnType<typeof volumeOneStudy>;

function destination(study: Study, route: string, id: string) {
  const { title, number, path } = study.chapters[id];
  return { title, number, href: routeHref(path, route) };
}

// Only send the current chapter's possible stops to the interactive reader.
export function chapterStops(study: Study, chapterId: string, locale: Locale) {
  return Object.entries(study.routes).flatMap(([key, { name, chapterIds }]) => {
    const stop = study.step(chapterId, key);
    if (!stop) return [];
    const progress = locale === 'zh'
      ? `${name}路线 · 第 ${stop.step} 站，共 ${chapterIds.length} 站`
      : `${name.replace(' ', '-')} route · stop ${stop.step} of ${chapterIds.length}`;
    return [{
      key, progress, number: study.chapters[chapterId].number,
      previous: stop.prev ? destination(study, key, stop.prev) : undefined,
      next: stop.next ? destination(study, key, stop.next) : undefined,
    }];
  });
}

export function StudyRoutes({ study, locale }: { study: Study; locale: Locale }) {
  const zh = locale === 'zh';
  const heading = zh ? '阅读路线' : 'Reading routes';
  const start = zh ? '开始这条路线' : 'Start this route';
  return <nav id="reading-routes" className={studyRoutes()} aria-labelledby="reading-routes-heading">
    <h2 id="reading-routes-heading" data-reading-font={!inHeadingFont(heading) || undefined}>{heading}</h2>
    <div className="study-route-cards">
      {Object.entries(study.routes).map(([key, { name, promise, chapterIds }]) => {
        const chapters = chapterIds.map(id => destination(study, key, id));
        const first = chapters[0];
        return <article className="study-route-card" key={key}>
          <div className="study-route-title">
            <h3>{name}</h3>
            <a href={withBasePath(first.href, process.env.NEXT_PUBLIC_BASE_PATH)}>{start}<span className="visually-hidden"> · {name}</span></a>
          </div>
          <p>{promise}</p>
          <details>
            <summary>
              <span>{zh ? `${chapters.length} 章 · 从第 ${first.number} 章开始` : `${chapters.length} chapters · From Chapter ${first.number}`}</span>
              <span className="study-route-expand">{zh ? '展开章节' : 'Show chapters'}</span>
              <span className="study-route-fold">{zh ? '收起章节' : 'Hide chapters'}</span>
            </summary>
            <ol>
              {chapters.map(({ href, number, title }) => <li key={href}>
                <a href={withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH)}><span>{number}</span>{title}</a>
              </li>)}
            </ol>
          </details>
        </article>;
      })}
    </div>
  </nav>;
}
