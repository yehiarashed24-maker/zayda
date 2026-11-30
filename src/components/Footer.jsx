export default function Footer({ t, onOpenModal }) {
  const isAr = t.switchLangLabel === 'EN';

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-links">
          <button
            type="button"
            className="footer-pill"
            onClick={() => window.dispatchEvent(new CustomEvent('zayda:open-ai'))}
          >
            {isAr ? 'الدعم الذكي (ZAYDA AI)' : 'AI Support'}
          </button>
          <button type="button" className="footer-pill" onClick={() => onOpenModal('terms')}>
            {t.footer.terms}
          </button>
          <button type="button" className="footer-pill" onClick={() => onOpenModal('privacy')}>
            {t.footer.privacy}
          </button>
        </div>
        <span className="footer-badge" dir="ltr">
          {t.tagline}
        </span>
      </div>
    </footer>
  );
}
