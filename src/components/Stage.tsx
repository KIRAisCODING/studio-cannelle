'use client';

import { useState, type ReactNode } from 'react';
import { useStudioExperience } from '../hooks/useStudioExperience';
import { CarouselSection } from './CarouselSection';

interface StageProps {
  /** Layers rendered before the carousel. */
  before: ReactNode;
  /** Layers rendered after the carousel. */
  after: ReactNode;
}

export function Stage({ before, after }: StageProps) {
  const [activeProject, setActiveProject] = useState(0);

  useStudioExperience(setActiveProject);

  return (
    <main id="stage" style={{ background: '#d82113' }}>
      {before}
      <CarouselSection activeIndex={activeProject} />
      {after}
    </main>
  );
}
