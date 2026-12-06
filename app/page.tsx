import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center gap-5 px-5 py-[max(1.25rem,env(safe-area-inset-bottom))] md:gap-8">
      <h1 className="font-display text-3xl leading-tight md:text-4xl">Oven lighting study</h1>
      <p className="text-muted">
        A short online study, about 10 minutes. You can take part on your phone or computer.
      </p>
      <Link
        href="/test"
        className="inline-flex min-h-12 w-fit items-center rounded-full bg-accent px-6 py-3 font-medium text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Start
      </Link>
    </main>
  );
}