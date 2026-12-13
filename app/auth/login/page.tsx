import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/login-form";

export default function Page() {
  return (
    <AuthShell maxWidthClass="max-w-sm">
      <LoginForm />
    </AuthShell>
  );
}