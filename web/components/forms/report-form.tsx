'use client';

import { useState } from 'react';

import { Choice, EMAIL, Field, focusFirst, SendButton, SendOff } from '@/components/forms/fields';
import { copy } from '@/lib/copy';
import { mailto, send } from '@/lib/send';
import { SITE } from '@/lib/site';

type Kind = keyof typeof copy.report.kinds;
type Device = keyof typeof copy.report.devices;
type Errors = Partial<Record<'kind' | 'ayah' | 'details' | 'email', string>>;

/** surah:ayah, like 2:255. The range is checked loosely; the team checks the rest. */
const AYAH = /^\s*(\d{1,3})\s*:\s*(\d{1,3})\s*$/;

export function ReportForm() {
  const [kind, setKind] = useState<Kind | ''>('');
  const [ayah, setAyah] = useState('');
  const [device, setDevice] = useState<Device | ''>('');
  const [details, setDetails] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [off, setOff] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Errors = {};
    if (!kind) next.kind = copy.form.required;
    const m = ayah.match(AYAH);
    if (ayah.trim() && (!m || +m[1] < 1 || +m[1] > 114 || +m[2] < 1)) next.ayah = copy.report.badAyah;
    if (!details.trim()) next.details = copy.form.required;
    if (email.trim() && !EMAIL.test(email.trim())) next.email = copy.form.badEmail;
    setErrors(next);
    if (Object.keys(next).length) {
      focusFirst(e.currentTarget, Object.keys(next));
      return;
    }
    setBusy(true);
    const result = await send('report', {
      kind,
      ayah: ayah.trim(),
      device,
      details: details.trim(),
      email: email.trim(),
    });
    setBusy(false);
    setOff(!result.ok);
  };

  const kindName = kind ? copy.report.kinds[kind] : '';
  const lines = [`${copy.report.mail.kind}: ${kindName}`];
  if (ayah.trim()) lines.push(`${copy.report.mail.ayah}: ${ayah.trim()}`);
  if (device) lines.push(`${copy.report.mail.device}: ${copy.report.devices[device]}`);
  const text = [...lines, '', details.trim()].join('\n');

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8">
      <div>
        <Choice label={copy.report.kindLabel} name="kind" options={copy.report.kinds} value={kind} onChange={setKind} />
        {errors.kind && <p className="mt-2 text-[13px] text-danger">{errors.kind}</p>}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          label={copy.report.ayah}
          name="ayah"
          value={ayah}
          onChange={setAyah}
          error={errors.ayah}
          hint={copy.report.ayahHint}
          placeholder="2:255"
        />
        <Choice label={copy.report.device} name="device" options={copy.report.devices} value={device} onChange={setDevice} />
      </div>
      <Field
        label={copy.report.details}
        name="details"
        value={details}
        onChange={setDetails}
        error={errors.details}
        hint={copy.report.detailsHint}
        multiline
      />
      <Field
        label={copy.form.emailOptional}
        name="email"
        type="email"
        value={email}
        onChange={setEmail}
        error={errors.email}
        hint={copy.form.emailHint}
        autoComplete="email"
      />
      {off ? <SendOff email={SITE.email} href={mailto(SITE.email, copy.report.subject(kindName), text)} text={text} /> : <SendButton busy={busy} />}
    </form>
  );
}
