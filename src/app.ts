import { Hono } from "hono";
import { errorHandler } from "./middleware/errorHandler";
import { authRoutes } from "./routes/auth";
import { meRoutes } from "./routes/me";
import { fxRoutes } from "./routes/fx";

export const app = new Hono();

app.onError(errorHandler);

app.get("/", (c) => c.json({ ok: true, service: "All Working!!!" }));

app.route("/auth", authRoutes);
app.route("/me", meRoutes);
app.route("/fx", fxRoutes);
