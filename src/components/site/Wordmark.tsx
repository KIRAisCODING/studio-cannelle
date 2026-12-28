import { ASSETS, TAG_WORDS } from '../../data/content';

/** The name with its star in the gap, and the motto beneath, as on the home page. */
export function Wordmark() {
  return (
    <header className="pageHead">
      <a className="wordmark" href="/" aria-label="Studio Cannelle, home">
        <span aria-hidden="true">STUDIO</span>
        <span className="gap">
          <img src={ASSETS.star} alt="" />
        </span>
        <span aria-hidden="true">CANNELLE</span>
      </a>
      <div className="tags" aria-hidden="true">
        {TAG_WORDS.map((word) => (
          <span key={word}>{word}</span>
        ))}
      </div>
    </header>
  );
}
