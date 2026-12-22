import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Register",
  description: "Create a CaterPro customer account.",
};

export default function RegisterPage() {
  return (
    <main id="main-content">
      <PageHeader
        kicker="Get started"
        title="Create your CaterPro account."
        lead="New accounts receive the Customer role by default. Manager and Admin roles cannot be self-assigned during registration."
      />

      <section className="container-shell py-12 sm:py-16">
        <div className="mx-auto max-w-lg">
          <div className="surface-card p-6 sm:p-8">
            <h2 className="font-serif text-2xl text-ink">Customer registration</h2>
            <p
              id="auth-preview-note"
              className="mt-2 text-sm leading-7 text-ink-muted"
            >
              Registration UI preview. This form validates input locally and
              does not create an account or save data.
            </p>
            <div className="mt-7">
              <RegisterForm />
            </div>
            <p className="mt-6 border-t border-line pt-5 text-sm text-ink-muted">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-brand hover:underline">
                Log in
              </Link>
            </p>
          </div>
          <p className="mt-5 text-sm leading-7 text-ink-muted">
            Interested in catering manager access? After registering as a
            customer, manager access is granted only through an admin-controlled
            approval process. No manager-access form is active yet.
          </p>
        </div>
      </section>
    </main>
  );
}
