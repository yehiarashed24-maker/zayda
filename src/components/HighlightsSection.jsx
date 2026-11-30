export default function HighlightsSection({ t }) {
  return (
    <section id="highlights" className="section-highlights">
      <div className="highlights-grid">
        <div className="highlights-intro">
          <div className="highlights-heading-wrap">
            <h2 className="highlights-title">
              {t.highlights.titleLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h2>

            <svg className="trio-oval-motif" viewBox="0 0 130 136" fill="none" aria-hidden="true">
              <ellipse cx="26" cy="68" rx="22" ry="64" fill="#0E3B2E" />
              <ellipse cx="65" cy="68" rx="22" ry="64" fill="#0E3B2E" />
              <ellipse cx="104" cy="68" rx="22" ry="64" fill="#0E3B2E" />
              <path d="M45.5 28C51 40 51 96 45.5 108C40 96 40 40 45.5 28Z" fill="#43AA6F" />
              <path d="M84.5 28C90 40 90 96 84.5 108C79 96 79 40 84.5 28Z" fill="#E8EFEA" />
            </svg>
          </div>
        </div>

        {t.highlights.cards.map((card) => (
          <article className="service-card" key={card.image}>
            <img src={card.image} alt={card.alt} className="service-card-img" loading="lazy" />
            <div className="service-pill">
              <h3 className="service-pill-title">{card.title}</h3>
              <p className="service-pill-desc">{card.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
