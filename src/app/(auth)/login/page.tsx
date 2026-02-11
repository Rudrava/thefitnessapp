import { LoginForm } from "@/components/auth/login-form";
import { hasGoogleAuth, hasGithubAuth } from "@/lib/auth";

export default function LoginPage() {
  return (
    <LoginForm
      hasGoogleAuth={hasGoogleAuth}
      hasGithubAuth={hasGithubAuth}
    />
  );
}
