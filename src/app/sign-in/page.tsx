import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { safeReturnPath } from "@/lib/return-path";
import { getCurrentUser } from "@/lib/session";
import { signInWithGitHub } from "./actions";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <div className="mx-auto max-w-sm space-y-6">
      <h1 className="text-3xl font-semibold">Sign in</h1>
      <p className="text-muted">
        MyNovelList uses your GitHub account, so there is no new password to
        remember. It asks for your name, picture and email address only.
      </p>
      <Suspense>
        <SignInForm searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SignInForm({
  searchParams,
}: Pick<PageProps<"/sign-in">, "searchParams">) {
  const { next, error } = await searchParams;
  const returnTo = safeReturnPath(next);
  if (await getCurrentUser()) redirect(returnTo);

  return (
    <>
      {error && (
        <p role="alert" className="rounded-lg border border-control-line bg-surface p-4">
          <strong>Sign-in didn’t finish.</strong> Please try again.
        </p>
      )}
      <form action={signInWithGitHub}>
        <input type="hidden" name="next" value={returnTo} />
        <button type="submit" className="button w-full">
          Continue with GitHub
        </button>
      </form>
    </>
  );
}
