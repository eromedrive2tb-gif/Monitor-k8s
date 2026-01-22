import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { appRouter } from "~/services/router.server";
import { createContext } from "~/services/trpc.server";

export const loader = async (args: LoaderFunctionArgs) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: args.request,
    router: appRouter,
    createContext,
  });
};

export const action = async (args: ActionFunctionArgs) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: args.request,
    router: appRouter,
    createContext,
  });
};
