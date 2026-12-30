"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Loader2,
  Send,
} from "lucide-react";
import { motion } from "motion/react";
import CopyEmailButton from "@/components/CopyEmailButton";
import { HairlineRule, MaskedText } from "@/components/motion";
import PortfolioLogo from "@/components/PortfolioLogo";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import {
  ARROW_NUDGE_X,
  ARROW_NUDGE_Y_DOWN,
  ARROW_NUDGE_Y_UP,
  PRESS_VARIANTS,
  SPRING_TACTILE,
  TAP_SCALE,
  useCanHover,
  useReducedMotionSafe,
} from "@/lib/motion";

const CONTACT_EMAIL = "niloykumarmohonta@gmail.com";
const GITHUB_URL = "https://github.com/niloykm";
const LINKEDIN_URL = "https://linkedin.com/in/niloykumarmohonta000";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface FormValues {
  name: string;
  email: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

type FormField = keyof FormValues;

function validateContactForm(values: FormValues): {
  success: boolean;
  errors: FormErrors;
  data: FormValues;
} {
  const errors: FormErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (!name) {
    errors.name = "Please enter your full name.";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters.";
  } else if (name.length > 100) {
    errors.name = "Name must be under 100 characters.";
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email =
      "Please enter a valid email address (e.g., name@company.com).";
  }

  if (!message) {
    errors.message = "Please enter a message.";
  } else if (message.length < 10) {
    errors.message = "Message must be at least 10 characters long.";
  } else if (message.length > 2000) {
    errors.message = "Message must be under 2000 characters.";
  }

  return {
    success: Object.keys(errors).length === 0,
    errors,
    data: { name, email, message },
  };
}

export default function DirectContact() {
  const reduceMotion = useReducedMotionSafe();
  const canHover = useCanHover();
  const [values, setValues] = useState<FormValues>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FormField, boolean>>>(
    {}
  );
  const [result, setResult] = useState<
    "" | "success" | "mailto" | "error" | "validation"
  >("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const statusTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
    };
  }, []);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    const field = name as FormField;
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);

    if (touched[field]) {
      const validation = validateContactForm(nextValues);
      setErrors((prev) => ({
        ...prev,
        [field]: validation.errors[field] || undefined,
      }));
    }
  };

  const handleBlur = (
    event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const field = event.target.name as FormField;
    setTouched((prev) => ({ ...prev, [field]: true }));
    const validation = validateContactForm(values);
    setErrors((prev) => ({
      ...prev,
      [field]: validation.errors[field] || undefined,
    }));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResult("");
    setTouched({ name: true, email: true, message: true });

    const validation = validateContactForm(values);
    if (!validation.success) {
      setErrors(validation.errors);
      setResult("validation");
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const accessKey = process.env.NEXT_PUBLIC_ACCESS_KEY;

    try {
      if (accessKey) {
        const formData = new FormData();
        formData.append("name", validation.data.name);
        formData.append("email", validation.data.email);
        formData.append("message", validation.data.message);
        formData.append("access_key", accessKey);

        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData,
        });

        const data = (await response.json()) as { success?: boolean };

        if (data?.success) {
          setResult("success");
          setValues({ name: "", email: "", message: "" });
          setTouched({});
        } else {
          setResult("error");
        }
      } else {
        const subject = encodeURIComponent(
          `Engineering Inquiry from ${validation.data.name}`
        );
        const body = encodeURIComponent(
          `Name: ${validation.data.name}\nEmail: ${validation.data.email}\n\n${validation.data.message}`
        );
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
        setResult("mailto");
      }
    } catch {
      setResult("error");
    } finally {
      setIsSubmitting(false);
      if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
      statusTimeoutRef.current = setTimeout(() => {
        setResult("");
      }, 6000);
    }
  };

  const inputBaseClass =
    "input-field w-full min-h-[46px] px-4 py-3 rounded-lg bg-[var(--bg-raised)] border text-[16px] lg:text-[0.95rem] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-[border-color,box-shadow,background-color] duration-micro ease-ui";

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-[var(--bg-canvas)] text-[var(--ink-primary)] scroll-mt-14"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-5 md:px-10 lg:px-14">
        <HairlineRule />
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-5 md:px-10 lg:px-14 py-12 sm:py-16 md:py-24">
        {/* Clean Non-Overlapping Display Finale Header */}
        <div data-contact-finale="true">
          <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] tabular-nums">
            <span className="text-[var(--accent)] font-medium">04</span>
            <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">
              /
            </span>
            <span>DIRECT CONTACT</span>
          </p>

          <MaskedText
            as="h2"
            id="contact-heading"
            className="mt-4 font-display font-bold uppercase text-[clamp(1.85rem,1.1rem+3.8vw,3.25rem)] lg:text-[clamp(2rem,5.2vw,4.5rem)] leading-[1.04] md:leading-[0.98] tracking-[-0.035em] text-[var(--ink-primary)] [text-wrap:balance] max-w-[18ch]"
            lines={["LET'S BUILD", "SOMETHING REAL"]}
          />
        </div>

        {/* 5/7 Split Below Headline */}
        <div className="mt-8 sm:mt-10 md:mt-14 pt-8 sm:pt-10 md:pt-12 border-t border-[var(--border-hairline)] grid grid-cols-1 lg:grid-cols-12 gap-y-8 sm:gap-y-10 lg:gap-x-12 xl:gap-x-16 items-start">
          {/* Left 5 Cols: Availability, Copy Email & External Profile Links */}
          <div className="lg:col-span-5 min-w-0">
            <p className="font-sans text-[0.95rem] sm:text-[1rem] md:text-[1.0625rem] leading-[1.6] text-[var(--ink-secondary)] max-w-[46ch]">
              Open to full-stack engineering roles, product builds, and remote
              technical partnerships.
            </p>

            <p className="mt-3 font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.07em] sm:tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
              Dhaka, Bangladesh · GMT+6 · Replies within 24h
            </p>

            {/* 1-Click Copy Email Plate */}
            <div className="mt-6 sm:mt-7 p-3 sm:p-2.5 sm:pl-4 rounded-xl bg-[var(--bg-raised)] optical-frame flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <motion.a
                href={`mailto:${CONTACT_EMAIL}`}
                whileTap={
                  reduceMotion ? undefined : { scale: TAP_SCALE.default }
                }
                transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                className="min-h-[44px] px-1 sm:px-0 flex items-center rounded-sm font-mono text-[12px] sm:text-[13px] text-[var(--ink-primary)] hover:text-[var(--accent-hover)] transition-colors duration-micro ease-ui truncate focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
              >
                {CONTACT_EMAIL}
              </motion.a>

              <CopyEmailButton className="w-full sm:w-auto shrink-0" />
            </div>

            {/* External Profile & Resume Links */}
            <nav aria-label="Direct profile and resume links" className="mt-6">
              <ul className="space-y-2.5">
                <li>
                  <motion.a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    variants={PRESS_VARIANTS}
                    initial="rest"
                    animate="rest"
                    whileHover={canHover && !reduceMotion ? "hover" : undefined}
                    whileTap={reduceMotion ? undefined : "tap"}
                    transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                    className="group min-h-[48px] px-4 py-3 rounded-xl btn-optical flex items-center justify-between gap-3 sm:gap-4 font-mono text-[12px] uppercase tracking-[0.07em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                  >
                    <span className="min-w-0 flex items-center gap-2 truncate">
                      <span className="shrink-0">GitHub</span>
                      <span aria-hidden="true" className="text-[var(--ink-muted)]">·</span>
                      <span className="text-[var(--ink-muted)] truncate">github.com/niloykm</span>
                    </span>
                    <motion.span
                      variants={ARROW_NUDGE_X}
                      className="inline-flex shrink-0 will-change-transform"
                      aria-hidden="true"
                    >
                      <ArrowUpRight
                        className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--accent)] transition-colors duration-micro ease-ui"
                        strokeWidth={1.5}
                      />
                    </motion.span>
                  </motion.a>
                </li>
                <li>
                  <motion.a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    variants={PRESS_VARIANTS}
                    initial="rest"
                    animate="rest"
                    whileHover={canHover && !reduceMotion ? "hover" : undefined}
                    whileTap={reduceMotion ? undefined : "tap"}
                    transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                    className="group min-h-[48px] px-4 py-3 rounded-xl btn-optical flex items-center justify-between gap-3 sm:gap-4 font-mono text-[12px] uppercase tracking-[0.07em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                  >
                    <span className="min-w-0 flex items-center gap-2 truncate">
                      <span className="shrink-0">LinkedIn</span>
                      <span aria-hidden="true" className="text-[var(--ink-muted)]">·</span>
                      <span className="text-[var(--ink-muted)] truncate">
                        /in/niloykumarmohonta000
                      </span>
                    </span>
                    <motion.span
                      variants={ARROW_NUDGE_X}
                      className="inline-flex shrink-0 will-change-transform"
                      aria-hidden="true"
                    >
                      <ArrowUpRight
                        className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--accent)] transition-colors duration-micro ease-ui"
                        strokeWidth={1.5}
                      />
                    </motion.span>
                  </motion.a>
                </li>
                <li>
                  <motion.a
                    href="/niloy.pdf"
                    download="Niloy_Kumar_Mohonta_Resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    variants={PRESS_VARIANTS}
                    initial="rest"
                    animate="rest"
                    whileHover={canHover && !reduceMotion ? "hover" : undefined}
                    whileTap={reduceMotion ? undefined : "tap"}
                    transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                    className="group min-h-[48px] px-4 py-3 rounded-xl btn-optical flex items-center justify-between gap-4 font-mono text-[12px] uppercase tracking-[0.07em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                  >
                    <span>Resume PDF</span>
                    <motion.span
                      variants={ARROW_NUDGE_Y_DOWN}
                      className="inline-flex shrink-0 will-change-transform"
                      aria-hidden="true"
                    >
                      <Download
                        className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--accent)] transition-colors duration-micro ease-ui"
                        strokeWidth={1.5}
                      />
                    </motion.span>
                  </motion.a>
                </li>
              </ul>
            </nav>
          </div>

          {/* Right 7 Cols: Filled Raised-Surface Contact Form */}
          <div className="lg:col-span-7 min-w-0 rounded-xl panel-muted-surface optical-frame p-4 sm:p-7">
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--accent)]">
              PROJECT OR ROLE INQUIRY
            </p>
            <p className="mt-2 font-sans text-[0.95rem] leading-[1.6] text-[var(--ink-secondary)] max-w-[60ch]">
              Share role details, team stack, project scope, or timeline. Direct
              dispatch to inbox.
            </p>

            <form onSubmit={onSubmit} noValidate className="mt-6 sm:mt-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[12px] uppercase tracking-[0.07em] text-[var(--ink-secondary)] mb-2"
                  >
                    Name <span className="text-[var(--accent)]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name ? "contact-name-error" : undefined
                    }
                    placeholder="Your full name"
                    required
                    className={`${inputBaseClass} ${
                      errors.name
                        ? "border-[var(--error)] focus-visible:border-[var(--error)]"
                        : "border-[var(--border-input)] hover:border-[var(--ink-secondary)] focus-visible:border-[var(--accent)]"
                    }`}
                  />
                  {errors.name && (
                    <p
                      id="contact-name-error"
                      role="alert"
                      className="mt-2 font-mono text-[12px] text-[var(--error)]"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[12px] uppercase tracking-[0.07em] text-[var(--ink-secondary)] mb-2"
                  >
                    Email <span className="text-[var(--accent)]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    autoComplete="email"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "contact-email-error" : undefined
                    }
                    placeholder="name@company.com"
                    required
                    className={`${inputBaseClass} ${
                      errors.email
                        ? "border-[var(--error)] focus-visible:border-[var(--error)]"
                        : "border-[var(--border-input)] hover:border-[var(--ink-secondary)] focus-visible:border-[var(--accent)]"
                    }`}
                  />
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      role="alert"
                      className="mt-2 font-mono text-[12px] text-[var(--error)]"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-[12px] uppercase tracking-[0.07em] text-[var(--ink-secondary)] mb-2"
                >
                  Message <span className="text-[var(--accent)]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={values.message}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "contact-message-error" : undefined
                  }
                  placeholder="Share role details, team stack, project scope, or timeline..."
                  required
                  className={`${inputBaseClass} min-h-[120px] resize-y leading-[1.6] ${
                    errors.message
                      ? "border-[var(--error)] focus-visible:border-[var(--error)]"
                      : "border-[var(--border-input)] hover:border-[var(--ink-secondary)] focus-visible:border-[var(--accent)]"
                  }`}
                />
                {errors.message && (
                  <p
                    id="contact-message-error"
                    role="alert"
                    className="mt-2 font-mono text-[12px] text-[var(--error)]"
                  >
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Replies within 24 hours
                </span>

                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  aria-label={isSubmitting ? "Sending message" : "Send message"}
                  variants={PRESS_VARIANTS}
                  initial="rest"
                  animate="rest"
                  whileHover={
                    canHover && !reduceMotion && !isSubmitting
                      ? "hover"
                      : undefined
                  }
                  whileTap={reduceMotion || isSubmitting ? undefined : "tap"}
                  transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                  className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-lg btn-primary-optical inline-flex items-center justify-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap will-change-transform"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="w-4 h-4 animate-spin shrink-0"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <motion.span
                        variants={ARROW_NUDGE_X}
                        className="inline-flex shrink-0 will-change-transform"
                        aria-hidden="true"
                      >
                        <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </motion.span>
                    </>
                  )}
                </motion.button>
              </div>

              <div aria-live="polite" aria-atomic="true">
                {result && (
                  <div
                    role={
                      result === "error" || result === "validation"
                        ? "alert"
                        : "status"
                    }
                    className={`p-4 rounded-lg border flex items-center gap-3 font-mono text-[12px] leading-[1.6] ${
                      result === "error" || result === "validation"
                        ? "border-[var(--error)] bg-[var(--bg-raised)] text-[var(--error)]"
                        : "border-[var(--accent-border)] bg-[var(--bg-raised)] text-[var(--ink-primary)]"
                    }`}
                  >
                    {result === "error" || result === "validation" ? (
                      <AlertCircle
                        className="w-4 h-4 shrink-0 text-[var(--error)]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    ) : (
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 text-[var(--status-live)]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                    <p>
                      {result === "success"
                        ? "Message sent. Niloy will respond within 24 hours."
                        : result === "mailto"
                        ? `Draft opened in your email client for ${CONTACT_EMAIL}.`
                        : result === "validation"
                        ? "Please resolve the highlighted fields before submitting."
                        : `Submission failed. Please email ${CONTACT_EMAIL} directly.`}
                    </p>
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ColophonFooter() {
  const reduceMotion = useReducedMotionSafe();
  const canHover = useCanHover();
  const { scrollTo } = useSmoothScroll();

  return (
    <footer
      aria-label="Colophon"
      className="bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-t border-[var(--border-hairline)]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-5 md:px-10 lg:px-14 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] md:py-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <PortfolioLogo
            size={20}
            showWordmark
            wordmarkClassName="text-[14px]"
          />
          <span
            aria-hidden="true"
            className="hidden sm:inline text-[var(--ink-secondary-muted)]"
          >
            ·
          </span>
          <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] tabular-nums">
            © 2026 Niloy Kumar Mohonta · Dhaka, Bangladesh
          </p>
        </div>

        <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Built with Next.js, TypeScript &amp; Tailwind CSS
        </p>

        <motion.button
          type="button"
          variants={PRESS_VARIANTS}
          initial="rest"
          animate="rest"
          whileHover={canHover && !reduceMotion ? "hover" : undefined}
          whileTap={reduceMotion ? undefined : "tap"}
          transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
          onClick={() => scrollTo(0, { immediate: reduceMotion })}
          className="w-full sm:w-auto sm:self-start md:self-auto min-h-[44px] px-4 py-2 rounded-lg btn-optical inline-flex items-center justify-center gap-2 font-mono text-[12px] font-medium uppercase tracking-[0.07em] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
        >
          <span>Back to Top</span>
          <motion.span
            variants={ARROW_NUDGE_Y_UP}
            className="inline-flex shrink-0 will-change-transform"
            aria-hidden="true"
          >
            <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.5} />
          </motion.span>
        </motion.button>
      </div>
    </footer>
  );
}
