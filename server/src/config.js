export const config = {
  port: Number(process.env.PORT || 3000),
  // Render o'zi RENDER_EXTERNAL_URL beradi, shuning uchun APP_ORIGIN majburiy emas
  appOrigin: process.env.APP_ORIGIN || process.env.RENDER_EXTERNAL_URL || "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET || "dev-secret-faqat-ishlab-chiqish-uchun",
  databaseUrl: process.env.DATABASE_URL,
  isProd: process.env.NODE_ENV === "production",
  pyodideVersion: "314.0.8",
};
