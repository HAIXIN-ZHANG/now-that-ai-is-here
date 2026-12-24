'use client';

import { useId, useRef, useState } from 'react';
import type { Locale } from '../../config/i18n.ts';
import { Button } from '../ui/button.tsx';
import { primaryAction } from '../../styled-system/recipes/primary-action.js';
import { queueFigure } from '../../styled-system/recipes/queue-figure.js';
import { followLight } from '../ui/follow-light.ts';

// Chapter 24 uses an ideal steady flow for ten seconds, with no rejections.
// Unfinished requests include those already occupying a connection.
const arrivals = 60 * 10;
const cases = [0.2, 0.5].map(seconds => {
  const rate = 8 / seconds;
  const done = Math.min(arrivals, rate * 10);
  const open = arrivals - done;
  return { seconds, rate, done, open, drain: open / rate };
});

function Counts({ row, zh }: { row: typeof cases[number]; zh: boolean }) {
  return <>
    <span>{zh ? '办完 ' + row.done + ' 份' : row.done + ' finished'}</span>
    <span>{zh ? '未办完 ' + row.open + ' 份' : row.open + ' unfinished'}</span>
  </>;
}

function Bar({ done }: { done: number }) {
  return <div className="queue-track" aria-hidden="true">
    <div style={{ width: done / arrivals * 100 + '%' }} />
  </div>;
}

export function QueueFigure({ locale }: { locale: Locale }) {
  const id = useId();
  const zh = locale === 'zh';
  const [choice, choose] = useState<number | null>(null);
  const current = choice === null ? null : cases[choice];
  const first = useRef<HTMLInputElement>(null);
  const enter = useRef<HTMLButtonElement>(null);
  return <figure className={queueFigure()} aria-labelledby={id}>
    <figcaption id={id}>{zh ? '十秒后，还有多少份没办完？' : 'How many requests are unfinished after ten seconds?'}</figcaption>
    <div className="queue-assumptions">{zh ? '8 个连接，每秒来 60 份。从零开始，匀速估算，不拒收。'
      : 'Eight connections, 60 requests a second. Start empty, assume a steady flow and accept every request.'}</div>
    {!current ? <>
      <div className="queue-label">{zh ? '每份占用一个连接' : 'Time holding a connection'}</div>
      {cases.map(row => <div key={row.seconds} className="queue-row">
        <div className="queue-values"><strong>{row.seconds} {zh ? '秒' : 's'}</strong><Counts row={row} zh={zh} /></div>
        <Bar done={row.done} />
      </div>)}
      <div>{zh ? '占用时间从 0.2 秒增加到 0.5 秒，每秒能办完的就从 40 份降到 16 份。十秒内来了 600 份，没办完的从 200 份增到 440 份，含正在办的。此时停收，清空这两批未办完的请求分别约需 5 秒和 27.5 秒。'
        : 'Holding a connection for 0.5 seconds instead of 0.2 cuts capacity from 40 to 16 requests a second. Of 600 arrivals in ten seconds, the unfinished count rises from 200 to 440, including work in progress. If arrivals stop then, clearing the entire backlog takes about 5 seconds and 27.5 seconds respectively.'}</div>
      <Button visual={null} className={primaryAction() + ' queue-try'} onPointerMove={followLight} ref={enter} onClick={() => {
        choose(0); requestAnimationFrame(() => first.current?.focus());
      }}>{zh ? '试一试' : 'Try it'}</Button>
    </> : <>
      <fieldset>
        <legend>{zh ? '每份占用连接的时间' : 'Time holding a connection'}</legend>
        <div className="queue-options">{cases.map((row, index) => <label key={row.seconds}>
          <input type="radio" name={id} ref={index === 0 ? first : undefined} checked={choice === index} onChange={() => choose(index)} />
          <span>{row.seconds} {zh ? '秒' : 'seconds'}</span>
        </label>)}</div>
      </fieldset>
      <div role="status" aria-atomic="true">
        <div className="queue-values"><strong>8 ÷ {current.seconds} = {current.rate} {zh ? '份 / 秒' : 'per second'}</strong>
          <span>{zh ? '共来 600 份' : '600 arrivals'}</span></div>
        <Bar done={current.done} />
        <div className="queue-values"><Counts row={current} zh={zh} /></div>
        <div className="queue-drain">{zh
          ? '如果这时停止接收，剩下的 ' + current.open + ' 份（含正在办的）还要约 ' + current.drain + ' 秒才能办完。'
          : 'If arrivals stop now, the remaining ' + current.open + ' requests, including work in progress, take about ' + current.drain + ' seconds to finish.'}</div>
      </div>
      <Button visual={null} className="queue-return" onClick={() => {
        choose(null); requestAnimationFrame(() => enter.current?.focus());
      }}>{zh ? '返回静态图' : 'Back to the static figure'}</Button>
    </>}
    <div className="queue-sample">{zh ? '另一组 100 次请求中，90 次各用 0.1 秒，10 次各用 3 秒。平均 0.39 秒，P95 为 3 秒。'
      : 'In a separate sample of 100 requests, 90 take 0.1 seconds each and 10 take 3 seconds each. The mean is 0.39 seconds and P95 is 3 seconds.'}</div>
  </figure>;
}
