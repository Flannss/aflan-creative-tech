import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useReducedMotion,
} from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Download,
  FileText,
  Github,
  Instagram,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import { contactData } from '@/data/contact';
import { cvData, openCvModal } from '@/data/cv';
import { personalData } from '@/data/personal';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { TextReveal } from '@/components/motion/TextReveal';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';
import { EASE_LUXURY } from '@/utils/motion';

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

type SubmitPhase = 'idle' | 'loading' | 'success' | 'error';

const CONTACT_ENDPOINT =
  import.meta.env.VITE_CONTACT_ENDPOINT ||
  'https://formsubmit.co/ajax/aflanmuafazulfiqar02@gmail.com';

const QUICK_TOPICS = [
  {
    id: 'web',
    label: 'Proyek Web',
    subject: 'Kolaborasi Web Development',
    starter:
      'Halo Aflan, saya ingin berdiskusi soal pengembangan website/antarmuka frontend untuk proyek kami. ',
  },
  {
    id: 'qa',
    label: 'Software QA',
    subject: 'Software QA & Evaluasi',
    starter:
      'Halo Aflan, kami membutuhkan bantuan pengujian Software QA dan dokumentasi bug antarmuka. ',
  },
  {
    id: 'studio',
    label: 'Kolaborasi Studio',
    subject: 'Kolaborasi Satu Ruang Creative',
    starter:
      'Halo Aflan, saya tertarik membahas kolaborasi desain & web bersama Satu Ruang Creative. ',
  },
  {
    id: 'intern',
    label: 'Peluang Magang',
    subject: 'Peluang Magang / Proyek',
    starter:
      'Halo Aflan, kami punya informasi peluang magang/proyek untuk peran Frontend atau QA. ',
  },
] as const;

const SUBJECT_PRESETS = QUICK_TOPICS.map((item) => item.subject);

const ERROR_SHAKE_KEYFRAMES = [0, -4, 4, -3, 3, 0];

function getPurwokertoTime(): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: personalData.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
      .format(new Date())
      .replace('.', ':');
  } catch {
    return '--:--';
  }
}

