"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { safeReturnPath } from "@/lib/return-path";

export async function signInWithGitHub(formData: FormData) {
  const { url } = await auth.api.signInSocial({
    body: {
      provider: "github",
      callbackURL: safeReturnPath(formData.get("next")),
      errorCallbackURL: "/sign-in",
    },
    headers: await headers(),
  });
  if (!url) throw new Error("GitHub sign-in did not return a URL");
  redirect(url);
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
