import { useState } from 'react';
import { submitFeedback } from '../services/feedbackApi';

export default function FeedbackSection({ t, lang }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [deliveryProcess, setDeliveryProcess] = useState('');
  const [improvement, setImprovement] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!rating && !deliveryProcess && !improvement.trim()) {
      setStatus({ type: 'error', message: t.feedback.validationError });
      return;
    }

    setIsSubmitting(true);
    setStatus({ type: '', message: '' });

    try {
      await submitFeedback({
        rating,
        deliveryProcess,
        improvement: improvement.trim(),
        locale: lang,
      });

      setStatus({ type: 'success', message: t.feedback.submitSuccess });
      setRating(0);
      setHoverRating(0);
      setDeliveryProcess('');
      setImprovement('');
    } catch {
      setStatus({ type: 'error', message: t.feedback.submitError });
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStars = hoverRating || rating;

  return (
    <section id="feedback" className="section-feedback-compact">
      <div className="app-container">
        <div className="zayda-card feedback-compact-grid">
          <div className="feedback-compact-copy">
            <h2>{t.feedback.titleLines.join(' ')}</h2>
            <p className="zayda-muted">{t.feedback.subtitle}</p>
          </div>

          <form className="feedback-compact-form" onSubmit={handleSubmit} noValidate>
            <div className="feedback-compact-row">
              <div className="form-group">
                <label className="form-label">{t.feedback.ratingQuestion}</label>
                <div className="star-rating" role="radiogroup" aria-label={t.feedback.ratingQuestion}>
                  {[1, 2, 3, 4, 5].map((value, idx) => {
                    const isActive = value <= rating;
                    const isHover = hoverRating > 0 && value <= activeStars;
                    return (
                      <button
                        key={value}
                        type="button"
                        className={`star-btn${isActive ? ' is-active' : ''}${isHover ? ' is-hover' : ''}`}
                        onMouseEnter={() => setHoverRating(value)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(value)}
                        aria-label={t.feedback.starLabels[idx]}
                        aria-pressed={isActive}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                          <path d="M12 2.5L14.95 8.48L21.55 9.44L16.78 14.09L17.9 20.66L12 17.56L6.1 20.66L7.22 14.09L2.45 9.44L9.05 8.48L12 2.5Z" />
                        </svg>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{t.feedback.processQuestion}</label>
                <div className="rating-options" role="radiogroup" aria-label={t.feedback.processQuestion}>
                  {t.feedback.processOptions.map((option) => {
                    const isSelected = deliveryProcess === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        className={`rating-pill${isSelected ? ' is-selected' : ''}`}
                        onClick={() => setDeliveryProcess(option.value)}
                        aria-pressed={isSelected}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="feedback-submit-row">
              <input
                id="improvement-input"
                name="improvement"
                type="text"
                className="form-input"
                placeholder={t.feedback.improvementPlaceholder}
                value={improvement}
                onChange={(e) => setImprovement(e.target.value)}
              />
              <button type="submit" className="zayda-btn zayda-btn-terracotta" disabled={isSubmitting}>
                {isSubmitting ? t.feedback.submitting : t.feedback.submit}
              </button>
            </div>

            {status.message && (
              <p
                className={`form-status${status.type === 'error' ? ' is-error' : ''}`}
                role="status"
                aria-live="polite"
              >
                {status.message}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
