import { BrandHeader } from '../components/BrandHeader';
import { EnquirySection } from '../components/EnquirySection';
import { FooterSection } from '../components/FooterSection';
import { HeroSection } from '../components/HeroSection';
import { HorseStage } from '../components/HorseStage';
import { IntroSection } from '../components/IntroSection';
import { Navigation } from '../components/Navigation';
import { PhilosophySection } from '../components/PhilosophySection';
import { ProcessSection } from '../components/ProcessSection';
import { ReferralSection } from '../components/ReferralSection';
import { ServicesSection } from '../components/ServicesSection';
import { Stage } from '../components/Stage';
import { ASSETS } from '../data/content';

export default function Page() {
  return (
    <>
      <div id="scroller" />
      <Stage
        before={
          <>
            <HorseStage />
            <HeroSection />
            <BrandHeader />
          </>
        }
        after={
          <>
            <div id="hint">SCROLL ↓</div>
            <IntroSection />
            <ServicesSection />
            <ReferralSection />
            <PhilosophySection />
            <ProcessSection />
            <EnquirySection />
            <FooterSection />
            <Navigation />
            <div id="veil" style={{ '--b': '0px' } as React.CSSProperties} />
            <div id="star">
              <img src={ASSETS.star} alt="" />
            </div>
            <div id="cur" style={{ '--cc': 'rgb(5,5,5)' } as React.CSSProperties} />
          </>
        }
      />
    </>
  );
}
