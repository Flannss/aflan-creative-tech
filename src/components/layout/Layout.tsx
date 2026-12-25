import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ScrollProgress } from '@/components/motion/ScrollProgress';
import { CustomCursor } from '@/components/motion/CustomCursor';
import { BackToTop } from '@/components/ui/BackToTop';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { CvModal } from '@/components/ui/CvModal';
import { OPEN_CV_EVENT } from '@/data/cv';
import { CertificatePreviewModal } from '@/components/achievements/CertificatePreviewModal';
import { achievementsData, type AchievementEntry } from '@/data/achievements';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

interface LayoutProps {
  children: React.ReactNode;
  splashActive?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, splashActive = false }) => {
  const location = useLocation();
  const [commandOpen, setCommandOpen] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);
  const [previewDocEntry, setPreviewDocEntry] = useState<AchievementEntry | null>(null);
  const ciscoCertEntry =
    achievementsData.find((item) => item.id === 'cisco-ccna-intro-networks') ?? null;
  const jpmbaPubEntry =
    achievementsData.find((item) => item.id === 'publikasi-pengabdian-garuda') ?? null;

  useDocumentMeta();

  useEffect(() => {
    const handleOpenCommand = () => {
      if (!splashActive) {
        setCommandOpen(true);
      }
    };
    const handleOpenCv = () => {
      if (!splashActive) {
        setCvOpen(true);
      }
    };
    window.addEventListener('aflan-open-command-palette', handleOpenCommand);
    window.addEventListener(OPEN_CV_EVENT, handleOpenCv);
    return () => {
      window.removeEventListener('aflan-open-command-palette', handleOpenCommand);
      window.removeEventListener(OPEN_CV_EVENT, handleOpenCv);
    };
  }, [splashActive]);

  return (
    <div className="relative min-h-[100svh] flex flex-col bg-obsidian text-ivory">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-90 focus:px-4 focus:py-2 focus:bg-champagne focus:text-obsidian focus:font-mono focus:text-xs focus:uppercase focus:tracking-widest"
      >
        Lompat ke konten utama
      </a>

      <ScrollProgress />
      <BackToTop />
      <CustomCursor />
      <Navbar
        onOpenCommandPalette={() => setCommandOpen(true)}
        onOpenCv={() => setCvOpen(true)}
      />

      <main id="main-content" className="flex-1 w-full">
        {children}
      </main>

      <Footer
        onOpenCommandPalette={() => setCommandOpen(true)}
        onOpenCv={() => setCvOpen(true)}
        hideTopCta={location.pathname === '/' || location.pathname === '/contact'}
      />
      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        onOpenCv={() => setCvOpen(true)}
        onOpenCertificate={() => setPreviewDocEntry(ciscoCertEntry)}
        onOpenPublication={() => setPreviewDocEntry(jpmbaPubEntry)}
        disabled={splashActive}
      />
      <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
      <CertificatePreviewModal
        entry={previewDocEntry}
        onClose={() => setPreviewDocEntry(null)}
      />
    </div>
  );
};
