"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { company } from "@/lib/company";
import { useLanguage } from "@/components/LanguageProvider";
import { display } from "@/lib/fonts";

const MESSAGE_MAX_LENGTH = 2000;

/* Small motion: errors ease in, the success check pops and draws itself. */
const FORM_CSS = `
@keyframes if-err{from{opacity:0;transform:translate3d(0,-4px,0)}to{opacity:1;transform:none}}
@keyframes if-pop{0%{opacity:0;transform:scale(.5)}60%{opacity:1;transform:scale(1.1)}100%{opacity:1;transform:none}}
@keyframes if-draw{to{stroke-dashoffset:0}}
.if-err{animation:if-err .25s ease-out both}
.if-pop{animation:if-pop .6s cubic-bezier(.34,1.56,.64,1) both}
.if-draw{stroke-dasharray:1;stroke-dashoffset:1;animation:if-draw .6s ease-out .25s forwards}
@media (prefers-reduced-motion:reduce){.if-err,.if-pop{animation:none}.if-draw{animation:none;stroke-dashoffset:0}}
`;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mobile keeps 16px text and 44px height (stops iOS Safari focus zoom, meets touch target).
// From sm up the controls tighten to 40px / 14px for a denser, more professional form.
const field =
  "w-full min-h-11 rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-base text-ink shadow-[0_1px_2px_rgba(0,0,0,0.03)] outline-none transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-ink/40 hover:border-ink/30 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/12 aria-invalid:border-rose-400 aria-invalid:hover:border-rose-500 aria-invalid:focus:border-rose-500 aria-invalid:focus:ring-rose-400/15 disabled:cursor-not-allowed disabled:bg-mist/70 disabled:opacity-60 motion-reduce:transition-none sm:min-h-10 sm:text-sm";
const label =
  "mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-ink/80";

