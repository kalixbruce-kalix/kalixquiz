import { getRequestListener } from "@hono/node-server";
import { app } from "./app";

// Node (req, res) handler for the Vercel Serverless Function built by
// scripts/build-vercel.mjs. Env vars come from the Vercel project settings.
export default getRequestListener(app.fetch);
