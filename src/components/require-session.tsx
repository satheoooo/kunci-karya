import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ApiError, currentUser, type User } from "../lib/api";
import { selectWorkspace } from "../lib/mock";
import { selectSettings } from "../lib/settings";
import { Button } from "./button";

export default function RequireSession() {
  const { pathname } = useLocation();
  const [state, setState] = useState<"loading" | "guest" | "error" | User>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let request: AbortController;
    async function check() {
      request?.abort();
      request = new AbortController();
      const { signal } = request;
      try {
        const user = await currentUser(signal);
        if (signal.aborted) return;
        selectWorkspace(user.id);
        selectSettings(user.id, user.name);
        setState(user);
      } catch (error) {
        if (signal.aborted) return;
        setState(error instanceof ApiError && error.status === 401 ? "guest" : "error");
      }
    }
    function resume() {
      if (!document.hidden) void check();
    }
    void check();
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    return () => {
      request.abort();
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pageshow", resume);
    };
  }, [attempt, pathname]);

  if (state === "guest") return <Navigate to="/login" replace state={{ from: pathname }} />;
  if (typeof state === "object") return <Outlet key={state.id} context={state} />;
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-6">
      <p role="status">{state === "loading" ? "Memeriksa sesi…" : "Ruang kerja belum dapat dimuat."}</p>
      {state === "error" && (
        <Button onClick={() => {
          setState("loading");
          setAttempt(value => value + 1);
        }}>Coba lagi</Button>
      )}
    </main>
  );
}
