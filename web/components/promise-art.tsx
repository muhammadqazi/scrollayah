import { Grain } from '@/components/fx/grain';
import { Icon } from '@/components/icons';
import { Logo } from '@/components/logo';
import { SMOKE } from '@/lib/glass';
import { getCopy } from '@/lib/i18n-server';

const words = () => getCopy().promiseArt;

/** The card each picture sits on: a surface with grain, sized by the screen's height so a panel always fits. */
function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`relative mx-auto flex aspect-[5/4] w-full max-w-[min(560px,calc((100svh-260px)*1.25))] items-center justify-center overflow-hidden rounded-[28px] sm:rounded-[36px] ${SMOKE}`}>
      <Grain opacity={0.06} />
      {children}
    </div>
  );
}

/** No account: a sign-up form, faded and struck through, under a single "open and read". */
function NoAccount() {
  const art = words();
  return (
    <Card>
      <div className="relative w-[62%]">
        <div className="flex flex-col gap-[1.6cqw] opacity-30 [container-type:inline-size]">
          <p className="text-[7cqw] font-semibold">{art.signUp}</p>
          <span className="mt-[3cqw] rounded-[3cqw] border border-ink-2 px-[4cqw] py-[3cqw] text-[5cqw] text-ink-2">{art.emailField}</span>
          <span className="rounded-[3cqw] border border-ink-2 px-[4cqw] py-[3cqw] text-[5cqw] text-ink-2">{art.passwordField}</span>
          <span className="mt-[2cqw] rounded-full bg-ink-2 py-[3cqw] text-center text-[5cqw] font-semibold text-bg">{art.signUp}</span>
        </div>
        <span className="absolute left-[-6%] top-1/2 h-[2px] w-[112%] -rotate-[18deg] bg-ink" />
        <span className="absolute left-1/2 top-[108%] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-3 text-[clamp(13px,1.3vw,16px)] font-semibold text-on-accent shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)]">
          <Icon name="check" className="h-4 w-4" />
          {art.start}
        </span>
      </div>
    </Card>
  );
}

/** Everything stays on your phone: what the app keeps, inside the outline of a phone. */
function OnPhone() {
  const art = words();
  return (
    <Card>
      <div className="relative flex h-[82%] aspect-[9/16] flex-col items-center rounded-[22%/12%] border-2 border-ink/80 p-[6%] [container-type:inline-size]">
        <span className="h-[4cqw] w-[26cqw] rounded-full bg-ink/80" />
        <p className="mt-[8cqw] text-[6.5cqw] font-semibold uppercase tracking-[0.18em] text-ink-2">{art.onPhone}</p>
        <ul className="mt-[6cqw] flex w-full flex-col gap-[3.2cqw]">
          {art.kept.map((k) => (
            <li
              key={k}
              className="flex items-center gap-[3cqw] rounded-full border border-line bg-bg px-[5cqw] py-[2.6cqw] text-[6.5cqw] font-medium">
              <span className="h-[2.6cqw] w-[2.6cqw] rounded-full bg-ink" />
              {k}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

/** Reads offline: the mark, with the connection crossed out. */
function Offline() {
  const art = words();
  return (
    <Card>
      <div className="flex flex-col items-center gap-6">
        <div className="relative">
          <Logo className="h-[clamp(90px,15svh,170px)]" />
        </div>
        <span className="flex items-center gap-2.5 rounded-full border border-line bg-bg px-4 py-2 text-[clamp(13px,1.2vw,15px)] font-medium">
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
            <path
              d="M2 8.5a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 15.5a5 5 0 0 1 6 0M12 19h.01M3 3l18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          {art.offline}
        </span>
        <p className="text-[clamp(13px,1.2vw,15px)] text-ink-2">{art.readsOffline}</p>
      </div>
    </Card>
  );
}

/** Eleven languages: their names, as they are written. */
function Languages() {
  const art = words();
  return (
    <Card>
      <ul className="flex w-[86%] flex-wrap justify-center gap-2 sm:gap-2.5">
        {art.languages.map((l, i) => (
          <li
            key={l}
            dir="auto"
            className={`rounded-full border px-4 py-2 text-[clamp(13px,1.35vw,17px)] font-medium ${i === 0 ? 'border-ink bg-ink text-bg' : 'border-line bg-bg'}`}>
            {l}
          </li>
        ))}
      </ul>
    </Card>
  );
}

const ART = [NoAccount, OnPhone, Offline, Languages];

/** The picture beside promise number `index` (copy.promises.items order). */
export function PromiseArt({ index }: { index: number }) {
  const Art = ART[index];
  return Art ? <Art /> : null;
}
