import { useCallback, useState } from 'react';
import { ASSETS } from './data/content';
import { useStudioExperience } from './hooks/useStudioExperience';
import { InkFilter } from './components/InkFilter';
import { HorseStage } from './components/HorseStage';
import { HeroSection } from './components/HeroSection';
import { BrandHeader } from './components/BrandHeader';
import { CarouselSection } from './components/CarouselSection';
import { IntroSection } from './components/IntroSection';
import { ServicesSection } from './components/ServicesSection';
import { ReferralSection } from './components/ReferralSection';
import { PhilosophySection } from './components/PhilosophySection';
import { ProcessSection } from './components/ProcessSection';
import { EnquirySection } from './components/EnquirySection';
import { FooterSection, Navigation } from './components/FooterSection';

export default function App() {
  const [activeProject, setActiveProject] = useState(0);
  const handleProjectChange = useCallback((idx) => setActiveProject(idx), []);

  useStudioExperience(handleProjectChange);

  return (
    <>
      <InkFilter />
      <div id="scroller" />
      <main id="stage" style={{ background: '#d82113' }}>
        <HorseStage />
        <HeroSection />
        <BrandHeader />
        <CarouselSection activeIndex={activeProject} />
        <div id="hint">SCROLL ↓</div>
        <IntroSection />
        <ServicesSection />
        <ReferralSection />
        <PhilosophySection />
        <ProcessSection />
        <EnquirySection />
        <FooterSection />
        <Navigation />
        <div id="veil" style={{ '--b': '0px' }} />
        <div id="star">
          <img src={ASSETS.star} alt="" />
        </div>
        <div id="cur" style={{ '--cc': 'rgb(5,5,5)' }} />
      </main>
    </>
  );
}
