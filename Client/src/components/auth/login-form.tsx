"use client";

import { useState, type FormEvent } from "react";
import { EyeIcon, EyeOffIcon, InfoIcon } from "@/components/ui/icons";
import { FormField } from "@/components/ui/form-field";

type LoginErrors = {
  email?: string;
  password?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [notice, setNotice] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: LoginErrors = {};

    if (!email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Enter your password.";
    }

    setErrors(nextErrors);
    setNotice(Object.keys(nextErrors).length === 0);
  }

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={handleSubmit}
      aria-describedby="auth-preview-note"
    >
      <FormField id="login-email" label="Email address" error={errors.email}>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={`field-input ${errors.email ? "input-error" : ""}`}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            setNotice(false);
          }}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "login-email-error" : undefined}
        />
      </FormField>

      <FormField id="login-password" label="Password" error={errors.password}>
        <div className="relative">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            className={`field-input pr-12 ${errors.password ? "input-error" : ""}`}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              setNotice(false);
            }}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? "login-password-error" : undefined}
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-brand-soft hover:text-brand"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <EyeOffIcon className="h-5 w-5" />
            ) : (
              <EyeIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </FormField>

      <button type="submit" className="btn-primary w-full">
        Log in
      </button>

      {notice && (
        <div className="status-note flex gap-3" role="status">
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <p>
            <strong>Preview only.</strong> Your input passed basic client-side
            checks. Authentication is not connected yet, so no credentials were
            sent, verified, or saved.
          </p>
        </div>
      )}
    </form>
  );
}
