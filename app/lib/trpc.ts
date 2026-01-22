import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "~/services/router.server";

export const trpc = createTRPCReact<AppRouter>();
