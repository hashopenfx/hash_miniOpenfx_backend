import { serve } from "@hono/node-server";
import { app } from "./app";
import { env } from "./config/env";
import { fxRatesService } from "./lib/fxRates.service";

fxRatesService.start(); 

serve(
  {
    fetch: app.fetch,
    port: env.PORT
  },
  (info) => {
    console.log(`Server listening on http://localhost:${info.port}`);
  }
);
