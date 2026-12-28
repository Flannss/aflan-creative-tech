import React from 'react';
import { ArrowRight, ExternalLink, Layers, Users } from 'lucide-react';
import { satuRuangStudioProfile } from '@/data/projects';

interface SatuRuangStudioModuleProps {
  compact?: boolean;
}

/**
 * Shared Quiet-Luxury Studio Breakdown for Satu Ruang Creative.
 * Used cleanly on both `/journey` and `/projects/satu-ruang-creative`.
 * Zero hover-height jitter on outer well so embedded interactive links stay crisp.
 */
export const SatuRuangStudioModule: React.FC<SatuRuangStudioModuleProps> = ({
  compact = false,
}) => {
  return (
    <div className="surface-inset-well-light rounded-2xl p-4 sm:p-5 space-y-5">
      {/* Studio Identity Strip */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-[#8A6D4B]/18">
        <div className="space-y-1 min-w-0">
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8A6D4B] font-medium">
            PROFIL STUDIO · {satuRuangStudioProfile.instagramHandle}
          </p>
          <p className="font-serif italic text-lg sm:text-xl text-[#241914] leading-snug">
            &ldquo;{satuRuangStudioProfile.tagline}&rdquo;
          </p>
          <p className="font-sans text-xs text-[#654B39]">
            {satuRuangStudioProfile.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {satuRuangStudioProfile.services.map((service) => (
            <span
              key={service}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#8A6D4B]/24 font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#302119]"
            >
              <Layers className="size-3 text-[#8A6D4B] shrink-0" aria-hidden="true" />
              <span>{service}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 5-Role Team Breakdown (Aflan Highlighted as Developer) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium">
            <Users className="size-3.5 text-[#8A6D4B]" aria-hidden="true" />
            <span>TIM INTI · 5 PERAN NYATA</span>
          </p>
          <a
            href={satuRuangStudioProfile.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="open"
            className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] uppercase text-[#654B39] hover:text-[#241914] transition-colors"
          >
            <span>{satuRuangStudioProfile.instagramHandle}</span>
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        </div>

        <div
          className={`grid grid-cols-1 ${
            compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
          } gap-2`}
        >
          {satuRuangStudioProfile.team.map((member) => (
            <div
              key={member.name}
              className={`rounded-xl px-3.5 py-2.5 border transition-colors ${
                member.isAflan
                  ? 'bg-[#241914] text-[#FAF6F0] border-[#C29868]/45'
                  : 'bg-[#FAF6F0] text-[#241914] border-[#8A6D4B]/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-[9.5px] tracking-[0.14em] uppercase ${
                    member.isAflan ? 'text-[#E5D0AE] font-medium' : 'text-[#8A6D4B]'
                  }`}
                >
                  {member.role}
                </span>
                {member.isAflan && (
                  <span className="px-2 py-0.5 rounded-full bg-[#C29868]/20 border border-[#E5D0AE]/35 font-mono text-[8.5px] tracking-[0.14em] uppercase text-[#E5D0AE]">
                    Peran Saya
                  </span>
                )}
              </div>
              <p
                className={`font-sans text-xs sm:text-[13px] font-medium mt-1 leading-snug ${
                  member.isAflan ? 'text-[#FAF6F0]' : 'text-[#241914]'
                }`}
              >
                {member.name}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 4-Step Workflow Strip */}
      <div className="space-y-2.5">
        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium">
          ALUR KERJA 4 TAHAP
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {satuRuangStudioProfile.workflow.map((step, idx) => (
            <div
              key={step.code}
              className="relative rounded-xl bg-[#FAF6F0] border border-[#8A6D4B]/20 px-3 py-2.5"
            >
              <div className="flex items-center justify-between gap-1 font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#8A6D4B] tabular-nums">
                <span>
                  {step.code} · {step.shortLabel}
                </span>
                {idx < satuRuangStudioProfile.workflow.length - 1 && (
                  <ArrowRight
                    className="hidden sm:block size-3 text-[#C29868]"
                    aria-hidden="true"
                  />
                )}
              </div>
              <p className="font-sans text-xs font-medium text-[#241914] mt-1 leading-snug">
                {step.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Work Highlights */}
      <div className="space-y-2.5">
        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium">
          SOROTAN KARYA TERVERIFIKASI
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {satuRuangStudioProfile.highlights.map((work) => (
            <div
              key={work.id}
              className="rounded-xl bg-[#FAF6F0] border border-[#8A6D4B]/22 p-3.5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <span className="inline-block font-mono text-[9px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-full bg-[#EFE6D8] border border-[#8A6D4B]/24 text-[#654B39]">
                  {work.badge}
                </span>
                <h4 className="font-serif text-base font-medium text-[#241914] leading-snug">
                  {work.title}
                </h4>
                <p className="font-sans text-xs leading-relaxed text-[#302119]/85">
                  {work.description}
                </p>
                {work.disclaimer && (
                  <p className="font-mono text-[9.5px] tracking-[0.06em] text-[#8C2430] pt-0.5">
                    Catatan: {work.disclaimer}
                  </p>
                )}
              </div>

              {work.externalUrl && (
                <a
                  href={work.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="inline-flex items-center gap-1.5 min-h-[36px] font-mono text-[10px] tracking-[0.14em] uppercase text-[#654B39] hover:text-[#241914] border-t border-[#8A6D4B]/16 pt-2 transition-colors"
                >
                  <span className="truncate">{work.externalLabel ?? 'Buka Prototipe'}</span>
                  <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
