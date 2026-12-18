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
  Link2,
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
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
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
    subject: 'Kolaborasi SatuRuang Creative',
    starter:
      'Halo Aflan, saya tertarik membahas kolaborasi desain & web bersama SatuRuang Creative. ',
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

const ERROR_SHAKE_KEYFRAMES = [0, -7, 7, -5, 5, -2, 2, 0];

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
      nextErrors.name = 'Mohon isi nama lengkap minimal 2 karakter.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      nextErrors.email = 'Mohon masukkan format alamat email yang valid.';
    }
    if (form.subject.trim().length < 3) {
      nextErrors.subject = 'Mohon pilih atau tulis subjek minimal 3 karakter.';
    }
    if (form.message.trim().length < 15) {
      nextErrors.message = 'Mohon tuliskan pesan minimal 15 karakter agar konteks jelas.';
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
          transition: { duration: 0.42, ease: EASE_LUXURY },
        };
        if (validationErrors.name) void nameShake.start(shakeAnimation);
        if (validationErrors.email) void emailShake.start(shakeAnimation);
        if (validationErrors.subject) void subjectShake.start(shakeAnimation);
        if (validationErrors.message) void messageShake.start(shakeAnimation);
        void submitShake.start(shakeAnimation);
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
        `Terima kasih, ${trimmedName}. Pesan Anda telah terkirim langsung ke inbox Aflan (${contactData.email}) dan akan dibalas ke ${trimmedEmail}.`,
      );
      setValues({
        name: '',
        email: '',
        subject: SUBJECT_PRESETS[0],
        message: '',
      });
      showToast('Pesan Terkirim Langsung', 'Pesan Anda telah masuk ke inbox Aflan.');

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
          transition: { duration: 0.42, ease: EASE_LUXURY },
        });
      }
    }
  };

  return (
    <div className="w-full overflow-x-clip">
      <section className="bg-ivory text-espresso pt-28 sm:pt-32 md:pt-36 pb-14 sm:pb-16 md:pb-20 px-5 sm:px-7 md:px-10 lg:px-12 border-b border-espresso/15">
        <div className="max-w-[1440px] mx-auto">
          <Reveal
            variant="up"
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap font-medium text-cognac">
              GET IN TOUCH
            </span>
            <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap font-medium text-cognac tabular-nums">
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

            <Reveal variant="up" delay={0.12} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-espresso/80 leading-[1.72] max-w-prose">
                {contactData.availabilityNote} Pilih formulir pesan langsung atau hubungi lewat kanal cepat di bawah.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section
        data-nav-surface="dark"
        className="bg-obsidian text-ivory py-14 sm:py-16 md:py-20 lg:py-24 px-5 sm:px-7 md:px-10 lg:px-12"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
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
                    className="size-2 rounded-full bg-champagne shadow-[0_0_10px_rgba(216,195,165,0.8)]"
                  />
                  STATUS KETERSEDIAAN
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
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-champagne text-obsidian font-mono text-[10px] tracking-[0.16em] uppercase font-medium hover:bg-ivory active:scale-[0.97] transition-all cursor-pointer"
                >
                  <FileText className="size-3.5" aria-hidden="true" />
                  <span>Lihat &amp; Unduh CV</span>
                </button>
                <a
                  href={cvData.pdfPath}
                  download={cvData.pdfFilename}
                  data-cursor-label="PDF"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-champagne/30 bg-obsidian/60 text-champagne font-mono text-[10px] tracking-[0.15em] uppercase hover:border-champagne hover:text-ivory active:scale-[0.97] transition-all"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  <span>Unduh PDF</span>
                </a>
              </div>
            </SpotlightCard>

            {/* Kontainer Kontak Cepat terpisah secara visual dari Form */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.25em] whitespace-nowrap font-medium text-champagne">
                  DIRECT CHANNELS
                </p>
                <span className="text-[10px] font-mono uppercase tracking-[0.15em] whitespace-nowrap text-taupe">
                  COPY &amp; DIRECT LINKS
                </span>
              </div>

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
                    onClick={() =>
                      copyValue(
                        'email',
                        contactData.email,
                        'Email Tersalin',
                        contactData.email,
                      )
                    }
                    aria-label="Salin alamat email resmi Aflan"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-champagne text-obsidian text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap font-medium hover:bg-ivory active:scale-[0.97] transition-all cursor-pointer"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {copiedId === 'email' ? (
                        <motion.span
                          key="email-copied"
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                          transition={{ duration: 0.18, ease: EASE_LUXURY }}
                          className="inline-flex items-center gap-2"
                        >
                          <Check className="size-3.5 stroke-[2.3]" aria-hidden="true" />
                          Tersalin
                        </motion.span>
                      ) : (
                        <motion.span
                          key="email-copy"
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                          transition={{ duration: 0.18, ease: EASE_LUXURY }}
                          className="inline-flex items-center gap-2"
                        >
                          <Copy className="size-3.5" aria-hidden="true" />
                          Salin Email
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
                      <span className="block font-serif text-lg text-ivory group-hover:text-champagne transition-colors truncate">
                        {contactData.whatsappNumber}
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

              {/* Portfolio Link Quick Copy */}
              <div className="w-full max-w-full min-w-0 overflow-hidden rounded-2xl bg-[#33241C] border border-[#453227] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="relative z-10 min-w-0">
                  <span className="block text-[10px] font-mono uppercase tracking-[0.15em] text-champagne">
                    TAUTAN RESMI DOSSIER
                  </span>
                  <span className="block font-sans text-xs text-ivory/80 truncate mt-0.5">
                    {personalData.siteDomain}
                  </span>
                </div>
                <button
                  type="button"
                  data-cursor="copy"
                  onClick={() =>
                    copyValue(
                      'site-link',
                      personalData.siteUrl,
                      'Tautan Portofolio Tersalin',
                      personalData.siteUrl,
                    )
                  }
                  aria-label="Salin tautan portofolio"
                  className="relative z-10 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-champagne/30 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-champagne hover:border-champagne hover:text-ivory active:scale-[0.97] transition-all cursor-pointer"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {copiedId === 'site-link' ? (
                      <motion.span
                        key="site-copied"
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                        transition={{ duration: 0.18, ease: EASE_LUXURY }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Check className="size-3.5 stroke-[2.3]" aria-hidden="true" />
                        Tersalin
                      </motion.span>
                    ) : (
                      <motion.span
                        key="site-copy"
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                        transition={{ duration: 0.18, ease: EASE_LUXURY }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Link2 className="size-3.5" aria-hidden="true" />
                        Salin Link
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </div>
          </Reveal>

          {/* KOLOM KANAN: FORM PESAN LANGSUNG KE INBOX */}
          <Reveal variant="up" delay={0.1} className="lg:col-span-7 min-w-0">
            <div className="w-full max-w-full min-w-0 overflow-hidden rounded-2xl bg-ivory text-espresso border border-bronze/20 p-6 sm:p-8 md:p-10 lg:p-12 shadow-2xl">
              <div className="pb-6 mb-6 border-b border-espresso/15 space-y-4">
                <div className="space-y-2">
                  <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.22em] whitespace-nowrap font-medium text-cognac">
                    KIRIM PESAN
                  </p>
                  <h2 className="font-serif text-3xl md:text-4xl font-light tracking-tight text-espresso/95">
                    Langsung ke Inbox Aflan
                  </h2>
                  <p className="font-sans text-sm md:text-base text-espresso/80 leading-[1.72] max-w-prose">
                    Pilih topik cepat di bawah untuk mengisi pembuka pesan otomatis, lalu kirim langsung ke email saya.
                  </p>
                </div>

                {/* 4 Tactile Quick-Topic Chips with Tab Bar Slide Indicator */}
                <div
                  role="group"
                  aria-label="Pilih topik cepat pesan"
                  className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl bg-[#EAE0D0]/75 border border-[#8A6D4B]/22 p-1.5"
                >
                  {QUICK_TOPICS.map((topic) => {
                    const active = activeTopicId === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleSelectQuickTopic(topic)}
                        aria-pressed={active}
                        className={`relative isolate min-h-[38px] px-3.5 py-1.5 rounded-xl font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                          active
                            ? 'text-[#F6F1E9] font-medium'
                            : 'text-[#33241C]/80 hover:text-[#211814]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="contact-quick-topic"
                            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                            className="absolute inset-0 z-0 rounded-xl bg-[#211814]"
                          />
                        )}
                        <span className="relative z-10 whitespace-nowrap">{topic.label}</span>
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
                      placeholder="Nama lengkap Anda"
                      className={`w-full px-4 py-3 rounded-xl bg-offwhite border text-espresso text-sm md:text-base placeholder:text-espresso/45 focus:border-bronze focus:ring-2 focus:ring-champagne/60 focus:outline-hidden transition-all ${
                        errors.name ? 'border-mocha' : 'border-espresso/20'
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
                      className={`w-full px-4 py-3 rounded-xl bg-offwhite border text-espresso text-sm md:text-base placeholder:text-espresso/45 focus:border-bronze focus:ring-2 focus:ring-champagne/60 focus:outline-hidden transition-all ${
                        errors.email ? 'border-mocha' : 'border-espresso/20'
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
                    className={`w-full px-4 py-3 rounded-xl bg-offwhite border text-espresso text-sm md:text-base placeholder:text-espresso/45 focus:border-bronze focus:ring-2 focus:ring-champagne/60 focus:outline-hidden transition-all ${
                      errors.subject ? 'border-mocha' : 'border-espresso/20'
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
                    placeholder="Ceritakan kebutuhan proyek, ruang lingkup kolaborasi, atau pertanyaan Anda..."
                    className={`w-full px-4 py-3 rounded-xl bg-offwhite border text-espresso text-sm md:text-base placeholder:text-espresso/45 focus:border-bronze focus:ring-2 focus:ring-champagne/60 focus:outline-hidden resize-y transition-all ${
                      errors.message ? 'border-mocha' : 'border-espresso/20'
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
                      className={`group inline-flex items-center justify-center text-center gap-2.5 w-full sm:w-auto max-w-full sm:min-w-[240px] min-h-[48px] px-5 sm:px-7 py-3.5 rounded-full text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium active:scale-[0.97] transition-all duration-300 cursor-pointer disabled:opacity-75 disabled:cursor-wait ${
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
                    LANGSUNG KE INBOX · TANPA REDIRECT
                  </span>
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
    </div>
  );
};