const COPY = {
  en: {
    formTitle: "Start a conversation",
    name: "Full name",
    nameHint: "Jane Sato",
    company: "Organisation",
    companyHint: "Company or institution",
    email: "Work email",
    emailHint: "name@company.com",
    interest: "Enquiry type",
    message: "Message",
    messageHint: "Share your goals, timeline or any context that helps us.",
    required: "Required fields",
    note: `Handled by ${company.hq.label} (${company.hq.city})`,
    submit: "Send enquiry",
    submitting: "Sending…",
    sentTitle: "Thank you for your enquiry",
    sentBody: `We have received your message and the ${company.name} ${company.hq.label} (${company.hq.city}) team will respond shortly. For urgent matters, email us directly:`,
    sendAnother: "Send another enquiry",
    genericErrorPrefix:
      "We could not submit your enquiry right now. Please try again or email us directly at",
    genericErrorSuffix: ".",
    rateLimitError: (minutes?: number) =>
      minutes
        ? `Too many enquiries have been sent from this network. Please wait about ${minutes} ${minutes === 1 ? "minute" : "minutes"} before trying again.`
        : "Too many enquiries have been sent from this network. Please wait a few minutes before trying again.",
    validation: {
      name: {
        required: "Please enter your full name.",
      },
      company: {
        required: "Please enter your organisation.",
      },
      email: {
        required: "Please enter your work email.",
        invalidEmail: "Please enter a valid email address.",
      },
      message: {
        required: "Please enter a message.",
        tooLong: `Please keep your message within ${MESSAGE_MAX_LENGTH.toLocaleString()} characters.`,
      },
    },
    charCountLabel: (count: number) =>
      `${count.toLocaleString()} of ${MESSAGE_MAX_LENGTH.toLocaleString()} characters`,
    options: [
      "Investment",
      "Government / public agency",
      "Technology partnership",
      "Energy supply / offtake",
      "Fleet / logistics",
      "Other",
    ],
  },
  ja: {
    formTitle: "お問い合わせ",
    name: "お名前",
    nameHint: "山田 太郎",
    company: "貴社名・団体名",
    companyHint: "会社名または団体名",
    email: "メールアドレス",
    emailHint: "name@company.com",
    interest: "お問い合わせ種別",
    message: "お問い合わせ内容",
    messageHint: "ご相談内容、目標、ご希望の時期などをご記入ください。",
    required: "必須項目",
    note: `${company.hq.labelJa}（${company.hq.cityJa}）にて対応いたします`,
    submit: "お問い合わせを送信",
    submitting: "送信中…",
    sentTitle: "お問い合わせを受け付けました",
    sentBody: `ご連絡ありがとうございます。${company.name} ${company.hq.labelJa}（${company.hq.cityJa}）の担当者より折り返しご連絡いたします。お急ぎの場合は下記アドレスまで直接ご連絡ください。`,
    sendAnother: "別のお問い合わせを送る",
    genericErrorPrefix:
      "送信に失敗しました。時間をおいて再度お試しいただくか、",
    genericErrorSuffix: " まで直接ご連絡ください。",
    rateLimitError: (minutes?: number) =>
      minutes
        ? `短時間に多数のお問い合わせが送信されました。約${minutes}分ほど時間をおいてから再度お試しください。`
        : "短時間に多数のお問い合わせが送信されました。しばらく時間をおいてから再度お試しください。",
    validation: {
      name: {
        required: "お名前をご入力ください。",
      },
      company: {
        required: "貴社名・団体名をご入力ください。",
      },
      email: {
        required: "メールアドレスをご入力ください。",
        invalidEmail: "有効なメールアドレスをご入力ください。",
      },
      message: {
        required: "お問い合わせ内容をご入力ください。",
        tooLong: `お問い合わせ内容は${MESSAGE_MAX_LENGTH.toLocaleString()}文字以内でご入力ください。`,
      },
    },
    charCountLabel: (count: number) =>
      `${MESSAGE_MAX_LENGTH.toLocaleString()}文字中${count.toLocaleString()}文字`,
    options: [
      "投資・出資について",
      "政府・自治体・公的機関",
      "技術提携・パートナーシップ",
      "水素供給・オフテイク",
      "車両フリート・物流",
      "その他",
    ],
  },
} as const;

type FieldName = "name" | "company" | "email" | "message";
type FieldErrorCode = "required" | "invalidEmail" | "tooLong";
type FieldErrors = Partial<Record<FieldName, FieldErrorCode>>;

type ErrorState =
  | { type: "generic" }
  | { type: "rateLimit"; minutes?: number }
  | { type: "custom"; message: string }
  | null;

function validateField(
  name: FieldName,
  rawValue: string,
): FieldErrorCode | undefined {
  const value = rawValue.trim();
  if (!value) return "required";
  if (name === "email" && !EMAIL_RE.test(value)) return "invalidEmail";
  if (name === "message" && rawValue.length > MESSAGE_MAX_LENGTH) {
    return "tooLong";
  }
  return undefined;
}

function getFieldErrorText(
  lang: keyof typeof COPY,
  name: FieldName,
  code?: FieldErrorCode,
): string | undefined {
  if (!code) return undefined;
  const messages = COPY[lang].validation[name] as Record<string, string>;
  return messages[code];
}

function Field({
  htmlFor,
  text,
  required,
  error,
  errorId,
  footerRight,
  className = "",
  children,
}: {
  htmlFor?: string;
  text: string;
  required?: boolean;
  error?: string;
  errorId?: string;
  footerRight?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={label}>
        {text}
        {required && (
          <span aria-hidden className="ml-0.5 text-emerald-700">
            *
          </span>
        )}
      </label>
      {children}
      {(error || footerRight) && (
        <div className="mt-1.5 flex items-start justify-between gap-3">
          {error ? (
            <p
              id={errorId}
              role="alert"
              className="if-err text-xs leading-4 text-rose-700"
            >
              {error}
            </p>
          ) : (
            <span />
          )}
          {footerRight}
        </div>
      )}
    </div>
  );
}

