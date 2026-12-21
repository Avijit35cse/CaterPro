import express, { type Request, type Response } from "express";

const app = express();
const port = Number(process.env.PORT ?? 5000);

app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    service: "CaterPro API",
  });
});

app.listen(port, () => {
  console.log(`CaterPro API listening on port ${port}`);
});
