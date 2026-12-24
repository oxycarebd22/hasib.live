import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { getSession } from "@/lib/session";

export default async function AdminLoginPage() {
  const session = await getSession();

  if (session) {
    redirect("/admin");
  }

  return (
    <section className="section">
      <div className="container narrow">
        <div className="card form-card">
          <p className="eyebrow">Admin</p>
          <h1>Sign in</h1>
          <p className="muted">Use the administrator email and password configured for this site.</p>
          <LoginForm />
        </div>
      </div>
    </section>
  );
}