'use client';

import { useState } from 'react';

import { EMAIL, Field, focusFirst, SendButton, SendOff } from '@/components/forms/fields';
import { copy } from '@/lib/copy';
import { mailto, send } from '@/lib/send';
import { SITE } from '@/lib/site';

type Errors = Partial<Record<'name' | 'email' | 'message', string>>;

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [off, setOff] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = copy.form.required;
    if (!email.trim()) next.email = copy.form.required;
    else if (!EMAIL.test(email.trim())) next.email = copy.form.badEmail;
    if (!message.trim()) next.message = copy.form.required;
    setErrors(next);
    if (Object.keys(next).length) {
      focusFirst(e.currentTarget, Object.keys(next));
      return;
    }
    setBusy(true);
    const result = await send('contact', {
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    });
    setBusy(false);
    setOff(!result.ok);
  };

  const text = `${message.trim()}\n\n${name.trim()}`;
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={copy.form.name} name="name" value={name} onChange={setName} error={errors.name} autoComplete="name" />
        <Field label={copy.form.email} name="email" type="email" value={email} onChange={setEmail} error={errors.email} autoComplete="email" />
      </div>
      <Field label={copy.contact.message} name="message" value={message} onChange={setMessage} error={errors.message} multiline />
      {off ? <SendOff email={SITE.email} href={mailto(SITE.email, copy.contact.subject, text)} text={text} /> : <SendButton busy={busy} />}
    </form>
  );
}
