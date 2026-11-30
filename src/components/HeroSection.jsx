export default function HeroSection({ t }) {
  return (
    <section id="hero" className="section-hero">
      <div className="hero-grid">
        <div className="hero-content">
          <p className="hero-brand-sub" dir="ltr">
            {t.tagline}
          </p>

          <h1 className="hero-title">
            {t.hero.lines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h1>

          <p className="hero-description">{t.hero.description}</p>

          <div className="hero-cta-wrap">
            <a href="#feedback" className="btn-terracotta">
              {t.hero.cta}
            </a>
          </div>
        </div>

        <div className="hero-poster-wrap" aria-hidden="true">
          <div className="hero-arch-poster">
            <div className="hero-arch-inner">
              <svg className="hero-poster-sprig" viewBox="0 0 88 72" width="76" height="62" fill="none">
                <path
                  d="M44 64V18"
                  stroke="#E8EFEA"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path
                  d="M44 46C30 46 20 37 20 25C32 25 41 33 44 46Z"
                  stroke="#43AA6F"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M44 36C58 36 68 27 68 15C56 15 47 23 44 36Z"
                  stroke="#E8EFEA"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M44 18C44 10 50 5 57 5C57 13 51 18 44 18Z"
                  fill="#43AA6F"
                />
              </svg>

              <span className="hero-poster-wordmark" dir="ltr">
                ZAYDA
              </span>

              <div className="hero-poster-divider">
                <span className="hero-poster-line" />
                <span className="hero-poster-dot" />
                <span className="hero-poster-line" />
              </div>

              <span className="hero-poster-tagline" dir="ltr">
                {t.taglineShort}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
