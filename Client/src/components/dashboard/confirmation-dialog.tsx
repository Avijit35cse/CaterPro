"use client";

import { useEffect, useId, useRef, useState } from "react";

type ConfirmationDialogProps = {
  triggerLabel: string;
  title: string;
  description: string;
  confirmLabel: string;
  previewNote: string;
};

export function ConfirmationDialog({
  triggerLabel,
  title,
  description,
  confirmLabel,
  previewNote,
}: ConfirmationDialogProps) {
  const [open, setOpen] = useState(false);
  const [restoreFocus, setRestoreFocus] = useState(false);
  const titleId = useId();
  const descriptionId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  function close(returnFocus: boolean) {
    setRestoreFocus(returnFocus);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) {
      if (restoreFocus) triggerRef.current?.focus();
      return;
    }

    cancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, restoreFocus]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="btn-secondary"
        onClick={() => {
          setRestoreFocus(false);
          setOpen(true);
        }}
      >
        {triggerLabel}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1f2a24]/55 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) close(true);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            className="surface-card w-full max-w-md p-6 sm:p-7"
          >
            <h2 id={titleId} className="font-serif text-2xl text-ink">
              {title}
            </h2>
            <p id={descriptionId} className="mt-3 text-sm leading-7 text-ink-muted">
              {description}
            </p>
            <div className="status-note mt-4" role="note">
              <strong>Preview only.</strong> {previewNote}
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                ref={cancelRef}
                type="button"
                className="btn-secondary"
                onClick={() => close(true)}
              >
                Cancel
              </button>
              <button type="button" className="btn-primary" disabled>
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