export default function InvestorForm({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const { lang } = useLanguage();
  const t = COPY[lang];
  const baseId = useId();

  const [status, setStatus] = useState<"idle" | "submitting" | "sent">("idle");
  const [error, setError] = useState<ErrorState>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [messageLength, setMessageLength] = useState(0);
  const errorRef = useRef<HTMLDivElement>(null);

  // Move focus to the form-level error so keyboard and screen-reader users notice it.
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  function updateFieldError(name: FieldName, value: string) {
    const nextCode = validateField(name, value);
    setFieldErrors((prev) => {
      if (prev[name] === nextCode) return prev;
      const next = { ...prev };
      if (nextCode) next[name] = nextCode;
      else delete next[name];
      return next;
    });
  }

  function handleFieldBlur(name: FieldName, value: string) {
    updateFieldError(name, value);
  }

  function handleFieldChange(name: FieldName, value: string) {
    if (name === "message") {
      setMessageLength(value.length);
      if (fieldErrors.message || value.length > MESSAGE_MAX_LENGTH) {
        updateFieldError("message", value);
      }
      return;
    }

    if (fieldErrors[name]) {
      updateFieldError(name, value);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const form = e.currentTarget;
    const data = new FormData(form);
    const getRaw = (k: string) => String(data.get(k) ?? "");
    const get = (k: string) => getRaw(k).trim();

    const orderedFields: FieldName[] = ["name", "company", "email", "message"];
    const nextErrors: FieldErrors = {};

    for (const fieldName of orderedFields) {
      const code = validateField(fieldName, getRaw(fieldName));
      if (code) nextErrors[fieldName] = code;
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      const firstInvalid = orderedFields.find((k) => Boolean(nextErrors[k]));
      if (firstInvalid) {
        const el = form.elements.namedItem(firstInvalid);
        if (el instanceof HTMLElement) el.focus();
      }
      return;
    }

    setFieldErrors({});
    setStatus("submitting");

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: get("name"),
          company: get("company"),
          email: get("email"),
          interest: get("interest"),
          message: get("message"),
          website: get("website"),
          lang,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!res.ok) {
        if (res.status === 429) {
          const retrySec = Number(res.headers.get("Retry-After"));
          const minutes =
            Number.isFinite(retrySec) && retrySec > 0
              ? Math.max(1, Math.ceil(retrySec / 60))
              : undefined;
          setError({ type: "rateLimit", minutes });
        } else if (lang === "en" && payload.error) {
          setError({ type: "custom", message: payload.error });
        } else {
          setError({ type: "generic" });
        }
        setStatus("idle");
        return;
      }

      form.reset();
      setMessageLength(0);
      setFieldErrors({});
      setStatus("sent");
    } catch {
      setError({ type: "generic" });
      setStatus("idle");
    }
  }

  const standaloneShell =
    "relative overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.08)]";

  if (status === "sent") {
    return (
      <div
        role="status"
        className={
          embedded
            ? "py-8 text-center sm:py-10"
            : `${standaloneShell} px-6 py-10 text-center sm:px-8 sm:py-12`
        }
      >
        {!embedded && (
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500"
          />
        )}
        <style>{FORM_CSS}</style>
        <div className="if-pop mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-700 ring-8 ring-emerald-50/60">
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <path
              pathLength={1}
              className="if-draw"
              d="M5 13l4 4L19 7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h3
          className={`${display.className} text-xl font-semibold tracking-tight text-ink sm:text-2xl`}
        >
          {t.sentTitle}
        </h3>
        <p className="mx-auto mt-3 max-w-md text-pretty text-sm leading-6 text-ink/70">
          {t.sentBody}
        </p>
        <div className="mt-4">
          <a
            href={`mailto:${company.email}`}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-700/20 bg-emerald-50/70 px-4 py-1.5 text-sm font-medium text-emerald-800 transition-colors hover:border-emerald-700/35 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 motion-reduce:transition-none"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            <span className="break-all">{company.email}</span>
          </a>
        </div>
        <div className="mt-7">
          <button
            type="button"
            onClick={() => {
              setStatus("idle");
              setError(null);
            }}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-ink/15 px-4 text-sm font-medium text-ink/80 transition-colors hover:border-ink/30 hover:bg-mist hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 motion-reduce:transition-none"
          >
            {t.sendAnother}
          </button>
        </div>
      </div>
    );
  }

  const isSubmitting = status === "submitting";
  const nameError = getFieldErrorText(lang, "name", fieldErrors.name);
  const companyError = getFieldErrorText(lang, "company", fieldErrors.company);
  const emailError = getFieldErrorText(lang, "email", fieldErrors.email);
  const messageError = getFieldErrorText(lang, "message", fieldErrors.message);

  const isOverLimit = messageLength > MESSAGE_MAX_LENGTH;
  const isNearLimit =
    !isOverLimit && messageLength >= Math.floor(MESSAGE_MAX_LENGTH * 0.9);
  const counterTone = isOverLimit
    ? "font-medium text-rose-700"
    : isNearLimit
      ? "text-amber-700"
      : "text-ink/45";

  const formContent = (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isSubmitting}
      className="grid gap-x-4 gap-y-5 sm:grid-cols-2"
    >
      <style>{FORM_CSS}</style>
      {/* Hidden honeypot field for spam bots */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <Field
        htmlFor={`${baseId}-name`}
        text={t.name}
        required
        error={nameError}
        errorId={`${baseId}-name-error`}
      >
        <input
          id={`${baseId}-name`}
          required
          name="name"
          autoComplete="name"
          placeholder={t.nameHint}
          disabled={isSubmitting}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? `${baseId}-name-error` : undefined}
          onBlur={(e) => handleFieldBlur("name", e.target.value)}
          onChange={(e) => handleFieldChange("name", e.target.value)}
          className={field}
        />
      </Field>

      <Field
        htmlFor={`${baseId}-company`}
        text={t.company}
        required
        error={companyError}
        errorId={`${baseId}-company-error`}
      >
        <input
          id={`${baseId}-company`}
          required
          name="company"
          autoComplete="organization"
          placeholder={t.companyHint}
          disabled={isSubmitting}
          aria-invalid={Boolean(companyError)}
          aria-describedby={
            companyError ? `${baseId}-company-error` : undefined
          }
          onBlur={(e) => handleFieldBlur("company", e.target.value)}
          onChange={(e) => handleFieldChange("company", e.target.value)}
          className={field}
        />
      </Field>

      <Field
        htmlFor={`${baseId}-email`}
        text={t.email}
        required
        error={emailError}
        errorId={`${baseId}-email-error`}
        className="sm:col-span-2"
      >
        <input
          id={`${baseId}-email`}
          required
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder={t.emailHint}
          disabled={isSubmitting}
          aria-invalid={Boolean(emailError)}
          aria-describedby={emailError ? `${baseId}-email-error` : undefined}
          onBlur={(e) => handleFieldBlur("email", e.target.value)}
          onChange={(e) => handleFieldChange("email", e.target.value)}
          className={field}
        />
      </Field>

      <fieldset key={lang} disabled={isSubmitting} className="sm:col-span-2">
        <legend className={label}>{t.interest}</legend>
        <div className="flex flex-wrap gap-2">
          {t.options.map((opt, idx) => (
            <label key={opt} className="cursor-pointer">
              <input
                type="radio"
                name="interest"
                value={opt}
                defaultChecked={idx === 0}
                className="peer sr-only"
              />
              <span className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-ink/15 bg-white px-3 py-1.5 text-[13px] font-medium text-ink/75 transition-all hover:border-ink/30 hover:text-ink peer-checked:border-emerald-600 peer-checked:bg-emerald-50 peer-checked:text-emerald-900 peer-checked:[&>i]:scale-125 peer-checked:[&>i]:bg-emerald-600 peer-checked:shadow-[0_0_0_1px_rgba(5,150,105,0.25)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-emerald-700 peer-disabled:cursor-not-allowed peer-disabled:opacity-60 motion-reduce:transition-none">
                <i
                  aria-hidden
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-ink/20 transition-[background-color,transform] duration-150 motion-reduce:transition-none"
                />
                {opt}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field
        htmlFor={`${baseId}-message`}
        text={t.message}
        required
        error={messageError}
        errorId={`${baseId}-message-error`}
        className="sm:col-span-2"
        footerRight={
          <span
            id={`${baseId}-message-count`}
            aria-label={t.charCountLabel(messageLength)}
            className={`shrink-0 text-xs leading-4 tabular-nums transition-colors ${counterTone}`}
          >
            {messageLength.toLocaleString()} /{" "}
            {MESSAGE_MAX_LENGTH.toLocaleString()}
          </span>
        }
      >
        <textarea
          id={`${baseId}-message`}
          required
          name="message"
          rows={4}
          placeholder={t.messageHint}
          disabled={isSubmitting}
          aria-invalid={Boolean(messageError)}
          aria-describedby={
            messageError
              ? `${baseId}-message-error ${baseId}-message-count`
              : `${baseId}-message-count`
          }
          onBlur={(e) => handleFieldBlur("message", e.target.value)}
          onChange={(e) => handleFieldChange("message", e.target.value)}
          className={`${field} min-h-28 resize-y leading-6`}
        />
      </Field>

      {error && (
        <div
          ref={errorRef}
          role="alert"
          tabIndex={-1}
          className="if-err flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-3 text-sm leading-5 text-rose-900 outline-none focus-visible:ring-2 focus-visible:ring-rose-400/30 sm:col-span-2"
        >
          <svg
            viewBox="0 0 24 24"
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          <span>
            {error.type === "generic" ? (
              <>
                {t.genericErrorPrefix}{" "}
                <a
                  href={`mailto:${company.email}`}
                  className="break-all font-medium text-rose-950 underline decoration-rose-400/70 underline-offset-4 transition-colors hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 motion-reduce:transition-none"
                >
                  {company.email}
                </a>
                {t.genericErrorSuffix}
              </>
            ) : error.type === "rateLimit" ? (
              t.rateLimitError(error.minutes)
            ) : (
              error.message
            )}
          </span>
        </div>
      )}

      <div className="flex flex-col gap-4 border-t border-ink/10 pt-5 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-xs leading-5 text-ink/60">
          <p className="flex items-center gap-2">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0 text-emerald-700/70"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
            </svg>
            {t.note}
          </p>
          <p className="pl-6 text-ink/50">
            <span aria-hidden className="text-emerald-700">
              *
            </span>{" "}
            {t.required}
          </p>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="hx-press group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 text-sm font-medium text-white shadow-sm transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none sm:min-h-10 sm:w-auto"
        >
          {isSubmitting ? (
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white motion-reduce:animate-none"
              aria-hidden
            />
          ) : null}
          {isSubmitting ? t.submitting : t.submit}
          {!isSubmitting && (
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          )}
        </button>
      </div>
    </form>
  );

  if (embedded) return formContent;

  return (
    <div className={standaloneShell}>
      <div
        aria-hidden
        className="h-1 w-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500"
      />
      <div className="border-b border-ink/8 bg-mist/40 px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            className={`${display.className} text-lg font-semibold tracking-tight text-ink sm:text-xl`}
          >
            {t.formTitle}
          </h2>
          <span className="text-xs font-medium text-ink/55">
            {company.name} · {company.tagline[lang]}
          </span>
        </div>
      </div>
      <div className="p-5 sm:p-7">{formContent}</div>
    </div>
  );
}
