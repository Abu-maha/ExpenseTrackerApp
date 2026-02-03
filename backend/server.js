require("dotenv").config({ path: __dirname + "/../.env" });

const { createServer } = require("http");
const app = require("./src/app");

const PORT = process.env.PORT || 3000;

const server = createServer(app);

server.listen(PORT, () => {
  const db = process.env.SUPABASE_URL ? "configured" : "not configured";
  console.log(`Server running at http://localhost:${PORT} (Supabase: ${db})`);
});

