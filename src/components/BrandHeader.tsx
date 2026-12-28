'use client';

import { useEffect, useState } from 'react';
import { TAG_WORDS } from '../data/content';

function getISTTime(): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: Intl.DateTimeFormatPartTypes) =>
    parts.find((x) => x.type === t)?.value ?? '';
  return `${get('hour')} ${get('minute')} IST UTC/GMT+5:30`;
}

function SplitWord({ text }: { text: string }) {
  return (
    <span className="m" aria-hidden="true">
      <span className="w">
        {[...text].map((char, idx) => (
          <i key={idx}>{char}</i>
        ))}
      </span>
    </span>
  );
}

export function BrandHeader() {
  const [clock, setClock] = useState('');

  // Filled in after mount: the server's time would not match the visitor's.

  useEffect(() => {
    setClock(getISTTime());
    const id = setInterval(() => setClock(getISTTime()), 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <div id="brand">
        <h1 className="nm" aria-label="Studio Cannelle">
          <SplitWord text="STUDIO" />
          {/* The travelling star (#star) docks in this space; there is only the one. */}
          <span className="gap" />
          <SplitWord text="CANNELLE" />
        </h1>
        {/* The same name in white, shown in the footer only where black lies behind it. */}
        <div className="nm nmWhite" aria-hidden="true">
          <SplitWord text="STUDIO" />
          <span className="gap" />
          <SplitWord text="CANNELLE" />
        </div>
        <div id="meta">
          <span id="clk">{clock}</span>
          <span>MUMBAI</span>
        </div>
      </div>
      <div id="tag" className="mono">
        {TAG_WORDS.map((word) => (
          <span key={word}>{word}</span>
        ))}
      </div>
      {/* White twin of the motto, for where the footer's black lies behind it. */}
      <div id="tagWhite" className="mono" aria-hidden="true">
        {TAG_WORDS.map((word) => (
          <span key={word}>{word}</span>
        ))}
      </div>
    </>
  );
}
