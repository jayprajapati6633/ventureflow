import express from "express";
import * as store from "./store.mjs";
import { route } from "./routes.mjs";
const app = express();
app.disable("x-powered-by");
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: "8kb" }));
app.use("/api", async (req, res) => {
  const [status, body] = await route(
    req.method,
    new URL(req.originalUrl, "http://local"),
    req.body,
    store,
  );
  res.status(status).json(body);
});
app.use(express.static("dist"));
app.use((err, req, res, next) =>
  res
    .status(err.status || 500)
    .json({ error: err.status ? "Invalid request." : "Database unavailable." }),
);
const server = app.listen(
  Number(process.env.PORT ?? 4173),
  process.env.HOST || "127.0.0.1",
  () => console.log("VentureFlow ready on port " + server.address().port),
);
