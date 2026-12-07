import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center gap-6 px-6 py-[max(1.5rem,env(safe-area-inset-bottom))] md:gap-8">
      <h1 className="font-display text-[44px] leading-[1.1] font-medium md:text-6xl">
        Oven lighting study
      </h1>
      <p className="text-muted">
        A short online study, about 10 minutes. You can take part on your phone or computer.
      </p>
      <Link
        href="/test"
        className="mt-4 inline-flex min-h-[52px] w-fit items-center rounded-full bg-accent px-8 py-3 text-base font-semibold text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        Start
      </Link>
    </main>
  );
}
