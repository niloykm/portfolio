"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUp,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  Send,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import {
  ClipRevealImage,
  HairlineRule,
  MaskedText,
} from "@/components/motion";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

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
    errors.email = "Please enter a valid email address (e.g., name@company.com).";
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
  const [values, setValues] = useState<FormValues>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FormField, boolean>>>({});
  const [result, setResult] = useState<"" | "success" | "mailto" | "error" | "validation">("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const statusTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    let didCopy = false;

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy && typeof document !== "undefined") {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = CONTACT_EMAIL;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        didCopy = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      setCopied(true);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2400);
    }
  };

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

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-[var(--bg-paper)] text-[var(--ink-primary)] scroll-mt-14"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <HairlineRule />
      </div>

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 py-14 md:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-12 xl:gap-x-16 items-start">
          {/* Cols 1–5: Direct Channels, Copy Email & 16:10 Editorial Plate */}
          <div className="lg:col-span-5">
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] tabular-nums">
              <span className="text-[var(--accent)] font-medium">04</span> / DIRECT CONTACT
            </p>

            <MaskedText
              as="h2"
              id="contact-heading"
              className="editorial-h2 font-display font-bold text-[var(--ink-primary)] mt-4"
              lines={["Get in Touch"]}
            />

            <p className="mt-3 font-serif italic text-[clamp(1.0625rem,1.35vw,1.25rem)] leading-[1.4] tracking-[-0.01em] text-[var(--ink-secondary)] max-w-[44ch]">
              Open to full-stack engineering roles, product builds, and remote
              technical partnerships.
            </p>

            <p className="mt-4 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] tabular-nums">
              Dhaka, Bangladesh · GMT+6 · Replies within 24h
            </p>

            {/* Direct Copy Email Bar */}
            <div className="mt-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="min-h-[44px] flex items-center px-4 py-3 font-mono text-[12px] tracking-[0.04em] text-[var(--ink-primary)] hover:text-[var(--accent)] transition-colors duration-200 truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                {CONTACT_EMAIL}
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={
                  copied
                    ? `Email copied: ${CONTACT_EMAIL}`
                    : `Copy email address ${CONTACT_EMAIL}`
                }
                className="min-h-[44px] px-4 py-2.5 border-t sm:border-t-0 sm:border-l border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-hover)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 inline-flex items-center justify-center gap-2 font-mono text-[12px] font-medium uppercase tracking-[0.08em] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                {copied ? (
                  <>
                    <Check
                      className="w-3.5 h-3.5 text-[var(--accent)] shrink-0"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                    <span>Email Copied</span>
                  </>
                ) : (
                  <>
                    <Copy
                      className="w-3.5 h-3.5 shrink-0"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </div>

            <span className="sr-only" role="status" aria-live="polite">
              {copied
                ? `Email address ${CONTACT_EMAIL} copied to clipboard.`
                : ""}
            </span>

            {/* Ruled Hairline External Links */}
            <nav aria-label="Direct profile and resume links" className="mt-6">
              <ul className="border-t border-b border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
                <li>
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group min-h-[48px] py-3 flex items-center justify-between gap-4 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:text-[var(--accent)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span>GitHub · github.com/niloykm</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-[var(--ink-muted)] group-hover:text-[var(--accent)] shrink-0 transition-colors duration-200"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                  </a>
                </li>
                <li>
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group min-h-[48px] py-3 flex items-center justify-between gap-4 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:text-[var(--accent)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span>LinkedIn · /in/niloykumarmohonta000</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-[var(--ink-muted)] group-hover:text-[var(--accent)] shrink-0 transition-colors duration-200"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                  </a>
                </li>
                <li>
                  <a
                    href="/niloy.pdf"
                    download="Niloy_Kumar_Mohonta_Resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group min-h-[48px] py-3 flex items-center justify-between gap-4 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:text-[var(--accent)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span>Resume PDF</span>
                    <Download
                      className="w-3.5 h-3.5 text-[var(--ink-muted)] group-hover:text-[var(--accent)] shrink-0 transition-colors duration-200"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              </ul>
            </nav>

            {/* 16:10 Architectural Colophon Plate */}
            <ClipRevealImage
              src="/assets/editorial/colophon-study.webp"
              alt="Architectural stationery and warm archival desk study"
              aspectClassName="aspect-[16/10]"
              sizes="(min-width: 1024px) 38vw, 92vw"
              className="mt-8 border border-[var(--border-hairline)]"
              imageClassName="object-cover object-center dark:brightness-90 dark:contrast-105"
            />
          </div>

          {/* Cols 6–12: Architectural Bottom-Border-Only Contact Form */}
          <div className="lg:col-span-7 lg:pl-4">
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] border-t-2 border-t-[var(--border-strong)] p-6 md:p-8 lg:p-10">
              <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                PROJECT OR ROLE INQUIRY
              </p>
              <p className="mt-3 text-[clamp(0.9375rem,1vw,1rem)] leading-[1.6] text-[var(--ink-secondary)] max-w-[60ch]">
                Available for full-time software engineering roles, full-stack
                product builds, and remote technical contracts.
              </p>

              <form onSubmit={onSubmit} noValidate className="mt-10 space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] mb-2"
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
                      className={`w-full min-h-[44px] py-2.5 bg-transparent rounded-none border-0 border-b text-[clamp(0.9375rem,1vw,1rem)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-200 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        errors.name
                          ? "border-[var(--accent)]"
                          : "border-[var(--border-hairline)] focus:border-[var(--accent)]"
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-2 font-mono text-[12px] text-[var(--accent)]"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] mb-2"
                    >
                      Email <span className="text-[var(--accent)]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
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
                      className={`w-full min-h-[44px] py-2.5 bg-transparent rounded-none border-0 border-b text-[clamp(0.9375rem,1vw,1rem)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-200 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        errors.email
                          ? "border-[var(--accent)]"
                          : "border-[var(--border-hairline)] focus:border-[var(--accent)]"
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-2 font-mono text-[12px] text-[var(--accent)]"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] mb-2"
                  >
                    Role or Project Details{" "}
                    <span className="text-[var(--accent)]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={values.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? "contact-message-error" : undefined
                    }
                    placeholder="Share role details, team stack, project scope, or timeline..."
                    required
                    className={`w-full py-2.5 bg-transparent rounded-none border-0 border-b resize-none text-[clamp(0.9375rem,1vw,1rem)] leading-[1.6] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-200 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      errors.message
                        ? "border-[var(--accent)]"
                        : "border-[var(--border-hairline)] focus:border-[var(--accent)]"
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="mt-2 font-mono text-[12px] text-[var(--accent)]"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    Direct dispatch to inbox
                  </span>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-label={isSubmitting ? "Sending message" : "Send message"}
                    className="min-h-[48px] px-7 py-3 rounded-none inline-flex items-center justify-center gap-2.5 bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:bg-[var(--accent)] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed transition-[background-color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="w-3.5 h-3.5 animate-spin shrink-0"
                          strokeWidth={1.25}
                          aria-hidden="true"
                        />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <Send
                          className="w-3.5 h-3.5 shrink-0"
                          strokeWidth={1.25}
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </button>
                </div>

                <div aria-live="polite" aria-atomic="true">
                  {result && (
                    <div
                      role={
                        result === "error" || result === "validation"
                          ? "alert"
                          : "status"
                      }
                      className={`p-4 border flex items-center gap-3 font-mono text-[12px] leading-[1.6] ${
                        result === "error" || result === "validation"
                          ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                          : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                      }`}
                    >
                      {result === "error" || result === "validation" ? (
                        <AlertCircle
                          className="w-4 h-4 shrink-0 text-[var(--accent)]"
                          strokeWidth={1.25}
                          aria-hidden="true"
                        />
                      ) : (
                        <CheckCircle2
                          className="w-4 h-4 shrink-0 text-[var(--ink-primary)]"
                          strokeWidth={1.25}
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
      </div>
    </section>
  );
}

export function ColophonFooter() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  return (
    <footer
      aria-label="Colophon"
      className="bg-[var(--bg-paper)] text-[var(--ink-primary)] border-t border-[var(--border-hairline)]"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 py-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] tabular-nums">
          © 2026 Niloy Kumar Mohonta · Dhaka, Bangladesh
        </p>

        <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Built with Next.js, TypeScript &amp; Tailwind CSS
        </p>

        <button
          type="button"
          onClick={() =>
            scrollTo(0, { immediate: Boolean(shouldReduceMotion) })
          }
          className="self-start md:self-auto min-h-[44px] px-4 py-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-hover)] active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-200 inline-flex items-center gap-2 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
        >
          <span>Back to Top</span>
          <ArrowUp
            className="w-3.5 h-3.5 shrink-0"
            strokeWidth={1.25}
            aria-hidden="true"
          />
        </button>
      </div>
    </footer>
  );
}
