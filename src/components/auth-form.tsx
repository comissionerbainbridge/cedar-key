"use client";

import { useActionState } from "react";

type AuthState = {
  error?: string;
  message?: string;
};

type AuthFormProps = {
  action: (previousState: AuthState, formData: FormData) => Promise<AuthState>;
  bare?: boolean;
  buttonLabel: string;
  children?: React.ReactNode;
  hidePassword?: boolean;
  showUsername?: boolean;
};

const initialState: AuthState = {};

export function AuthForm({
  action,
  bare,
  buttonLabel,
  children,
  hidePassword,
  showUsername,
}: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      className={bare ? "space-y-4" : "space-y-4 ledger-card rounded-lg p-4"}
    >
      {showUsername && (
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Username</span>
          <input
            autoComplete="username"
            className="mt-2 h-12 w-full rounded-md border border-slate-300 px-3 text-base outline-none transition focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
            maxLength={30}
            minLength={3}
            name="username"
            pattern="[a-zA-Z0-9_-]+"
            required
            type="text"
          />
        </label>
      )}
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Email</span>
        <input
          className="mt-2 h-12 w-full rounded-md border border-slate-300 px-3 text-base outline-none transition focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </label>
      {!hidePassword && (
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Password</span>
          <input
            className="mt-2 h-12 w-full rounded-md border border-slate-300 px-3 text-base outline-none transition focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
            name="password"
            type="password"
            autoComplete="current-password"
            minLength={8}
            required
          />
        </label>
      )}
      {state.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.message && (
        <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {state.message}
        </p>
      )}
      <button
        className="btn-primary-ledger h-12 w-full rounded-md px-4 text-base font-semibold transition disabled:cursor-not-allowed disabled:bg-slate-400"
        disabled={pending}
        type="submit"
      >
        {pending ? "Working..." : buttonLabel}
      </button>
      {children && (
        <div className="border-t border-slate-200 pt-4 text-sm text-slate-600">
          {children}
        </div>
      )}
    </form>
  );
}
