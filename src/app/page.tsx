import Link from "next/link";

export default function HomePage() {
  return (
    <div className="max-w-[60ch] space-y-6">
      <h1 className="text-[clamp(2rem,1.5rem+2.5vw,3.25rem)] font-semibold">
        A quiet place to keep your reading
      </h1>
      <p className="text-lg text-muted">
        Track the novels and webnovels you are reading, the ones you have
        finished, and the ones you will get to someday.
      </p>
      <Link href="/my-list" className="button">
        Go to my list
      </Link>
    </div>
  );
}
