import ShoulderHero from "./ShoulderHero";

export default function HeroPortrait({ paused }) {
  return (
    <div className="hero-portrait" data-paused={paused}>
      <img
        src="/images/about/seavik-portrait-datejust.webp"
        width="1254"
        height="1254"
        alt="Mao Seavik in a navy suit with a miniature Spider-Man sitting on his left shoulder"
        fetchPriority="high"
      />
      <svg viewBox="0 0 1254 1254" aria-hidden="true">
        <defs>
          <radialGradient id="watch-glow">
            <stop stopColor="#fffbe5" />
            <stop offset=".24" stopColor="#ffe2a0" stopOpacity=".56" />
            <stop offset="1" stopColor="#ffb957" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Anchor the reflection to the watch bezel in the portrait's pixel coordinates. */}
        <g transform="translate(514 1055) rotate(-35)">
          <g className="watch-glint" fill="url(#watch-glow)">
            <ellipse rx="44" ry="26" />
            <ellipse rx="52" ry="3" />
            <ellipse rx="3" ry="22" />
          </g>
        </g>
      </svg>
      <ShoulderHero paused={paused} />
    </div>
  );
}
