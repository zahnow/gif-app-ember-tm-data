import express from "express";
import "dotenv/config";
import cors from "cors";
import methodOverride from "method-override";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./utils/auth";
import gifRouter from "./routes/gif.router";
import Comments from "./collections/comments";
import Ratings from "./collections/ratings";

const app = express();
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);
app.all("/api/auth/*", toNodeHandler(auth));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// tm-data-client tunnels create via `_method` and relies on originalMethod
// being set so PUT/DELETE bodies survive tm-data-rest's context cleanup.
app.use(methodOverride("_method", { methods: ["POST", "GET"] }));

app.use("/api/gifs", gifRouter);
Comments.connect(app);
Ratings.connect(app);

export default app;
