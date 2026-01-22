import { initTRPC } from "@trpc/server";

// Context type - could be expanded to include user, session, etc.
export const createContext = async () => {
  return {};
};

type Context = Awaited<ReturnType<typeof createContext>>;

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;
