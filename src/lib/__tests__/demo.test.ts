import { beforeEach, describe, expect, it, vi } from "vitest";

const { state, realUpdate, realInvoke, realSignOut } = vi.hoisted(() => ({
  state: { email: null as string | null },
  realSignOut: vi.fn(async (..._args: unknown[]) => ({ error: null as Error | null })),
  realUpdate: vi.fn(async (..._args: unknown[]) => ({ data: { user: {} }, error: null as Error | null })),
  realInvoke: vi.fn(async (..._args: unknown[]) => ({ data: { ok: true }, error: null as Error | null })),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: state.email ? { user: { email: state.email } } : null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      updateUser: realUpdate,
      signOut: realSignOut,
    },
    functions: { invoke: realInvoke },
  },
}));

import { supabase } from "@/integrations/supabase/client";
import { installDemoGuard, isDemoEmail } from "../demo";

describe("demo accounts", () => {
  it("recognises demo emails only", () => {
    expect(isDemoEmail("principal@demo.com")).toBe(true);
    expect(isDemoEmail("Teacher@DEMO.com")).toBe(true);
    expect(isDemoEmail("owner@school.pk")).toBe(false);
    expect(isDemoEmail(null)).toBe(false);
  });
});

describe("demo guard", () => {
  beforeEach(() => {
    realUpdate.mockClear();
    realInvoke.mockClear();
    installDemoGuard();
  });

  it("blocks password changes and edge functions for a demo user", async () => {
    state.email = "principal@demo.com";
    const a = await supabase.auth.updateUser({ password: "new-password-1" });
    const b = await supabase.functions.invoke("create-school-user", { body: {} });
    expect(a.error).toBeTruthy();
    expect(b.error).toBeTruthy();
    expect(realUpdate).not.toHaveBeenCalled();
    expect(realInvoke).not.toHaveBeenCalled();
  });

  it("lets a real user through", async () => {
    state.email = "owner@school.pk";
    const a = await supabase.auth.updateUser({ password: "new-password-1" });
    const b = await supabase.functions.invoke("create-school-user", { body: {} });
    expect(a.error).toBeNull();
    expect(b.error).toBeNull();
    expect(realUpdate).toHaveBeenCalledTimes(1);
    expect(realInvoke).toHaveBeenCalledTimes(1);
  });

  it("signs a demo user out of this browser only, a real user globally", async () => {
    realSignOut.mockClear();
    state.email = "principal@demo.com";
    await supabase.auth.signOut();
    expect(realSignOut).toHaveBeenLastCalledWith({ scope: "local" });
    state.email = "owner@school.pk";
    await supabase.auth.signOut();
    expect(realSignOut).toHaveBeenLastCalledWith();
  });

  it("lets a signed-out visitor through", async () => {
    state.email = null;
    const a = await supabase.auth.updateUser({ password: "new-password-1" });
    expect(a.error).toBeNull();
  });
});
