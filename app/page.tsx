import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-5">
      <h1 className="font-display text-4xl">Oven lighting study</h1>
      <p className="text-muted">
        A short online study, about 10 minutes. You can take part on your phone or computer.
      </p>
      <Link
        href="/test"
        className="w-fit rounded-full bg-accent px-6 py-3 font-medium text-bg"
      >
        Start
      </Link>
    </main>
  );
}