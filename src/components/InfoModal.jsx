import { useEffect } from 'react';

export default function InfoModal({ modalKey, t, onClose }) {
  useEffect(() => {
    if (!modalKey) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [modalKey, onClose]);

  if (!modalKey) return null;

  const content = t.footer.modals[modalKey];
  if (!content) return null;

  return (
    <div
      className="modal-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
        <div className="modal-head">
          <h3 id="modal-heading">{content.title}</h3>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label={t.footer.closeLabel}
          >
            ×
          </button>
        </div>
        <p>{content.body}</p>
      </div>
    </div>
  );
}
