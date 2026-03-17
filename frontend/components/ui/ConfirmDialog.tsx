"use client";

import { useState } from "react";
import { Button } from "./Button";
import { Modal } from "./Modal";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmText = "Confirm",
  onConfirm,
  onClose
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}) {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <Modal open={open} title={title} onClose={onClose}>
      {description ? <p className="mb-4 text-sm text-slate-600">{description}</p> : null}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" type="button" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          variant="danger"
          type="button"
          disabled={isLoading}
          onClick={async () => {
            setIsLoading(true);
            try {
              await onConfirm();
            } finally {
              setIsLoading(false);
            }
          }}
        >
          {isLoading ? "Deleting..." : confirmText}
        </Button>
      </div>
    </Modal>
  );
}

