import Link from "next/link";
import AuthShell, { Field } from "@/components/AuthShell";

export default function RegisterPage() {
  return (
    <AuthShell
      title="Register"
      subtitle="Create your account to start a room."
      footer={<>Already registered? <Link href="/login" className="text-neon-soft underline">Login</Link></>}
    >
      <Field label="Username" name="username" placeholder="Pick a username" />
      <Field label="Email" name="email" type="email" placeholder="you@example.com" />
      <Field label="Password" name="password" type="password" placeholder="Create a password" />
      <Field label="Confirm password" name="confirm" type="password" placeholder="Repeat password" />
      <button type="button" className="neon-btn w-full">Create account</button>
    </AuthShell>
  );
}
