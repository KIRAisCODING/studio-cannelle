import { Fragment, type CSSProperties } from 'react';

const LINES = ['We do everything you need', 'To make your brand bloom'];

/** The services statement, split so each word can rise out of its own mask. */
export function ServicesHeadline() {
  let order = 0;
  return (
    <>
      {LINES.map((line, i) => (
        <Fragment key={line}>
          {i > 0 && <br />}
          {line.split(' ').map((word, w) => (
            <Fragment key={w}>
              {w > 0 && ' '}
              <span className="hw">
                <span style={{ '--w': order++ } as CSSProperties}>{word}</span>
              </span>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </>
  );
}
