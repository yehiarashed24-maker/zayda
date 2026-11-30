export default function ClosingSection({ t }) {
  return (
    <section id="closing" className="section-closing">
      <div className="closing-top">
        <div className="closing-left">
          <h2 className="closing-title">
            {t.closing.titleLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
          <p className="closing-subtext">{t.closing.subtext}</p>
        </div>

        <div className="contact-card">
          <div className="contact-col">
            <p className="contact-strong">{t.brandName}</p>
            <p dir="ltr" className="contact-ltr">
              {t.taglineShort}
            </p>
            <p>{t.closing.categories}</p>
          </div>
          <div className="contact-col">
            <p>
              <span className="contact-strong">{t.closing.phoneLabel}</span>{' '}
              <span dir="ltr">123-456-7890</span>
            </p>
            <p>
              <span className="contact-strong">{t.closing.emailLabel}</span>{' '}
              <span dir="ltr">hello@zayda.app</span>
            </p>
            <p>
              <span className="contact-strong">{t.closing.socialLabel}</span>{' '}
              <span dir="ltr">@zayda.app</span>
            </p>
          </div>
        </div>
      </div>

      <div className="closing-banner">
        <img src="/assets/footer-banner.jpg" alt={t.closing.bannerAlt} loading="lazy" />
      </div>
    </section>
  );
}
