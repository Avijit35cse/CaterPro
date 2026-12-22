import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your CaterPro account.",
};

export default function LoginPage() {
  return (
    <main id="main-content">
      <PageHeader
        kicker="Account access"
        title="Welcome back to CaterPro."
        lead="Log in with your email and password to access your account once authentication is connected."
      />

      <section className="container-shell py-12 sm:py-16">
        <div className="mx-auto max-w-lg">
          <div className="surface-card p-6 sm:p-8">
            <h2 className="font-serif text-2xl text-ink">Log in</h2>
            <p
              id="auth-preview-note"
              className="mt-2 text-sm leading-7 text-ink-muted"
            >
              Authentication UI preview. This form validates input locally and
              does not send or store credentials.
            </p>
            <div className="mt-7">
              <LoginForm />
            </div>
            <p className="mt-6 border-t border-line pt-5 text-sm text-ink-muted">
              New to CaterPro?{" "}
              <Link href="/register" className="font-semibold text-brand hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
