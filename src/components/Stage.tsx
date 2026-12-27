'use client';

import type { CSSProperties } from 'react';
import { useCallback, useState } from 'react';
import { ASSETS } from '../data/content';
import { useStudioExperience } from '../hooks/useStudioExperience';
import { BrandHeader } from './BrandHeader';
import { CarouselSection } from './CarouselSection';
import { EnquirySection } from './EnquirySection';
import { FooterSection } from './FooterSection';
import { HeroSection } from './HeroSection';
import { HorseStage } from './HorseStage';
import { IntroSection } from './IntroSection';
import { Navigation } from './Navigation';
import { PhilosophySection } from './PhilosophySection';
import { ProcessSection } from './ProcessSection';
import { ReferralSection } from './ReferralSection';
import { ServicesSection } from './ServicesSection';

export function Stage() {
  const [activeProject, setActiveProject] = useState(0);
  const [scrollService, setScrollService] = useState(0);

  const handleProject = useCallback((index: number) => setActiveProject(index), []);
  const handleService = useCallback((index: number) => setScrollService(index), []);

  useStudioExperience(handleProject, handleService);

  return (
    <main id="stage" style={{ background: '#d82113' }}>
      {/* Everything that shrinks into the black frame on Process → Enquiry. */}
      <div id="page">
        <HorseStage />
        <HeroSection />
        <CarouselSection activeIndex={activeProject} />
        <IntroSection />
        <ServicesSection activeIndex={scrollService} />
        <ReferralSection />
        <PhilosophySection />
        <ProcessSection />
        <div id="hint">SCROLL ↓</div>
      </div>
      <BrandHeader />
      {/* Black frame: logo panel rises, enquiry form slides up, then the frame fills the screen. */}
      <div id="frame">
        <div id="enqLogo" aria-hidden="true">
          <div className="lpm">STUDIO CANNELLE</div>
        </div>
        <EnquirySection />
      </div>
      <FooterSection />
      <Navigation />
      <div id="veil" style={{ '--b': '0px' } as CSSProperties} />
      <div id="star">
        <img src={ASSETS.star} alt="" />
      </div>
      <div id="cur" style={{ '--cc': 'rgb(5,5,5)' } as CSSProperties} />
    </main>
  );
}
