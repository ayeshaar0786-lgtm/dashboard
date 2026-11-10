"use client";

import Link from "next/link";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

export function AuthActions({ compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <Show when="signed-out">
        <SignInButton forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
          <button className="rounded-full border border-line px-4 py-2 text-sm text-foam transition hover:border-signal hover:text-signal">
            Sign in
          </button>
        </SignInButton>
        {!compact && (
          <SignUpButton forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
            <button className="rounded-full bg-signal px-4 py-2 text-sm font-medium text-ink transition hover:bg-foam">
              Take a watch
            </button>
          </SignUpButton>
        )}
      </Show>
      <Show when="signed-in">
        <Link
          href="/dashboard"
          className="rounded-full bg-signal px-4 py-2 text-sm font-medium text-ink transition hover:bg-foam"
        >
          Open the desk
        </Link>
        <UserButton />
      </Show>
    </div>
  );
}
