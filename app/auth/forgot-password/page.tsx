import { AuthShell } from "@/components/auth-shell";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

export default function Page() {
  return (
    <AuthShell maxWidthClass="max-w-sm">
      <ForgotPasswordForm />
    </AuthShell>
  );
}