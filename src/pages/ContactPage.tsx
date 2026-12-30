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
  FileText,
  Loader2,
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
      'Halo Aflan, saya ingin berdiskusi soal pengembangan website atau antarmuka frontend untuk proyek kami. ',
  },
  {
    id: 'qa',
    label: 'Software QA',
    subject: 'Software QA & Evaluasi',
    starter:
      'Halo Aflan, kami membutuhkan bantuan pengujian Software QA dan dokumentasi kendala antarmuka. ',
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
      'Halo Aflan, kami punya informasi peluang magang atau proyek untuk peran Frontend atau QA. ',
  },
] as const;

const EXTERNAL_CHANNELS = [
  {
    label: 'WhatsApp',
    value: contactData.whatsappDisplay,
    href: contactData.whatsappHref,
  },
  {
    label: 'GitHub',
    value: contactData.githubHandle,
    href: contactData.githubHref,
  },
  {
    label: 'LinkedIn',
    value: contactData.linkedinLabel,
    href: contactData.linkedinHref,
  },
  {
    label: 'Instagram',
    value: contactData.instagramHandle,
    href: contactData.instagramHref,
  },
] as const;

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

/**
 * Minimalist Editorial Studio Contact Page (`max-w-6xl`, 2-Column Split, 1px Hairlines):
 * - Left (`lg:col-span-5`): Calm direct invitation + borderless 1px hairline channel rows
 *   (Email with 1-click copy, WhatsApp, GitHub, LinkedIn, Instagram, and CV PDF preview).
 * - Right (`lg:col-span-7`): Single Porcelain Ivory editorial form with bottom-hairline inputs,
 *   inline topic selector, proper id/name attributes, and one clear primary submit CTA.
 */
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
    subject: QUICK_TOPICS[0].subject,
    message: '',
  });
  const [activeTopicId, setActiveTopicId] = useState<string>(QUICK_TOPICS[0].id);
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
    }, 30_000);

    return () => {
      window.clearInterval(timer);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (resetSuccessTimerRef.current !== null) {
        window.clearTimeout(resetSuccessTimerRef.current);
      }
    };
  }, []);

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
      }, 2400);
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
        `Terima kasih, ${trimmedName}. Pesanmu sudah masuk ke inbox Aflan (${contactData.email}) dan akan dibalas ke ${trimmedEmail}.`,
      );
      setValues({
        name: '',
        email: '',
        subject: QUICK_TOPICS[0].subject,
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
          ? 'Endpoint pengiriman langsung sedang menunggu konfirmasi aktivasi pertama di kotak masuk tujuan. Sementara itu, silakan salin email Aflan atau hubungi lewat WhatsApp.'
          : 'Koneksi pengiriman langsung sedang terkendala. Silakan salin alamat email Aflan atau hubungi langsung lewat WhatsApp.',
      );
      if (!prefersReducedMotion) {
        void submitShake.start({
          x: ERROR_SHAKE_KEYFRAMES,
          transition: { duration: 0.24, ease: EASE_LUXURY },
        });
      }
    }
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* Light Editorial Contact Hero */}
      <section
        data-cursor-tone="light"
        className="relative bg-[#FAF6F0] text-[#241914] pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-12 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <CalmBackdrop variant="silk-caustic" tone="light" />
        <div className="relative z-10 max-w-6xl mx-auto">
          <Reveal
            variant="up"
            immediate
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.2em] whitespace-nowrap font-medium text-[#7A5C3E]">
              CONTACT
            </span>
            <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.16em] whitespace-nowrap text-[#7A5C3E] tabular-nums">
              <Clock className="size-3.5" aria-hidden="true" />
              <span>PURWOKERTO · {localTime} WIB</span>
            </span>
          </Reveal>
          <HairlineRule tone="espresso" immediate className="mt-5" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pt-8 lg:pt-10 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-[#241914]"
                lines={[
                  <>Ngobrol langsung</>,
                  <>
                    <span className="italic text-[#7A5C3E]">soal proyek &amp; kolaborasi</span>.
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" immediate delay={0.08} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-[#302119]/82 prose-editorial">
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

      {/* Spacious 2-Column Editorial Split (`max-w-6xl`, 1px Hairlines, Zero Card Soup) */}
      <section
        data-nav-surface="dark"
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-[#FAF6F0] py-12 sm:py-16 lg:py-20 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-20 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* LEFT COLUMN (5 cols): Direct Invitation + Borderless 1px Hairline Channel Rows */}
          <Reveal variant="up" className="lg:col-span-5 min-w-0 space-y-8">
            <div className="space-y-3">
              <p className="font-mono text-[10.5px] tracking-[0.2em] uppercase text-[#C29868]">
                KETERSEDIAAN · {localTime} WIB
              </p>
              <h2 className="font-serif text-2xl sm:text-[1.85rem] font-light leading-[1.22] text-[#FAF6F0]">
                {contactData.availabilityStatus}
              </h2>
              <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#B9A38A]">
                Purwokerto, Jawa Tengah · {personalData.studyProgram}
              </p>
            </div>

            {/* Clean Borderless 1px Hairline Index (Email, WhatsApp, GitHub, LinkedIn, Instagram, CV) */}
            <div className="border-t border-[#E5D0AE]/18 divide-y divide-[#E5D0AE]/14">
              {/* Row 1: Email with Inline 1-Click Copy (`Salin -> Tersalin ✓`) */}
              <div className="py-4 flex items-center justify-between gap-4 min-h-[60px]">
                <div className="min-w-0 space-y-0.5">
                  <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#B9A38A]">
                    Email
                  </span>
                  <a
                    href={`mailto:${contactData.email}`}
                    className="block font-serif text-base sm:text-lg text-[#FAF6F0] hover:text-[#E5D0AE] transition-colors break-all"
                  >
                    {contactData.email}
                  </a>
                </div>
                <button
                  type="button"
                  data-cursor="copy"
                  onClick={() =>
                    copyValue('email', contactData.email, 'Email Tersalin', contactData.email)
                  }
                  aria-label="Salin alamat email resmi Aflan"
                  className="shrink-0 inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#E5D0AE] hover:text-[#FAF6F0] transition-colors cursor-pointer"
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    {copiedId === 'email' ? (
                      <motion.span
                        key="contact-email-copied"
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                        transition={{ duration: 0.16, ease: EASE_LUXURY }}
                        className="inline-flex items-center gap-1.5 text-[#E5D0AE]"
                      >
                        <Check className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>Tersalin</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="contact-email-copy"
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                        transition={{ duration: 0.16, ease: EASE_LUXURY }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Copy className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>Salin</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>

              {/* Rows 2–5: WhatsApp, GitHub, LinkedIn, Instagram */}
              {EXTERNAL_CHANNELS.map((channel) => (
                <a
                  key={channel.label}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="group py-4 flex items-center justify-between gap-4 min-h-[60px] transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#B9A38A]">
                      {channel.label}
                    </span>
                    <span className="block font-serif text-base sm:text-lg text-[#FAF6F0] group-hover:text-[#E5D0AE] group-hover:translate-x-1 transition-[color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none truncate">
                      {channel.value}
                    </span>
                  </div>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-[#C29868] group-hover:text-[#E5D0AE] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                    aria-hidden="true"
                  />
                </a>
              ))}

              {/* Row 6: Pratinjau CV (PDF) */}
              <div className="py-4 flex items-center justify-between gap-4 min-h-[60px] border-b border-[#E5D0AE]/18">
                <button
                  type="button"
                  onClick={openCvModal}
                  data-cursor-label="CV"
                  className="group flex-1 min-w-0 text-left flex items-center justify-between gap-4 min-h-[44px] cursor-pointer"
                >
                  <div className="min-w-0 space-y-0.5">
                    <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#B9A38A]">
                      Dokumen Ringkas
                    </span>
                    <span className="inline-flex items-center gap-2 font-serif text-base sm:text-lg text-[#E5D0AE] group-hover:text-[#FAF6F0] transition-colors">
                      <FileText className="size-4 shrink-0 text-[#C29868]" aria-hidden="true" />
                      <span>Pratinjau CV (PDF)</span>
                    </span>
                  </div>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-[#C29868] group-hover:text-[#E5D0AE] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            <p className="font-sans text-xs text-[#B9A38A] leading-relaxed">
              Butuh berkas PDF langsung?{' '}
              <a
                href={cvData.pdfPath}
                download={cvData.pdfFilename}
                className="text-[#E5D0AE] border-b border-[#E5D0AE]/40 pb-0.5 hover:border-[#FAF6F0] hover:text-[#FAF6F0] transition-colors"
              >
                Unduh {cvData.pdfFilename}
              </a>
              .
            </p>
          </Reveal>

          {/* RIGHT COLUMN (7 cols): Single Calm Porcelain Ivory Editorial Form */}
          <Reveal variant="up" delay={0.08} className="lg:col-span-7 min-w-0">
            <div
              data-cursor-tone="light"
              className="w-full min-w-0 rounded-2xl bg-[#FAF6F0] border border-[#E5D0AE]/20 text-[#241914] p-6 sm:p-8 lg:p-10 shadow-[0_18px_42px_-20px_rgba(10,6,4,0.55)]"
            >
              <div className="pb-6 mb-7 border-b border-[#302119]/12 space-y-5">
                <div className="space-y-1.5">
                  <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#7A5C3E]">
                    KIRIM PESAN LANGSUNG
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-light tracking-tight text-[#241914]">
                    Tulis langsung ke inbox Aflan
                  </h2>
                </div>

                {/* Compact 1-Row Inline Topic Selector (Zero Nested Well Box) */}
                <div
                  role="group"
                  aria-label="Pilih topik cepat pesan"
                  className="flex flex-wrap items-center gap-2"
                >
                  {QUICK_TOPICS.map((topic) => {
                    const active = activeTopicId === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleSelectQuickTopic(topic)}
                        aria-pressed={active}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-full border font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#241914] border-[#241914] text-[#FAF6F0] font-medium'
                            : 'bg-transparent border-[#302119]/20 text-[#302119]/80 hover:border-[#241914] hover:text-[#241914]'
                        }`}
                      >
                        {topic.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Hidden Honeypot Anti-Spam Field (with id + name) */}
                <input
                  id="contact-honey"
                  name="_honey"
                  type="text"
                  value={honey}
                  onChange={(e) => setHoney(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <motion.div animate={nameShake} className="min-w-0 will-change-transform">
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7A5C3E] mb-1.5"
                    >
                      Nama Lengkap *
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
                      className={`w-full min-h-[44px] px-0 py-2.5 bg-transparent border-0 border-b text-[#241914] text-sm sm:text-base placeholder:text-[#302119]/38 focus:border-[#241914] focus:outline-hidden transition-colors ${
                        errors.name ? 'border-[#7A3528]' : 'border-[#302119]/24'
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1.5 font-sans text-xs font-medium text-[#7A3528] border-l-2 border-[#7A3528] pl-2.5"
                      >
                        {errors.name}
                      </p>
                    )}
                  </motion.div>

                  <motion.div animate={emailShake} className="min-w-0 will-change-transform">
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7A5C3E] mb-1.5"
                    >
                      Alamat Email *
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
                      className={`w-full min-h-[44px] px-0 py-2.5 bg-transparent border-0 border-b text-[#241914] text-sm sm:text-base placeholder:text-[#302119]/38 focus:border-[#241914] focus:outline-hidden transition-colors ${
                        errors.email ? 'border-[#7A3528]' : 'border-[#302119]/24'
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1.5 font-sans text-xs font-medium text-[#7A3528] border-l-2 border-[#7A3528] pl-2.5"
                      >
                        {errors.email}
                      </p>
                    )}
                  </motion.div>
                </div>

                <motion.div animate={subjectShake} className="min-w-0 will-change-transform">
                  <label
                    htmlFor="contact-subject"
                    className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7A5C3E] mb-1.5"
                  >
                    Subjek / Topik *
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
                    placeholder="Tulis subjek singkat atau pilih topik di atas"
                    className={`w-full min-h-[44px] px-0 py-2.5 bg-transparent border-0 border-b text-[#241914] text-sm sm:text-base placeholder:text-[#302119]/38 focus:border-[#241914] focus:outline-hidden transition-colors ${
                      errors.subject ? 'border-[#7A3528]' : 'border-[#302119]/24'
                    }`}
                  />
                  {errors.subject && (
                    <p
                      id="contact-subject-error"
                      role="alert"
                      className="mt-1.5 font-sans text-xs font-medium text-[#7A3528] border-l-2 border-[#7A3528] pl-2.5"
                    >
                      {errors.subject}
                    </p>
                  )}
                </motion.div>

                <motion.div animate={messageShake} className="will-change-transform">
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7A5C3E] mb-1.5"
                  >
                    Pesan *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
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
                    placeholder="Ceritakan singkat kebutuhan proyek, QA, magang, atau hal yang ingin dibahas..."
                    className={`w-full px-0 py-2.5 bg-transparent border-0 border-b text-[#241914] text-sm sm:text-base placeholder:text-[#302119]/38 focus:border-[#241914] focus:outline-hidden resize-y transition-colors ${
                      errors.message ? 'border-[#7A3528]' : 'border-[#302119]/24'
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="mt-1.5 font-sans text-xs font-medium text-[#7A3528] border-l-2 border-[#7A3528] pl-2.5"
                    >
                      {errors.message}
                    </p>
                  )}
                </motion.div>

                {/* Single Primary Submit CTA + Quiet Inline Note */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <motion.div
                    animate={submitShake}
                    className="w-full sm:w-auto will-change-transform"
                  >
                    <button
                      type="submit"
                      disabled={submitPhase === 'loading'}
                      aria-busy={submitPhase === 'loading'}
                      data-magnetic="true"
                      className={`btn-atelier-primary group inline-flex items-center justify-center gap-2.5 w-full sm:w-auto sm:min-w-[232px] min-h-[48px] px-7 py-3 rounded-full font-mono text-[11px] uppercase tracking-[0.15em] font-medium transition-colors duration-250 cursor-pointer disabled:opacity-75 disabled:cursor-wait ${
                        submitPhase === 'success'
                          ? 'bg-[#7A5C3E] text-[#FAF6F0]'
                          : 'bg-[#241914] text-[#FAF6F0] hover:bg-[#302119]'
                      }`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {submitPhase === 'loading' && (
                          <motion.span
                            key="loading"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            transition={{ duration: 0.2, ease: EASE_LUXURY }}
                            className="inline-flex items-center gap-2.5"
                          >
                            <Loader2
                              className="size-4 animate-spin text-[#E5D0AE]"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            <span>Mengirim...</span>
                          </motion.span>
                        )}

                        {submitPhase === 'success' && (
                          <motion.span
                            key="success"
                            initial={
                              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }
                            }
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.24, ease: EASE_LUXURY }}
                            className="inline-flex items-center gap-2 text-[#E5D0AE]"
                          >
                            <Check className="size-4 stroke-[2.5]" aria-hidden="true" />
                            <span>Pesan Terkirim</span>
                          </motion.span>
                        )}

                        {(submitPhase === 'idle' || submitPhase === 'error') && (
                          <motion.span
                            key="idle"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            transition={{ duration: 0.2, ease: EASE_LUXURY }}
                            className="inline-flex items-center gap-2.5"
                          >
                            <Send
                              className="size-3.5 text-[#E5D0AE] transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                              aria-hidden="true"
                            />
                            <span>Kirim Pesan Langsung</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </motion.div>

                  <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#7A5C3E]">
                    Masuk langsung ke inbox · Balasan via email
                  </p>
                </div>
              </form>

              {/* Inline Confirmation / Graceful Network Fallback */}
              <AnimatePresence>
                {feedbackMessage && submitPhase === 'success' && (
                  <motion.div
                    key="success-banner"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3, ease: EASE_LUXURY }}
                    role="status"
                    aria-live="polite"
                    className="mt-7 pt-5 border-t border-[#302119]/14 space-y-1.5"
                  >
                    <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A5C3E] font-medium">
                      <Check className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Terkirim ke Inbox Aflan</span>
                    </p>
                    <p className="font-sans text-sm text-[#302119]/85 leading-relaxed">
                      {feedbackMessage}
                    </p>
                  </motion.div>
                )}

                {feedbackMessage && submitPhase === 'error' && (
                  <motion.div
                    key="error-banner"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3, ease: EASE_LUXURY }}
                    role="alert"
                    className="mt-7 pt-5 border-t border-[#7A3528]/30 space-y-3"
                  >
                    <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em] text-[#7A3528] font-medium">
                      <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {isActivationNotice
                          ? 'Menunggu Aktivasi Inbox · Alternatif Cepat'
                          : 'Gangguan Koneksi · Alternatif Cepat'}
                      </span>
                    </p>
                    <p className="font-sans text-sm text-[#302119]/85 leading-relaxed">
                      {feedbackMessage}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          copyValue(
                            'fallback-email',
                            contactData.email,
                            'Email Tersalin',
                            contactData.email,
                          )
                        }
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#241914] text-[#FAF6F0] font-mono text-[10px] uppercase tracking-[0.14em] hover:bg-[#302119] transition-colors cursor-pointer"
                      >
                        {copiedId === 'fallback-email' ? (
                          <>
                            <Check className="size-3.5 shrink-0" aria-hidden="true" />
                            <span>Email Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5 shrink-0" aria-hidden="true" />
                            <span>Salin Email</span>
                          </>
                        )}
                      </button>

                      <a
                        href={contactData.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-[#302119]/28 text-[#241914] font-mono text-[10px] uppercase tracking-[0.14em] hover:border-[#241914] transition-colors"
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
