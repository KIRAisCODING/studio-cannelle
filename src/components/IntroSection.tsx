import { Fragment } from 'react';
import { ASSETS, INTRO_TEXT } from '../data/content';

export function IntroSection() {
  const words = INTRO_TEXT.split(' ');

  return (
    <section className="sec" id="intro">
      <p id="lead">
        {words.map((word, i) => (
          <Fragment key={i}>
            {i > 0 ? ' ' : null}
            {word[0] === '{' ? (
              <span className="pill">
                <img
                  src={ASSETS.phil[word[1] === '1' ? 2 : 0]}
                  alt=""
                />
              </span>
            ) : (
              <span className={`wd${i < 10 ? ' k' : ''}`}>
                <span className="fl">
                  <span className="ff">{word}</span>
                  <span className="bk" data-w={word} aria-hidden="true" />
                </span>
              </span>
            )}
          </Fragment>
        ))}
      </p>
    </section>
  );
}
