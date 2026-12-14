import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import {
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { ADMIN_EMAIL, auth, firebaseConfigured } from "../lib/firebase";
import { Notice, Spinner } from "./adminShared";
import { useDocumentMeta } from "../lib/useDocumentMeta";

type AuthState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "unverified"; user: User }
  | { status: "not-admin"; user: User }
  | { status: "admin"; user: User };

function useAdminAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ status: "loading" });
  useEffect(() => {
    if (!auth) {
      setState({ status: "signed-out" });
      return;
    }
    return onAuthStateChanged(auth, (user) => {
      if (!user) return setState({ status: "signed-out" });
      if (user.email?.toLowerCase() !== ADMIN_EMAIL) return setState({ status: "not-admin", user });
      if (!user.emailVerified) return setState({ status: "unverified", user });
      setState({ status: "admin", user });
    });
  }, []);
  return state;
}

/** Wraps all /admin pages. Only the owner account with a verified email gets through. */
export function AdminGuard({ children }: { children: ReactNode }) {
  const state = useAdminAuth();
  const location = useLocation();

  if (state.status === "loading") return <Spinner label="Checking access…" />;
  if (state.status === "signed-out") return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  if (state.status === "admin") return <>{children}</>;
  return <AdminBlocked state={state} />;
}

function AdminBlocked({ state }: { state: Exclude<AuthState, { status: "admin" | "loading" | "signed-out" }> }) {
  const [message, setMessage] = useState("");
  const user = state.user;

  async function resendVerification() {
    try {
      await sendEmailVerification(user);
      setMessage("Verification email sent. Open it, then reload this page.");
    } catch {
      setMessage("Could not send the verification email. Try again in a few minutes.");
    }
  }

  return (
    <section className="mx-auto max-w-lg px-4 py-20">
      <div className="card p-8">
        {state.status === "unverified" ? (
          <>
            <h1 className="text-xl font-bold">Verify your email to continue</h1>
            <p className="mt-2 text-sm text-brand-900/70">For security, the admin account must have a verified email address.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="btn-primary" onClick={resendVerification}>Resend verification email</button>
              <button type="button" className="btn-ghost" onClick={() => window.location.reload()}>I have verified, reload</button>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold">Access denied</h1>
            <p className="mt-2 text-sm text-brand-900/70">This account is not allowed to use the admin panel.</p>
          </>
        )}
        {message && <div className="mt-4"><Notice kind="info">{message}</Notice></div>}
        <button type="button" className="btn-ghost mt-6" onClick={() => auth && signOut(auth)}>Sign out</button>
      </div>
    </section>
  );
}

export function AdminLogin() {
  useDocumentMeta("Staff login | GREEN INDIA POWER");
  const state = useAdminAuth();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  if (state.status === "admin") return <Navigate to="/admin" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!auth) return setError("Firebase is not connected yet. See the README setup guide.");
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, password);
    } catch {
      setError("Incorrect password, or the account is not set up yet. Use 'Forgot password' to set or reset it.");
    } finally {
      setBusy(false);
      setPassword("");
    }
  }

  async function forgotPassword() {
    setError("");
    if (!auth) return setError("Firebase is not connected yet.");
    try {
      await sendPasswordResetEmail(auth, ADMIN_EMAIL);
      setInfo(`A password reset link has been sent to ${ADMIN_EMAIL}.`);
    } catch {
      setError("Could not send the reset email. Check the Firebase setup and try again.");
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-20">
      <div className="card p-8">
        <h1 className="text-2xl font-extrabold text-brand-900">Staff login</h1>
        <p className="mt-1 text-sm text-brand-900/70">GREEN INDIA POWER admin panel</p>

        {!firebaseConfigured && (
          <div className="mt-4"><Notice kind="warning">Firebase is not connected yet. Add your settings in .env.local (see README).</Notice></div>
        )}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="admin-email">Email</label>
            <input id="admin-email" className="input bg-brand-50" value={ADMIN_EMAIL} readOnly aria-readonly="true" />
          </div>
          <div>
            <label className="label" htmlFor="admin-password">Password</label>
            <input id="admin-password" type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <Notice kind="error">{error}</Notice>}
          {info && <Notice kind="success">{info}</Notice>}
          <button type="submit" className="btn-primary w-full" disabled={busy || !password}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <button type="button" className="w-full text-center text-sm font-semibold text-brand-700 hover:underline" onClick={forgotPassword}>
            Forgot password? Email me a reset link
          </button>
        </form>
      </div>
    </section>
  );
}
