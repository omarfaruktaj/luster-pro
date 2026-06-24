import type { Metadata } from "next";
import { ResetPasswordForm } from "./ResetPasswordForm";

/** Prevent indexing of the reset-password page — it's a transient auth flow. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Reset Password | Lustre",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