export const ContactPage: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const resetSuccessTimerRef = useRef<number | null>(null);

  const [localTime, setLocalTime] = useState<string>(() => getPurwokertoTime());
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();

  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    subject: SUBJECT_PRESETS[0],
    message: '',
  });
  const [activeTopicId, setActiveTopicId] = useState<string>(QUICK_TOPICS[0].id);

  const handleSelectQuickTopic = (topic: (typeof QUICK_TOPICS)[number]) => {
    setActiveTopicId(topic.id);
    setValues((prev) => {
      const isStarterOrEmpty =
        prev.message.trim().length === 0 ||
        QUICK_TOPICS.some((t) => prev.message.trim() === t.starter.trim());
      return {
        ...prev,
        subject: topic.subject,
        message: isStarterOrEmpty ? topic.starter : prev.message,
      };
    });
    setErrors((err) => ({ ...err, subject: undefined, message: undefined }));
  };
  const [honey, setHoney] = useState<string>('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitPhase, setSubmitPhase] = useState<SubmitPhase>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [isActivationNotice, setIsActivationNotice] = useState<boolean>(false);

  const nameShake = useAnimationControls();
  const emailShake = useAnimationControls();
  const subjectShake = useAnimationControls();
  const messageShake = useAnimationControls();
  const submitShake = useAnimationControls();

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLocalTime(getPurwokertoTime());
    }, 30000);

    return () => {
      window.clearInterval(timer);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (resetSuccessTimerRef.current !== null) {
        window.clearTimeout(resetSuccessTimerRef.current);
      }
    };
  }, []);

  const copyValue = async (
    id: string,
    text: string,
    toastTitle: string,
    toastDetail?: string,
  ) => {
    const copiedOk = await copyTextSafely(text);
    if (copiedOk) {
      setCopiedId(id);
      showToast(toastTitle, toastDetail ?? text);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 3000);
    } else {
      showToast('Salin Manual', text);
    }
  };

  const validate = (form: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Isi nama minimal 2 huruf dulu ya.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      nextErrors.email = 'Cek lagi format alamat emailnya.';
    }
    if (form.subject.trim().length < 3) {
      nextErrors.subject = 'Pilih topik atau tulis subjek singkat minimal 3 huruf.';
    }
    if (form.message.trim().length < 15) {
      nextErrors.message = 'Tulis pesan minimal 15 karakter supaya konteksnya jelas.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitPhase === 'loading') return;

    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setFeedbackMessage(null);
      setSubmitPhase('idle');
      if (!prefersReducedMotion) {
        const shakeAnimation = {
          x: ERROR_SHAKE_KEYFRAMES,
          transition: { duration: 0.24, ease: EASE_LUXURY },
        };
        if (validationErrors.name) void nameShake.start(shakeAnimation);
        if (validationErrors.email) void emailShake.start(shakeAnimation);
        if (validationErrors.subject) void subjectShake.start(shakeAnimation);
        if (validationErrors.message) void messageShake.start(shakeAnimation);
      }
      return;
    }

    if (honey.trim().length > 0) {
      setSubmitPhase('success');
      return;
    }

    setSubmitPhase('loading');
    setFeedbackMessage(null);
    setIsActivationNotice(false);

    if (resetSuccessTimerRef.current !== null) {
      window.clearTimeout(resetSuccessTimerRef.current);
    }

    const trimmedName = values.name.trim();
    const trimmedEmail = values.email.trim();
    const trimmedSubject = values.subject.trim();
    const trimmedMessage = values.message.trim();

    const formData = new FormData();
    formData.append('name', trimmedName);
    formData.append('email', trimmedEmail);
    formData.append('subject', trimmedSubject);
    formData.append('message', trimmedMessage);
    formData.append('_subject', `[AFLAN DOSSIER] Pesan dari ${trimmedName}`);
    formData.append('_replyto', trimmedEmail);
    formData.append('_template', 'table');
    formData.append('_captcha', 'false');
    formData.append('_honey', '');

    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      const data: { success?: boolean | string; message?: string } | null =
        await res.json().catch(() => null);

      const isSuccess =
        res.ok && (data?.success === true || data?.success === 'true');

      if (!isSuccess) {
        const serverMessage = typeof data?.message === 'string' ? data.message : '';
        throw new Error(
          serverMessage || `HTTP ${res.status}: Pengiriman tidak dapat diproses oleh server.`,
        );
      }

      setSubmitPhase('success');
      setIsActivationNotice(false);
      setFeedbackMessage(
        `Terima kasih, ${trimmedName}. Pesanmu sudah terkirim langsung ke inbox Aflan (${contactData.email}) dan akan dibalas ke ${trimmedEmail}.`,
      );
      setValues({
        name: '',
        email: '',
        subject: SUBJECT_PRESETS[0],
        message: '',
      });
      showToast('Pesan Terkirim Langsung', 'Pesanmu sudah masuk ke inbox Aflan.');

      resetSuccessTimerRef.current = window.setTimeout(() => {
        resetSuccessTimerRef.current = null;
        setSubmitPhase('idle');
      }, 4200);
    } catch (err) {
      if (import.meta.env.DEV) {
        console.warn('[ContactPage] Direct email submission error:', err);
      }

      const rawErrorMessage = err instanceof Error ? err.message : '';
      const requiresActivation = /activat(e|ion)/i.test(rawErrorMessage);

      setSubmitPhase('error');
      setIsActivationNotice(requiresActivation);
      setFeedbackMessage(
        requiresActivation
          ? 'Endpoint pengiriman langsung sedang menunggu konfirmasi aktivasi pertama di kotak masuk email tujuan. Sementara aktivasi diselesaikan, silakan salin alamat email Aflan atau hubungi langsung via WhatsApp di bawah ini.'
          : 'Koneksi pengiriman langsung sedang terkendala. Silakan salin alamat email Aflan dalam 1 klik atau hubungi langsung via WhatsApp di bawah ini.',
      );
      if (!prefersReducedMotion) {
        void submitShake.start({
          x: ERROR_SHAKE_KEYFRAMES,
          transition: { duration: 0.24, ease: EASE_LUXURY },
        });
      }
    }
  };

  const requireDraftMessage = (): boolean => {
    if (values.message.trim().length >= 5) return true;
    setErrors((prev) => ({
      ...prev,
      message:
        'Tulis pesan singkat dulu (minimal 5 karakter) atau pilih salah satu topik cepat di atas.',
    }));
    const msgEl = document.getElementById('contact-message');
    if (msgEl instanceof HTMLTextAreaElement) {
      msgEl.focus();
    }
    if (!prefersReducedMotion) {
      void messageShake.start({
        x: ERROR_SHAKE_KEYFRAMES,
        transition: { duration: 0.24, ease: EASE_LUXURY },
      });
    }
    return false;
  };

  const buildFormattedDraft = (): { subject: string; body: string } => {
    const selectedTopic =
      QUICK_TOPICS.find((t) => t.id === activeTopicId) ?? QUICK_TOPICS[0];
    const senderName = values.name.trim() || 'Pengunjung Portofolio';
    const subjectLine = values.subject.trim() || selectedTopic.subject;
    const messageBody = values.message.trim();
    const senderEmail = values.email.trim();

    const lines = [
      `Halo Aflan, saya ${senderName}.`,
      `Topik: ${subjectLine}`,
      ...(senderEmail ? [`Email balasan: ${senderEmail}`] : []),
      '',
      messageBody,
    ];
    return {
      subject: `[AFLAN DOSSIER] ${subjectLine} — ${senderName}`,
      body: lines.join('\n'),
    };
  };

  const handleOpenWhatsAppDraft = () => {
    if (!requireDraftMessage()) return;
    const { body } = buildFormattedDraft();
    const digits = contactData.whatsappNumber.replace(/\D/g, '');
    const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(body)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showToast('Membuka WhatsApp', 'Draf pesan sudah otomatis terisi.');
  };

  const handleOpenMailtoDraft = () => {
    if (!requireDraftMessage()) return;
    const { subject, body } = buildFormattedDraft();
    const mailtoUrl = `mailto:${contactData.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  };

  const handleCopyDraft = () => {
    if (!requireDraftMessage()) return;
    const { subject, body } = buildFormattedDraft();
    void copyValue(
      'draft-message',
      `${subject}\n\n${body}`,
      'Draf Pesan Tersalin',
      'Siap ditempel ke Email atau WhatsApp.',
    );
  };

  return (
    <div className="w-full overflow-x-clip">
      <section
        data-cursor-tone="light"
        className="relative bg-[#FAF6F0] text-espresso pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-14 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <CalmBackdrop variant="silk-caustic" tone="light" />
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
          <Reveal
            variant="up"
            immediate
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] whitespace-nowrap font-medium text-cognac">
              CONTACT
            </span>
            <span className="hidden sm:inline-flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap font-medium text-cognac tabular-nums">
              <Clock className="size-3.5" aria-hidden="true" />
              PURWOKERTO · {localTime} WIB
            </span>
          </Reveal>
          <HairlineRule tone="espresso" immediate className="mt-6" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-10 lg:pt-12 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-espresso/90"
                lines={[
                  <>Ngobrol langsung</>,
                  <>
                    <span className="italic text-bronze">soal proyek &amp; kolaborasi</span>.
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" immediate delay={0.08} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-espresso/80 prose-editorial">
                {contactData.availabilityNote}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <SectionSeam
        variant="editorial-notch"
        fromColor="#FAF6F0"
        toColor="#241914"
        tone="dark"
      />

      <section
        data-nav-surface="dark"
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-ivory py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 2xl:gap-14 items-start">
          {/* KOLOM KIRI: KANAL LANGSUNG, KETERSEDIAAN & KONTAK CEPAT */}
          <Reveal variant="up" className="lg:col-span-5 min-w-0 space-y-6">
            {/* Availability & Location Header Card (Warm Walnut Desk Surface) */}
            <SpotlightCard
              tone="dark"
              className="w-full max-w-full min-w-0 rounded-2xl bg-[#33241C] border border-[#453227] p-5 sm:p-6 space-y-4"
            >
              <div className="relative z-10 flex items-center justify-between gap-3 pb-3 border-b border-champagne/15">
                <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-champagne">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-champagne shadow-[0_0_10px_rgba(216,195,165,0.8)] animate-pulse motion-reduce:animate-none"
                  />
                  KETERSEDIAAN
                </span>
                <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-taupe tabular-nums">
                  {localTime} WIB
                </span>
              </div>

              <h2 className="relative z-10 font-serif text-2xl sm:text-3xl font-light tracking-tight text-ivory/95 leading-snug">
                {contactData.availabilityStatus}
              </h2>

              <div className="relative z-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono uppercase tracking-[0.14em] text-champagne/85">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-champagne" aria-hidden="true" />
                  Purwokerto, Jawa Tengah
                </span>
                <span className="text-taupe">·</span>
                <span className="text-ivory/80">{personalData.studyProgram}</span>
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-2.5 pt-2 border-t border-champagne/15">
                <button
                  type="button"
                  onClick={openCvModal}
                  data-cursor-label="CV"
                  data-magnetic="true"
                  className="btn-atelier-ghost inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border border-champagne/40 bg-obsidian/70 text-champagne font-mono text-[10px] tracking-[0.16em] uppercase font-medium hover:border-champagne hover:bg-champagne/14 hover:text-ivory transition-all cursor-pointer"
                >
                  <FileText className="size-3.5" aria-hidden="true" />
                  <span>Lihat &amp; Unduh CV</span>
                </button>
                <a
                  href={cvData.pdfPath}
                  download={cvData.pdfFilename}
                  data-cursor-label="PDF"
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-champagne/25 bg-transparent text-ivory/85 font-mono text-[10px] tracking-[0.15em] uppercase hover:border-champagne hover:text-champagne transition-all"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  <span>Unduh PDF</span>
                </a>
              </div>
            </SpotlightCard>

            {/* Kontainer Kontak Cepat terpisah secara visual dari Form */}
            <div className="space-y-4 pt-2">
              <div aria-hidden="true" className="editorial-rule-ornament editorial-rule-ornament-dark pb-1">
                <span className="editorial-rule-ornament-diamond" />
              </div>
              <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.25em] whitespace-nowrap font-medium text-champagne">
                KANAL LANGSUNG
              </p>

              {/* Primary Email Copy Card */}
              <SpotlightCard
                tone="dark"
                className="w-full max-w-full min-w-0 rounded-2xl bg-[#33241C] border border-[#453227] p-5 sm:p-6 space-y-4"
              >
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] text-champagne">
                      EMAIL RESMI
                    </span>
                    <p className="font-serif text-lg sm:text-xl text-ivory mt-1 break-all">
                      {contactData.email}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="shrink-0 size-9 rounded-full border border-champagne/25 flex items-center justify-center text-champagne"
                  >
                    <Mail className="size-4" />
                  </span>
                </div>

                <div className="relative z-10 pt-3 border-t border-champagne/15 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-sans text-xs text-ivory/70">
                    Respons utama untuk proyek, magang &amp; kolaborasi
                  </span>
                  <button
                    type="button"
                    data-cursor="copy"
                    data-magnetic="true"
                    onClick={() =>
                      copyValue(
                        'email',
                        contactData.email,
                        'Email Tersalin',
                        contactData.email,
                      )
                    }
                    aria-label="Salin alamat email resmi Aflan"
                    className="btn-atelier-ghost inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-full border border-champagne/45 bg-obsidian/70 text-champagne text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap font-medium hover:bg-champagne hover:text-obsidian transition-all cursor-pointer"
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      {copiedId === 'email' ? (
                        <motion.span
                          key="email-copied"
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, filter: 'blur(2px)', y: 3 }
                          }
                          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, filter: 'blur(2px)', y: -3 }
                          }
                          transition={{ duration: 0.18, ease: EASE_LUXURY }}
                          className="inline-flex items-center gap-2"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          >
                            <motion.path
                              d="M5 13l4 4L19 7"
                              initial={prefersReducedMotion ? false : { pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.22, ease: 'easeOut' }}
                            />
                          </svg>
                          <span>Tersalin</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="email-copy"
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, filter: 'blur(2px)', y: 3 }
                          }
                          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, filter: 'blur(2px)', y: -3 }
                          }
                          transition={{ duration: 0.18, ease: EASE_LUXURY }}
                          className="inline-flex items-center gap-2"
                        >
                          <Copy className="size-3.5 shrink-0" aria-hidden="true" />
                          <span>Salin Email</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </div>
              </SpotlightCard>

              {/* Quick Channel Cards: LinkedIn, WhatsApp, GitHub, Instagram */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
                <a
                  href={contactData.linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="group rounded-xl bg-[#33241C] border border-[#453227] p-5 hover:border-[#B08960] transition-colors flex items-center justify-between gap-4"
                >
                  <div className="relative z-10 flex items-center gap-3.5 min-w-0">
                    <span className="shrink-0 size-10 rounded-full border border-champagne/25 bg-obsidian/60 flex items-center justify-center text-champagne">
                      <Linkedin className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-mono uppercase tracking-[0.15em] text-champagne">
                        LINKEDIN
                      </span>
                      <span className="block font-serif text-base sm:text-lg text-ivory group-hover:text-champagne transition-colors truncate">
                        {contactData.linkedinLabel}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="relative z-10 size-4 shrink-0 text-champagne/75 group-hover:text-champagne group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={contactData.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="group rounded-xl bg-[#33241C] border border-[#453227] p-5 hover:border-[#B08960] transition-colors flex items-center justify-between gap-4"
                >
                  <div className="relative z-10 flex items-center gap-3.5 min-w-0">
                    <span className="shrink-0 size-10 rounded-full border border-champagne/25 bg-obsidian/60 flex items-center justify-center text-champagne">
                      <MessageCircle className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-mono uppercase tracking-[0.15em] text-champagne">
                        WHATSAPP
                      </span>
                      <span className="block font-serif text-lg text-ivory group-hover:text-champagne transition-colors truncate tabular-nums">
                        {contactData.whatsappDisplay}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="relative z-10 size-4 shrink-0 text-champagne/75 group-hover:text-champagne group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={contactData.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="group rounded-xl bg-[#33241C] border border-[#453227] p-5 hover:border-[#B08960] transition-colors flex items-center justify-between gap-4"
                >
                  <div className="relative z-10 flex items-center gap-3.5 min-w-0">
                    <span className="shrink-0 size-10 rounded-full border border-champagne/25 bg-obsidian/60 flex items-center justify-center text-champagne">
                      <Instagram className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-mono uppercase tracking-[0.15em] text-champagne">
                        INSTAGRAM
                      </span>
                      <span className="block font-serif text-lg text-ivory group-hover:text-champagne transition-colors truncate">
                        {contactData.instagramHandle}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="relative z-10 size-4 shrink-0 text-champagne/75 group-hover:text-champagne group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={contactData.githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="group rounded-xl bg-[#33241C] border border-[#453227] p-5 hover:border-[#B08960] transition-colors flex items-center justify-between gap-4"
                >
                  <div className="relative z-10 flex items-center gap-3.5 min-w-0">
                    <span className="shrink-0 size-10 rounded-full border border-champagne/25 bg-obsidian/60 flex items-center justify-center text-champagne">
                      <Github className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-mono uppercase tracking-[0.15em] text-champagne">
                        GITHUB
                      </span>
                      <span className="block font-serif text-lg text-ivory group-hover:text-champagne transition-colors truncate">
                        {contactData.githubHandle}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="relative z-10 size-4 shrink-0 text-champagne/75 group-hover:text-champagne group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </Reveal>

          {/* KOLOM KANAN: FORM PESAN LANGSUNG KE INBOX (Focal Block 4/4: surface-paper-stack) */}
          <Reveal variant="up" delay={0.1} className="lg:col-span-7 min-w-0">
            <div
              data-cursor-tone="light"
              className="surface-warm-stationery surface-paper-stack surface-paper-stack-on-dark w-full max-w-full min-w-0 rounded-2xl text-espresso p-5 sm:p-8 lg:p-10 2xl:p-12"
            >
              <div className="pb-6 mb-6 border-b border-espresso/15 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.22em] whitespace-nowrap font-medium text-cognac">
                      KIRIM PESAN
                    </p>
                    <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-bronze tabular-nums">
                      PESAN LANGSUNG
                    </span>
                  </div>
                  <h2 className="font-serif text-3xl md:text-4xl font-light tracking-tight text-espresso/95">
                    Langsung ke Inbox Aflan
                  </h2>
                  <p className="font-sans text-sm md:text-base text-espresso/80 prose-editorial">
                    Pilih topik cepat di bawah kalau bingung mulai dari mana, atau langsung tulis pesanmu seperti biasa.
                  </p>
                </div>

                {/* 4 Recessed Tactile Switch Tiles with Active Champagne Indicator Dot */}
                <div
                  role="group"
                  aria-label="Pilih topik cepat pesan"
                  className="surface-inset-well-light grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl p-1.5"
                >
                  {QUICK_TOPICS.map((topic) => {
                    const active = activeTopicId === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleSelectQuickTopic(topic)}
                        aria-pressed={active}
                        className={`relative isolate min-h-[42px] px-3 py-2 rounded-xl font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                          active
                            ? 'text-[#FAF6F0] font-medium'
                            : 'text-[#33241C]/82 hover:text-[#241914]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="contact-quick-topic"
                            transition={{ type: 'spring', stiffness: 340, damping: 34, mass: 0.8 }}
                            className="absolute inset-0 z-0 rounded-xl bg-[#241914] shadow-[inset_0_1px_0_rgba(229,208,174,0.22)]"
                          />
                        )}
                        <span
                          aria-hidden="true"
                          className={`relative z-10 size-1.5 rounded-full shrink-0 transition-colors ${
                            active ? 'bg-[#E5D0AE]' : 'bg-[#8A6D4B]/40'
                          }`}
                        />
                        <span className="relative z-10 truncate">{topic.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Hidden Honeypot Anti-Spam Field */}
                <input
                  type="text"
                  name="_honey"
                  value={honey}
                  onChange={(e) => setHoney(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <motion.div animate={nameShake} className="min-w-0 will-change-transform">
                    <label
                      htmlFor="contact-name"
                      className="block text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-cognac mb-2"
                    >
                      NAMA LENGKAP *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={values.name}
                      onChange={(e) => {
                        setValues((v) => ({ ...v, name: e.target.value }));
                        if (errors.name) setErrors((err) => ({ ...err, name: undefined }));
                        if (submitPhase === 'success' || submitPhase === 'error') {
                          setSubmitPhase('idle');
                        }
                      }}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      placeholder="Nama lengkapmu"
                      className={`w-full px-4 py-3 rounded-lg bg-[#FDFBF7] border-b-2 border-x border-t text-espresso text-sm md:text-base placeholder:text-espresso/42 focus:border-[#8A6D4B] focus:bg-[#FFFDF9] focus:outline-hidden transition-colors ${
                        errors.name ? 'border-mocha' : 'border-espresso/15 border-b-[#8A6D4B]/45'
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1.5 font-sans text-xs font-medium text-mocha border-l-2 border-mocha pl-2.5"
                      >
                        {errors.name}
                      </p>
                    )}
                  </motion.div>

                  <motion.div animate={emailShake} className="min-w-0 will-change-transform">
                    <label
                      htmlFor="contact-email"
                      className="block text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-cognac mb-2"
                    >
                      ALAMAT EMAIL *
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={values.email}
                      onChange={(e) => {
                        setValues((v) => ({ ...v, email: e.target.value }));
                        if (errors.email) setErrors((err) => ({ ...err, email: undefined }));
                        if (submitPhase === 'success' || submitPhase === 'error') {
                          setSubmitPhase('idle');
                        }
                      }}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      placeholder="nama@domain.com"
                      className={`w-full px-4 py-3 rounded-lg bg-[#FDFBF7] border-b-2 border-x border-t text-espresso text-sm md:text-base placeholder:text-espresso/42 focus:border-[#8A6D4B] focus:bg-[#FFFDF9] focus:outline-hidden transition-colors ${
                        errors.email ? 'border-mocha' : 'border-espresso/15 border-b-[#8A6D4B]/45'
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1.5 font-sans text-xs font-medium text-mocha border-l-2 border-mocha pl-2.5"
                      >
                        {errors.email}
                      </p>
                    )}
                  </motion.div>
                </div>

                <motion.div
                  animate={subjectShake}
                  className="min-w-0 space-y-3 will-change-transform"
                >
                  <label
                    htmlFor="contact-subject"
                    className="block text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-cognac"
                  >
                    SUBJEK / TOPIK *
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={values.subject}
                    onChange={(e) => {
                      setValues((v) => ({ ...v, subject: e.target.value }));
                      if (errors.subject) {
                        setErrors((err) => ({ ...err, subject: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                    placeholder="Tulis subjek atau pilih topik cepat di atas"
                    className={`w-full px-4 py-3 rounded-lg bg-[#FDFBF7] border-b-2 border-x border-t text-espresso text-sm md:text-base placeholder:text-espresso/42 focus:border-[#8A6D4B] focus:bg-[#FFFDF9] focus:outline-hidden transition-colors ${
                      errors.subject ? 'border-mocha' : 'border-espresso/15 border-b-[#8A6D4B]/45'
                    }`}
                  />
                  {errors.subject && (
                    <p
                      id="contact-subject-error"
                      role="alert"
                      className="font-sans text-xs font-medium text-mocha border-l-2 border-mocha pl-2.5"
                    >
                      {errors.subject}
                    </p>
                  )}
                </motion.div>

                <motion.div animate={messageShake} className="will-change-transform">
                  <label
                    htmlFor="contact-message"
                    className="block text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-cognac mb-2"
                  >
                    PESAN *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={values.message}
                    onChange={(e) => {
                      setValues((v) => ({ ...v, message: e.target.value }));
                      if (errors.message) {
                        setErrors((err) => ({ ...err, message: undefined }));
                      }
                      if (submitPhase === 'success' || submitPhase === 'error') {
                        setSubmitPhase('idle');
                      }
                    }}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? 'contact-message-error' : undefined
                    }
                    placeholder="Ceritakan singkat kebutuhan proyek, QA, magang, atau hal yang ingin didiskusikan..."
                    className={`w-full px-4 py-3 rounded-lg bg-[#FDFBF7] border-b-2 border-x border-t text-espresso text-sm md:text-base placeholder:text-espresso/42 focus:border-[#8A6D4B] focus:bg-[#FFFDF9] focus:outline-hidden resize-y transition-colors ${
                      errors.message ? 'border-mocha' : 'border-espresso/15 border-b-[#8A6D4B]/45'
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="mt-1.5 font-sans text-xs font-medium text-mocha border-l-2 border-mocha pl-2.5"
                    >
                      {errors.message}
                    </p>
                  )}
                </motion.div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <motion.div
                    animate={submitShake}
                    className="w-full sm:w-auto max-w-full will-change-transform"
                  >
                    <button
                      type="submit"
                      disabled={submitPhase === 'loading'}
                      aria-busy={submitPhase === 'loading'}
                      data-magnetic="true"
                      className={`btn-atelier-primary group inline-flex items-center justify-center text-center gap-2.5 w-full sm:w-auto max-w-full sm:min-w-[240px] min-h-[48px] px-5 sm:px-7 py-3.5 rounded-full text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium transition-all duration-300 cursor-pointer disabled:opacity-75 disabled:cursor-wait ${
                        submitPhase === 'success'
                          ? 'bg-bronze text-ivory'
                          : 'bg-espresso text-ivory hover:bg-bronze'
                      }`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {submitPhase === 'loading' && (
                          <motion.span
                            key="loading"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.22, ease: EASE_LUXURY }}
                            className="inline-flex items-center gap-2.5"
                          >
                            <Loader2
                              className="size-4 animate-spin text-champagne"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            Mengirim...
                          </motion.span>
                        )}

                        {submitPhase === 'success' && (
                          <motion.span
                            key="success"
                            initial={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, scale: 0.9 }
                            }
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.28, ease: EASE_LUXURY }}
                            className="inline-flex items-center gap-2.5 text-champagne"
                          >
                            <motion.span
                              initial={
                                prefersReducedMotion
                                  ? false
                                  : { scale: 0.65, rotate: -14 }
                              }
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                              className="inline-flex items-center"
                            >
                              <Check className="size-4 stroke-[2.5]" aria-hidden="true" />
                            </motion.span>
                            Pesan Terkirim
                          </motion.span>
                        )}

                        {(submitPhase === 'idle' || submitPhase === 'error') && (
                          <motion.span
                            key="idle"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, x: 6, y: -6 }
                            }
                            transition={{ duration: 0.22, ease: EASE_LUXURY }}
                            className="inline-flex items-center gap-2.5"
                          >
                            <Send
                              className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                              aria-hidden="true"
                            />
                            Kirim Pesan Langsung
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </motion.div>

                  <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-espresso/60">
                    MASUK LANGSUNG KE INBOX
                  </span>
                </div>

                {/* Dual-Delivery Composer Strip: Live Draft Readiness + WhatsApp, Mailto, & Copy Draft */}
                <div className="pt-5 border-t border-espresso/14 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-cognac">
                      ATAU LANJUTKAN LEWAT JALUR CEPAT
                    </p>
                    <span
                      className={`inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.14em] uppercase ${
                        values.message.trim().length >= 5
                          ? 'text-espresso font-medium'
                          : 'text-bronze/80'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full ${
                          values.message.trim().length >= 5 ? 'bg-[#8A6D4B]' : 'bg-[#C4AB90]'
                        }`}
                      />
                      <span>
                        {values.message.trim().length >= 5
                          ? 'Siap dikirim via WA / Email'
                          : 'Isi pesan singkat terlebih dulu'}
                      </span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleOpenWhatsAppDraft}
                      data-cursor="open"
                      className="btn-atelier-ghost inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full border border-espresso/22 bg-[#FAF6F0] text-espresso font-mono text-[10px] tracking-[0.14em] uppercase font-medium hover:border-espresso hover:bg-espresso hover:text-ivory transition-colors cursor-pointer"
                    >
                      <MessageCircle className="size-3.5" aria-hidden="true" />
                      <span>Kirim via WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenMailtoDraft}
                      data-cursor="open"
                      className="btn-atelier-ghost inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full border border-espresso/22 bg-[#FAF6F0] text-espresso font-mono text-[10px] tracking-[0.14em] uppercase font-medium hover:border-espresso hover:bg-espresso hover:text-ivory transition-colors cursor-pointer"
                    >
                      <Mail className="size-3.5" aria-hidden="true" />
                      <span>Kirim via Email</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      data-cursor="copy"
                      className="btn-atelier-ghost inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full border border-bronze/35 bg-[#EFE6D8]/80 text-espresso font-mono text-[10px] tracking-[0.14em] uppercase font-medium hover:border-espresso transition-colors cursor-pointer"
                    >
                      <AnimatePresence mode="popLayout" initial={false}>
                        {copiedId === 'draft-message' ? (
                          <motion.span
                            key="draft-copied"
                            initial={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, filter: 'blur(2px)', y: 3 }
                            }
                            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, filter: 'blur(2px)', y: -3 }
                            }
                            transition={{ duration: 0.18, ease: EASE_LUXURY }}
                            className="inline-flex items-center gap-2"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="size-3.5 shrink-0"
                              aria-hidden="true"
                            >
                              <motion.path
                                d="M5 13l4 4L19 7"
                                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.22, ease: 'easeOut' }}
                              />
                            </svg>
                            <span>Tersalin</span>
                          </motion.span>
                        ) : (
                          <motion.span
                            key="draft-copy"
                            initial={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, filter: 'blur(2px)', y: 3 }
                            }
                            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, filter: 'blur(2px)', y: -3 }
                            }
                            transition={{ duration: 0.18, ease: EASE_LUXURY }}
                            className="inline-flex items-center gap-2"
                          >
                            <Copy className="size-3.5 shrink-0" aria-hidden="true" />
                            <span>Salin Draf</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </div>
                </div>
              </form>

              {/* Inline Confirmation / Graceful Fallback Banner */}
              <AnimatePresence>
                {feedbackMessage && submitPhase === 'success' && (
                  <motion.div
                    key="success-banner"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.4, ease: EASE_LUXURY }}
                    role="status"
                    aria-live="polite"
                    className="mt-8 w-full max-w-full min-w-0 overflow-hidden rounded-2xl p-5 sm:p-6 bg-espresso text-ivory border border-champagne/25 space-y-2.5"
                  >
                    <div className="flex items-center gap-2.5 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] text-champagne">
                      <Check className="size-4 shrink-0" aria-hidden="true" />
                      <span>TERKIRIM LANGSUNG KE INBOX AFLAN</span>
                    </div>
                    <p className="font-sans text-sm md:text-base text-ivory/85 leading-relaxed max-w-prose break-words">
                      {feedbackMessage}
                    </p>
                  </motion.div>
                )}

                {feedbackMessage && submitPhase === 'error' && (
                  <motion.div
                    key="error-banner"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.4, ease: EASE_LUXURY }}
                    role="alert"
                    className="mt-8 w-full max-w-full min-w-0 overflow-hidden rounded-2xl p-5 sm:p-6 bg-espresso text-ivory border border-champagne/25 space-y-4"
                  >
                    <div className="flex items-start sm:items-center gap-2.5 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] text-champagne">
                      <AlertCircle className="size-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                      <span>
                        {isActivationNotice
                          ? 'MENUNGGU AKTIVASI INBOX · OPSI KONTAK LANGSUNG'
                          : 'GANGGUAN JARINGAN · OPSI ALTERNATIF CEPAT'}
                      </span>
                    </div>

                    <p className="font-sans text-sm md:text-base text-ivory/85 leading-relaxed max-w-prose">
                      {feedbackMessage}
                    </p>

                    <p className="font-mono text-xs text-champagne break-all opacity-80">
                      {contactData.email}
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3 w-full">
                      <button
                        type="button"
                        data-cursor="copy"
                        onClick={() =>
                          copyValue(
                            'fallback-email',
                            contactData.email,
                            'Email Tersalin',
                            contactData.email,
                          )
                        }
                        className="inline-flex items-center justify-center text-center gap-2 w-full sm:w-auto max-w-full px-4 py-3 rounded-full bg-champagne text-obsidian text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium hover:bg-ivory active:scale-[0.98] transition-all cursor-pointer"
                      >
                        {copiedId === 'fallback-email' ? (
                          <>
                            <Check className="size-3.5 shrink-0" aria-hidden="true" />
                            <span>Email Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5 shrink-0" aria-hidden="true" />
                            <span>Salin Alamat Email</span>
                          </>
                        )}
                      </button>

                      <a
                        href={contactData.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="open"
                        className="inline-flex items-center justify-center text-center gap-2 w-full sm:w-auto max-w-full px-4 py-3 rounded-full border border-champagne/40 text-ivory text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] hover:border-champagne active:scale-[0.98] transition-all"
                      >
                        <MessageCircle className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>Hubungi via WhatsApp</span>
                      </a>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </section>

      <NextChapterStrip
        to="/"
        chapterCode="01 · HOME"
        label="Kembali ke Beranda"
        subtitle="Ringkasan karya pilihan, fokus keahlian, dan profil AFLAN DOSSIER."
      />
    </div>
  );
};
