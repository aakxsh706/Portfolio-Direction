import { redirect } from "next/navigation";
import { connection } from "next/server";
import { readConfig } from "@/lib/config";
import { hasSession } from "@/lib/session";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  // settings and the session are only known when someone visits, never at build time
  await connection();
  const config = readConfig();
  if (await hasSession(config)) redirect("/");

  return (
    <main className="login">
      <div className="login-card">
        <p className="hud muted">Aakash A · admin</p>
        <h1>Sign in</h1>
        {config.problems.length > 0 ? (
          <div className="notice error" role="alert">
            The portal is locked until these settings are added on the server:
            <ul>
              {config.problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ) : (
          <LoginForm />
        )}
      </div>
    </main>
  );
}
