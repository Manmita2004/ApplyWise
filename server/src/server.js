import "dotenv/config";
import app from "./app.js";
import { connectToDatabase } from "./config/database.js";

const port = Number(process.env.PORT ?? 5000);

async function startServer() {
  if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET must be set in the environment.");
  }

  await connectToDatabase();
  app.listen(port, () => {
    console.log(`ApplyWise API listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error("Unable to start the API server:", error.message);
  process.exitCode = 1;
});
