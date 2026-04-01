import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import MemoryStore from "memorystore";
import { registerRoutes } from "../server/routes";
import { createServer } from "http";

const MemoryStoreSession = MemoryStore(session);

let initPromise: Promise<express.Express> | null = null;

async function initApp(): Promise<express.Express> {
  const app = express();
  const httpServer = createServer(app);

  app.set("trust proxy", 1);

  app.use(
    session({
      secret: process.env.SESSION_SECRET || "matrimony-secret-key-2024",
      resave: false,
      saveUninitialized: false,
      proxy: true,
      store: new MemoryStoreSession({ checkPeriod: 86400000 }),
      cookie: {
        secure: true,
        httpOnly: true,
        sameSite: "none",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    })
  );

  app.use(
    express.json({
      limit: "20mb",
      verify: (req: any, _res, buf) => {
        req.rawBody = buf;
      },
    })
  );

  app.use(express.urlencoded({ extended: false, limit: "20mb" }));

  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    if (res.headersSent) return next(err);
    return res.status(status).json({ message });
  });

  return app;
}

export default async function handler(req: any, res: any) {
  if (!initPromise) {
    initPromise = initApp();
  }
  const app = await initPromise;
  return app(req, res);
}
