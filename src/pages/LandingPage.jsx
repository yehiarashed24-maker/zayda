import HeroSection from '../components/HeroSection';
import HighlightsSection from '../components/HighlightsSection';
import FeedbackSection from '../components/FeedbackSection';
import ClosingSection from '../components/ClosingSection';

export default function LandingPage({ t, lang }) {
  return (
    <>
      <HeroSection t={t} />
      <HighlightsSection t={t} />
      <FeedbackSection t={t} lang={lang} />
      <ClosingSection t={t} />
    </>
  );
}
