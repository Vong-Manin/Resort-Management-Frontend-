/**
 * Filterable catalog of dining, spa, and island excursion experiences.
 */

import React, { useState } from 'react';
import { HERO_SLIDES } from '../../data/media';
import { PageHeroBanner } from '../../components/common/UIPrimitives';
import { ExperienceCard } from '../../components/cards/ShowcaseCards';

export function GuestExperiences({ t, services, isDark, currency, onOpenService }) {
  const [cat, setCat] = useState('All');
  const list = services.filter((s) => s.active && (cat === 'All' || s.category === cat));
  return (
    <div className="pb-20 space-y-10">
      <PageHeroBanner eyebrow="Dining · Wellness · Sea" title="Curated Coastal Experiences" subtitle="Private dining, botanical spa rituals, and island charters managed directly by our resort team." image={HERO_SLIDES[1].url} />
      <div className="max-w-[1280px] mx-auto px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap gap-2">
          {['All', 'Dining', 'Spa', 'Excursions'].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`h-10 px-5 rounded-xl text-xs font-bold border cursor-pointer ${cat === c ? 'bg-[#C89B4B] text-[#091217] border-[#C89B4B]' : isDark ? 'bg-[#111c21] border-white/10' : 'bg-white border-[#DCD5C9]'}`}>{c}</button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((s) => <ExperienceCard key={s.id} srv={s} t={t} isDark={isDark} currency={currency} onOpen={() => onOpenService(s)} />)}
        </div>
      </div>
    </div>
  );
}

