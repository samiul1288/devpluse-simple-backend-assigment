import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

if (!process.env.CONNECTIONSTRING) {
  throw new Error("❌ CONNECTIONSTRING is missing in .env");
}

if (!process.env.JWT_SECRET) {
  throw new Error("❌ JWT_SECRET is missing in .env");
}

if (!process.env.JWT_REFRESH_SECRET) {
  throw new Error("❌ JWT_REFRESH_SECRET is missing in .env");
}

const config = {
  connection_string: process.env.CONNECTIONSTRING,
  port: process.env.PORT ? Number(process.env.PORT) : 3000,
  secret: process.env.JWT_SECRET,
  refresh_secret: process.env.JWT_REFRESH_SECRET,
};
console.log("DB URL =>", config.connection_string);
export default config;
