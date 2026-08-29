import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// API: Health check
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", engine: "voiceover-studio", time: new Date().toISOString() });
});

// Start Server with Vite
async function startServer() {
  // Static assets with caching for fast mobile loading
  app.use('/voiceover', express.static(path.join(process.cwd(), "public", "voiceover"), {
    maxAge: '7d',
    immutable: true
  }));

  app.use('/sfx', express.static(path.join(process.cwd(), "public", "sfx"), {
    maxAge: '7d',
    immutable: true
  }));

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath, { maxAge: '1d' }));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Werewolf Moderator Server running on http://localhost:${PORT}`);
  });
}

startServer();
