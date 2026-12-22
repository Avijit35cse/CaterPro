"use client";

import { useState, type FormEvent } from "react";
import { EyeIcon, EyeOffIcon, InfoIcon } from "@/components/ui/icons";
import { FormField } from "@/components/ui/form-field";

type RegisterErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [notice, setNotice] = useState(false);

  function clearError(field: keyof RegisterErrors) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    setNotice(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: RegisterErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Enter your name.";
    }

    if (!email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Enter a password.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Confirm your password.";
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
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
      <FormField id="register-name" label="Name" error={errors.name}>
        <input
          id="register-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Your full name"
          className={`field-input ${errors.name ? "input-error" : ""}`}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearError("name");
          }}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "register-name-error" : undefined}
        />
      </FormField>

      <FormField id="register-email" label="Email address" error={errors.email}>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={`field-input ${errors.email ? "input-error" : ""}`}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            clearError("email");
          }}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "register-email-error" : undefined}
        />
      </FormField>

      <FormField
        id="register-password"
        label="Password"
        hint="Password requirements will be enforced by backend authentication once connected."
        error={errors.password}
      >
        <div className="relative">
          <input
            id="register-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a password"
            className={`field-input pr-12 ${errors.password ? "input-error" : ""}`}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              clearError("password");
            }}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={[
              errors.password ? "register-password-error" : null,
              "register-password-hint",
            ]
              .filter(Boolean)
              .join(" ")}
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

      <FormField
        id="register-confirm-password"
        label="Confirm password"
        error={errors.confirmPassword}
      >
        <input
          id="register-confirm-password"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          className={`field-input ${errors.confirmPassword ? "input-error" : ""}`}
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            clearError("confirmPassword");
          }}
          aria-invalid={errors.confirmPassword ? true : undefined}
          aria-describedby={
            errors.confirmPassword ? "register-confirm-password-error" : undefined
          }
        />
      </FormField>

      <button type="submit" className="btn-primary w-full">
        Register
      </button>

      {notice && (
        <div className="status-note flex gap-3" role="status">
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <p>
            <strong>Preview only.</strong> Your input passed basic client-side
            checks. Registration is not connected yet, so no account was created
            and no data was saved.
          </p>
        </div>
      )}
    </form>
  );
}
