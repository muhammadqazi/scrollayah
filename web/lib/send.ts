/**
 * Where the site's forms send what visitors write. There is no server yet, so this always answers
 * "off" and the form offers email instead. When a backend exists, post `fields` to it here and
 * return { ok: true } on success; the forms don't need to change.
 */
export type FormKind = 'contact' | 'report';

export type SendResult = { ok: true } | { ok: false; reason: 'off' | 'failed' };

export async function send(kind: FormKind, fields: Record<string, string>): Promise<SendResult> {
  void kind;
  void fields;
  return { ok: false, reason: 'off' };
}

/** A mailto: link with the message filled in, for when sending from the page isn't possible. */
export function mailto(to: string, subject: string, body: string) {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
