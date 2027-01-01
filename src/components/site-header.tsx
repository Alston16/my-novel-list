import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/sign-in/actions";
import { getCurrentUser } from "@/lib/session";

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="font-serif text-lg font-semibold">
          MyNovelList
        </Link>
        <nav aria-label="Primary" className="me-auto">
          <Link
            href="/my-list"
            className="inline-block py-2 underline-offset-4 hover:underline"
          >
            My list
          </Link>
        </nav>
        {/* The session is only known per request, so this part streams in. */}
        <Suspense fallback={<span className="min-h-11" />}>
          <Account />
        </Suspense>
      </div>
    </header>
  );
}

async function Account() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link href="/sign-in" className="button button-quiet">
        Sign in
      </Link>
    );
  }
  return (
    <div>
      <button
        type="button"
        popoverTarget="profile-menu"
        className="button button-quiet"
      >
        Account
      </button>
      <div id="profile-menu" popover="auto" className="profile-menu">
        <p className="text-sm text-muted">Signed in as</p>
        <p className="mb-4 font-semibold">{user.name}</p>
        <form action={signOut}>
          <button type="submit" className="button button-quiet w-full">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
