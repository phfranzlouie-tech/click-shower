import Link from "next/link";
import AuthShell, { Field } from "@/components/AuthShell";

export default function LoginPage() {
  return (
    <AuthShell
      title="Login"
      subtitle="Welcome back, operator."
      footer={<>No account? <Link href="/register" className="text-neon-soft underline">Register</Link></>}
    >
      <Field label="Email" name="email" type="email" placeholder="you@example.com" />
      <Field label="Password" name="password" type="password" placeholder="Your password" />
      <div className="text-right text-sm">
        <Link href="#" className="text-neon-soft underline">Forgot password?</Link>
      </div>
      <button type="button" className="neon-btn w-full">Login</button>
    </AuthShell>
  );
}
