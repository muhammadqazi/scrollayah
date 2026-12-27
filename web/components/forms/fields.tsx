'use client';

import { useId, useState } from 'react';

import { copy } from '@/lib/copy';

const BOX =
  'w-full rounded-2xl border bg-surface px-4 py-3 text-[16px] text-ink outline-none transition-colors placeholder:text-ink-2/70 focus:border-ink';

type FieldProps = {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  type?: 'text' | 'email';
  autoComplete?: string;
  multiline?: boolean;
  placeholder?: string;
};

/** A labelled text box. The error, when there is one, replaces the hint and is read out with the field. */
export function Field({ label, name, value, onChange, error, hint, type = 'text', autoComplete, multiline, placeholder }: FieldProps) {
  const id = useId();
  const note = `${id}-note`;
  const shared = {
    id,
    name,
    value,
    placeholder,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || hint ? note : undefined,
    className: `${BOX} ${error ? 'border-danger' : 'border-line'}`,
  };
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[14px] font-medium text-ink">
        {label}
      </label>
      {multiline ? (
        <textarea
          {...shared}
          rows={6}
          className={`${shared.className} min-h-36 resize-y leading-relaxed`}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input {...shared} type={type} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />
      )}
      {(error || hint) && (
        <p id={note} className={`text-[13px] ${error ? 'text-danger' : 'text-ink-2'}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

/** One choice from a few, shown as pills (radio buttons underneath, so keys and screen readers work). */
export function Choice<K extends string>({
  label,
  name,
  options,
  value,
  onChange,
}: {
  label: string;
  name: string;
  options: Record<K, string>;
  value: K | '';
  onChange: (v: K) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 text-[14px] font-medium text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {(Object.entries(options) as [K, string][]).map(([key, text]) => (
          <label
            key={key}
            className={`cursor-pointer rounded-full border px-4 py-2 text-[14px] font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink ${
              value === key ? 'border-ink bg-ink text-bg' : 'border-line text-ink hover:border-ink-2'
            }`}>
            <input type="radio" name={name} value={key} checked={value === key} onChange={() => onChange(key)} className="sr-only" />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Shown after Send while sending from the page is off: the message is kept, and the visitor can
 * open it in their email app or copy it.
 */
export function SendOff({ email, href, text }: { email: string; href: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div role="status" className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <p className="text-[16px] font-semibold text-ink">{copy.form.offTitle}</p>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{copy.form.offBody(email)}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a href={href} className="rounded-full bg-accent px-5 py-2.5 text-[14px] font-semibold text-on-accent">
          {copy.form.openMail}
        </a>
        <button type="button" onClick={copyText} className="rounded-full border border-line px-5 py-2.5 text-[14px] font-semibold text-ink">
          {copied ? copy.form.copied : copy.form.copy}
        </button>
      </div>
    </div>
  );
}

export function SendButton({ busy }: { busy: boolean }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="self-start rounded-full bg-accent px-7 py-3 text-[15px] font-semibold text-on-accent transition-opacity disabled:opacity-60">
      {busy ? copy.form.sending : copy.form.send}
    </button>
  );
}

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Moves the cursor to the first field with an error (by its name), so keyboard users land on it. */
export function focusFirst(form: HTMLFormElement, names: string[]) {
  const item = names.length ? form.elements.namedItem(names[0]) : null;
  const el = item instanceof RadioNodeList ? item[0] : item;
  if (el instanceof HTMLElement) el.focus();
}
