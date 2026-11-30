"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { company } from "@/lib/company";
import { useLanguage } from "@/components/LanguageProvider";
import { display } from "@/lib/fonts";

// 16px text on inputs stops iOS Safari from zooming the page on focus.
const field =
  "w-full min-h-12 rounded-xl border border-ink/20 bg-white px-4 py-3 text-base text-ink outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-ink/45 hover:border-emerald-600/50 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/15 [&:user-invalid]:border-rose-400 [&:user-invalid]:focus:ring-rose-400/15 disabled:cursor-not-allowed disabled:bg-mist disabled:opacity-60 motion-reduce:transition-none";
const label = "mb-2 block text-sm font-medium text-ink/85";

const COPY = {
  en: {
    name: "Full name",
    company: "Organisation",
    email: "Work email",
    emailHint: "name@company.com",
    interest: "Enquiry type",
    message: "Message",
    messageHint: "Share your goals, timeline or any context that helps us.",
    required: "Required fields",
    note: "Enquiries are handled by our Japan headquarters.",
    submit: "Send enquiry",
    submitting: "Sending…",
    sentTitle: "Thank you for your enquiry",
    sentBody:
      "We have received your message and our Japan headquarters team will respond shortly. For urgent matters, you may also write to",
    sendAnother: "Send another enquiry",
    genericError:
      "We could not submit your enquiry right now. Please try again or email us directly.",
    rateLimitError: (minutes?: number) =>
      minutes
        ? `Too many enquiries have been sent from this network. Please wait about ${minutes} ${minutes === 1 ? "minute" : "minutes"} before trying again.`
        : "Too many enquiries have been sent from this network. Please wait a few minutes before trying again.",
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
    name: "お名前",
    company: "貴社名・団体名",
    email: "メールアドレス",
    emailHint: "name@company.com",
    interest: "お問い合わせ種別",
    message: "お問い合わせ内容",
    messageHint: "ご相談内容、目標、ご希望の時期などをご記入ください。",
    required: "必須項目",
    note: "お問い合わせはすべて日本本社にて対応いたします。",
    submit: "お問い合わせを送信",
    submitting: "送信中…",
    sentTitle: "お問い合わせを受け付けました",
    sentBody:
      "ご連絡ありがとうございます。日本本社の担当者より折り返しご連絡いたします。お急ぎの場合は下記アドレスまで直接ご連絡ください：",
    sendAnother: "別のお問い合わせを送る",
    genericError:
      "送信に失敗しました。時間をおいて再度お試しいただくか、メールにて直接ご連絡ください。",
    rateLimitError: (minutes?: number) =>
      minutes
        ? `短時間に多数のお問い合わせが送信されました。約${minutes}分ほど時間をおいてから再度お試しください。`
        : "短時間に多数のお問い合わせが送信されました。しばらく時間をおいてから再度お試しください。",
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

function Field({
  text,
  required,
  className = "",
  children,
}: {
  text: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className={label}>
        {text}
        {required && (
          <span aria-hidden className="ml-1 text-emerald-700">
            *
          </span>
        )}
      </span>
      {children}
    </label>
  );
}

export default function InvestorForm({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const { lang } = useLanguage();
  const t = COPY[lang];

  const [status, setStatus] = useState<"idle" | "submitting" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  // Move focus to the error so keyboard and screen-reader users notice it.
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setStatus("submitting");

    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "").trim();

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
          setError(t.rateLimitError(minutes));
        } else {
          setError(
            lang === "ja" ? t.genericError : (payload.error ?? t.genericError),
          );
        }
        setStatus("idle");
        return;
      }

      form.reset();
      setStatus("sent");
    } catch {
      setError(t.genericError);
      setStatus("idle");
    }
  }

  const standaloneShell =
    "relative overflow-hidden rounded-[2rem] border border-emerald-900/10 bg-white p-6 shadow-[0_24px_60px_-18px_rgba(4,120,87,0.22)] sm:p-10";

  if (status === "sent") {
    return (
      <div
        role="status"
        className={
          embedded
            ? "py-8 text-center sm:py-12"
            : `${standaloneShell} text-center sm:py-14`
        }
      >
        {!embedded && (
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-sky via-emerald-500 to-leaf"
          />
        )}
        <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-sky to-leaf text-[#04201a] shadow-[0_14px_30px_-6px_rgba(16,185,129,0.5)] ring-8 ring-emerald-500/10">
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden
          >
            <path
              d="M5 13l4 4L19 7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h3
          className={`${display.className} text-2xl font-semibold text-ink sm:text-3xl`}
        >
          {t.sentTitle}
        </h3>
        <p className="mx-auto mt-4 max-w-md text-pretty text-[15px] leading-7 text-ink/75">
          {t.sentBody}{" "}
          <a
            className="break-all font-medium text-emerald-800 underline decoration-emerald-500/60 underline-offset-4 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            href={`mailto:${company.email}`}
          >
            {company.email}
          </a>
          {lang === "en" ? "." : ""}
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setError(null);
          }}
          className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full border border-ink/20 px-5 text-sm font-medium text-ink/80 transition-colors hover:border-emerald-600/60 hover:bg-emerald-50 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 motion-reduce:transition-none"
        >
          {t.sendAnother}
        </button>
      </div>
    );
  }

  const isSubmitting = status === "submitting";

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      className={
        embedded
          ? "grid gap-x-5 gap-y-6 sm:grid-cols-2"
          : `${standaloneShell} grid gap-x-5 gap-y-6 sm:grid-cols-2`
      }
    >
      {!embedded && (
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-sky via-emerald-500 to-leaf"
        />
      )}

      {/* Hidden honeypot field for spam bots */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <Field text={t.name} required>
        <input
          required
          name="name"
          autoComplete="name"
          disabled={isSubmitting}
          className={field}
        />
      </Field>
      <Field text={t.company} required>
        <input
          required
          name="company"
          autoComplete="organization"
          disabled={isSubmitting}
          className={field}
        />
      </Field>
      <Field text={t.email} required>
        <input
          required
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder={t.emailHint}
          disabled={isSubmitting}
          className={field}
        />
      </Field>
      <Field text={t.interest}>
        <div className="relative">
          <select
            key={lang}
            name="interest"
            disabled={isSubmitting}
            className={`${field} cursor-pointer appearance-none pr-11`}
            defaultValue={t.options[0]}
          >
            {t.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/55"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </Field>
      <Field text={t.message} required className="sm:col-span-2">
        <textarea
          required
          name="message"
          rows={5}
          placeholder={t.messageHint}
          disabled={isSubmitting}
          className={`${field} min-h-36 resize-y leading-7`}
        />
      </Field>

      {error && (
        <div
          ref={errorRef}
          role="alert"
          tabIndex={-1}
          className="flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3.5 text-sm leading-6 text-rose-900 outline-none focus-visible:ring-4 focus-visible:ring-rose-400/20 sm:col-span-2"
        >
          <svg
            viewBox="0 0 24 24"
            className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col gap-5 border-t border-ink/10 pt-6 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5 text-xs leading-5 text-ink/65">
          <p className="flex items-center gap-2">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0 text-emerald-700"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
            </svg>
            {t.note}
          </p>
          <p className="pl-6">
            <span aria-hidden className="text-emerald-700">
              *
            </span>{" "}
            {t.required}
          </p>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="hx-press group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-sky via-emerald-400 to-leaf px-9 py-3.5 text-sm font-semibold tracking-wide text-[#04201a] shadow-[0_12px_28px_-6px_rgba(16,185,129,0.45)] transition-[filter,box-shadow] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none sm:w-auto"
        >
          {isSubmitting ? (
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-[#04201a]/30 border-t-[#04201a] motion-reduce:animate-none"
              aria-hidden
            />
          ) : null}
          {isSubmitting ? t.submitting : t.submit}
          {!isSubmitting && (
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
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
}
