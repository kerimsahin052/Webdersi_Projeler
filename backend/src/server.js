import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  console.error("Baglanamadi: JWT_SECRET tanimli degil");
  process.exit(1);
}

if (!process.env.JWT_EXPIRES_IN) {
  console.error("Baglanamadi: JWT_EXPIRES_IN tanimli degil");
  process.exit(1);
}

try {
  await connectDatabase();

  app.listen(PORT, () => {
    console.log(`API: http://localhost:${PORT}`);
  });
} catch (err) {
  console.error(`Baglanamadi: ${err.message}`);
  process.exit(1);
}
