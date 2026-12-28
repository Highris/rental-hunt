const express = require("express");
const helmet = require("helmet");
const { generalLimiter } = require("./middleware/rateLimit.middleware");
const cors = require("cors");
const prisma = require("./config/prisma");
const authRoutes = require("./routes/auth.routes");
const propertiesRoutes = require("./routes/properties.routes");
const messagesRoutes = require("./routes/messages.routes");
const bookingsRoutes = require("./routes/bookings.routes");
const favoritesRoutes = require("./routes/favorites.routes");
const ownerRoutes = require("./routes/owner.routes");
const path = require("path");
const uploadsRoutes = require("./routes/uploads.routes");
const adminRoutes = require("./routes/admin.routes");
const directionsRoutes = require("./routes/directions.routes");
const app = express();
// Behind a host like Render or Railway, this makes rate limits see the
// real visitor instead of the host's own address.
app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.use("/api", generalLimiter);
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "Database connection failed" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/properties", propertiesRoutes);
app.use("/api/bookings", bookingsRoutes);
app.use("/api/favorites", favoritesRoutes);
app.use("/api/owner", ownerRoutes);
app.use("/api/messages", messagesRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/directions", directionsRoutes);
// Makes uploaded files viewable at http://localhost:4000/uploads/<file>
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/uploads", uploadsRoutes);


app.use((req, res) => res.status(404).json({ message: "Not found" }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

module.exports = app;