export function InkFilter() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }}>
      <filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence
          id="tb"
          type="fractalNoise"
          baseFrequency=".016 .02"
          numOctaves="2"
          seed="4"
          result="n"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="n"
          scale="7"
          xChannelSelector="R"
          yChannelSelector="G"
          result="d"
        />
        <feGaussianBlur in="d" stdDeviation=".6" />
      </filter>
    </svg>
  );
}
