require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const connectDB = require("./utils/db");
const session = require("express-session");
const helmet = require("helmet");

const { RedisStore } = require("connect-redis");
const redisClient = require("./utils/redis");
const { allowRoles } = require("./middlewares/authMiddleware");
const registerRoutes = require("./routes/registerRoute.js");
const authRoutes = require("./routes/authRoute.js");
const enquiryRoutes = require("./routes/enquiryRoute.js");
const changePasswordRoute = require("./routes/forgotPasswordRoute.js");
const coursesRoutes = require("./routes/coursesRoutes.js");
const usersData = require('./routes/users.routes.js');
const adminUsersRoutes = require('./routes/adminUsers.route.js');
const deleteSession = require('./routes/deleteSession.js');
const app = express();
const PORT = process.env.PORT || 3000;
connectDB();

let redisConnectionPromise;
async function ensureRedisConnected() {
  if (redisClient.isReady) return;

  if (!redisConnectionPromise) {
    redisConnectionPromise = redisClient.connect().catch((error) => {
      redisConnectionPromise = null;
      throw error;
    });
  }
  await redisConnectionPromise;
}

const redisStore = new RedisStore({
  client: redisClient,
  prefix: "edunest:sessions:",
  ttl: 60 * 60 * 24 * 3,
});
app.use(cors({
    origin: "https://www.edunest.dev",
    credentials: true
}));
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "https://cdn.jsdelivr.net"],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://cdn.jsdelivr.net",
          "https://cdnjs.cloudflare.com",
          "https://fonts.googleapis.com",
        ],
        fontSrc: [
          "'self'",
          "https://cdn.jsdelivr.net",
          "https://cdnjs.cloudflare.com",
          "https://use.fontawesome.com",
          "https://fonts.gstatic.com",
          "data:",
        ],
        imgSrc: ["'self'", "data:", "blob:", "https:"],
        connectSrc: ["'self'", "https://cdn.jsdelivr.net"],
      },
    },
  }),
);

app.set("trust proxy", 1);
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use(async(req, res, next) => {
  try {
    await ensureRedisConnected();
    next();
  } catch (error) {
    console.error("Redis unavailable:", error.message);
    
    res.status(503).json({
      success: false,
      message: "Session service temporarily unavailable",
    });
  }
});

app.use(
  session({
    store: redisStore,
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 3,
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
    },
  }),
);
app.use("/api/v1",deleteSession);
app.use("/api/courses", coursesRoutes);
app.use("/api/v1", registerRoutes);
app.use("/api/v1", authRoutes);
app.use("/api/v1", changePasswordRoute);
app.use("/", enquiryRoutes);
app.use("/api/v1", usersData);
app.use("/api/v1", adminUsersRoutes);

app.get("/admin/users", allowRoles("admin"), (req, res) => {
    res.sendFile(path.join(__dirname, "views", "adminUsers.html"));
});

app.get("/admin/dashboard", allowRoles("admin"), (req, res) => {
  res.sendFile(path.join(__dirname, "views", "admin.html"));
});

app.get("/user/dashboard", allowRoles("user"), (req, res) => {
  res.sendFile(path.join(__dirname, "views", "users.html"));
});

app.get("/faculty/dashboard", allowRoles("faculty"), (req, res) => {
  res.sendFile(path.join(__dirname, "views", "faculty.html"));
});

app.get(["/", "/index.html"], (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

app.get("/admin/courses", allowRoles("admin"), (req, res) => {
  res.sendFile(path.join(__dirname, "views", "adminCourses.html"));
});

app.get(["/about", "/about.html"], (req, res) => {
  res.sendFile(path.join(__dirname, "views", "about.html"));
});

app.get(["/contact", "/contact.html"], (req, res) => {
  res.sendFile(path.join(__dirname, "views", "contact.html"));
});

app.get(["/signin", "/signin.html"], (req, res) => {
  res.sendFile(path.join(__dirname, "views", "signin.html"));
});

app.get("/forgot.html", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "forgot.html"));
});

app.get("/OTP.html", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "OTP.html"));
});

app.get(["/signup", "/signup.html"], (req, res) => {
  res.sendFile(path.join(__dirname, "views", "signup.html"));
});

app.use((req, res) => {
  res.status(404).send("<h1>HTTP ERROR 404</h1>");
});

module.exports = app;
if (require.main === module) {
  app.listen(PORT, ()=>{
    console.log(`Server running on http://localhost:${PORT}`);
  });
}