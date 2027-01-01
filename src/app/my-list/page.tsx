import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "My list" };

export default function MyListPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl font-semibold">My list</h1>
      <Suspense fallback={<p className="text-muted">Loading your list…</p>}>
        <MyList />
      </Suspense>
    </>
  );
}

async function MyList() {
  const user = await requireUser("/my-list");
  return (
    <p className="text-muted">
      You’re signed in, {user.name}. Your reading list is coming soon.
    </p>
  );
}
