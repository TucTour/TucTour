"use client";

import { useActionState } from "react";
import { Button } from "@/components/hybrid/ui";
import { login } from "../actions";

const input = "mt-1 block min-h-11 w-full rounded-xl border border-mata/20 bg-white px-3 text-[15px] focus:border-anil";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-6 space-y-4">
      <label className="block font-semibold">
        E-mail
        <input className={input} type="email" name="email" autoComplete="username" required />
      </label>
      <label className="block font-semibold">
        Senha
        <input className={input} type="password" name="password" autoComplete="current-password" required />
      </label>
      {error && (
        <p role="alert" className="text-sm font-semibold text-urucum">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        Entrar
      </Button>
    </form>
  );
}
