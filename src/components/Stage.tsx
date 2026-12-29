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
import { HorsePhilosophy } from './philosophy/HorsePhilosophy';
import { ProcessSection } from './ProcessSection';
import { ReferralSection } from './ReferralSection';
import { ServicesSection } from './ServicesSection';
import { StickyCta } from './site/StickyCta';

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
        {/* Section transitions: the incoming colour spreading over the outgoing page. */}
        <canvas id="revealShowcase" className="reveal" aria-hidden="true" />
        <canvas id="revealReferral" className="reveal" aria-hidden="true" />
        <canvas id="revealPhilosophy" className="reveal" aria-hidden="true" />
        <ReferralSection />
        <HorsePhilosophy />
        <ProcessSection />
        <div id="hint">SCROLL ↓</div>
      </div>
      <BrandHeader />
      {/* The first screen's two ways in; they leave as the brand settles into the header. */}
      <div className="heroCtas">
        <a className="cta solid" href="/contact" data-cta="hero-start-a-project" data-c="">
          Start a project ↗
        </a>
        <a className="cta" href="/work" data-cta="hero-explore-our-work" data-c="">
          Explore our work
        </a>
      </div>
      <StickyCta home />
      {/* Window for Process → Enquiry: a dark panel, then the form, rise inside it. */}
      <div id="frame">
        <div id="enqWipe" aria-hidden="true" />
        <EnquirySection />
      </div>
      <i className="xmark" aria-hidden="true" />
      <i className="xmark" aria-hidden="true" />
      <FooterSection />
      <Navigation />
      <div id="veil" style={{ '--b': '0px' } as CSSProperties} />
      <div id="star">
        <img src={ASSETS.star} alt="" fetchPriority="high" />
      </div>
      <div id="cur" style={{ '--cc': 'rgb(5,5,5)' } as CSSProperties} />
    </main>
  );
}
