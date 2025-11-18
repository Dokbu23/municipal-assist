import express from "express";
import path from "path";
import session from "express-session";
import router from "./routes/index.js";
import fs from "fs";
import hbs from "hbs";
import { fileURLToPath } from "url";
import { dirname } from "path";

// --- Basic Setup ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "public")));
app.use(
  session({
    secret: "xianfire-secret-key",
    resave: false,
    saveUninitialized: false,
  })
);

// --- Helpers ---
hbs.registerHelper("if_eq", function (a, b, opts) {
  return a == b ? opts.fn(this) : opts.inverse(this);
});

// --- Register partials synchronously (views/partials/*.xian -> {{name}}) ---
const partialsDir = path.join(__dirname, "views/partials");
try {
  const files = fs.readdirSync(partialsDir);
  const registered = [];
  files
    .filter((f) => f.endsWith(".xian"))
    .forEach((file) => {
      const name = path.basename(file, ".xian");
      const full = path.join(partialsDir, file);
      const src = fs.readFileSync(full, "utf8");
      hbs.registerPartial(name, src);
      registered.push(name);
    });
  console.log("✅ Partials loaded:", registered);
} catch (e) {
  console.error("❌ Could not read partials:", e.message);
}

// --- View Engine: .xian with layout wrapping + {{partial}} support ---
app.engine("xian", async (filePath, options, callback) => {
  try {
    const viewsDir = path.join(__dirname, "views");

    // Make partials resolve from /views (so partials work inside layouts too)
    const originalPartialsDir = hbs.partialsDir;
    hbs.partialsDir = viewsDir;

    // Convert {{header}} to {{> header}} for any registered partial name
    const toHandlebarsIncludes = (src) => {
      const names = Object.keys(hbs.handlebars.partials || {});
      if (!names.length) return src;
      const re = new RegExp(`\\{\\{\\s*(${names.join("|")})\\s*\\}\\}`, "g");
      return src.replace(re, "{{> $1 }}");
    };

    // 1) Render the view (e.g., views/login.xian)
    const viewSrc = fs.readFileSync(filePath, "utf8");
    const viewTpl = hbs.handlebars.compile(toHandlebarsIncludes(viewSrc));
    const viewHtml = viewTpl(options);

    // 2) If layout specified, wrap the view inside {{{body}}}
    let html = viewHtml;
    if (options.layout) {
      const rel = options.layout.endsWith(".xian")
        ? options.layout
        : `${options.layout}.xian`;
      const layoutPath = path.join(viewsDir, rel);

      if (fs.existsSync(layoutPath)) {
        let layoutSrc = fs.readFileSync(layoutPath, "utf8");
        layoutSrc = toHandlebarsIncludes(layoutSrc); // support {{header}} / {{footer}}
        const layoutTpl = hbs.handlebars.compile(layoutSrc);
        html = layoutTpl({ ...options, body: viewHtml });
      } else {
        console.warn("⚠️ Layout not found:", layoutPath);
      }
    }

    hbs.partialsDir = originalPartialsDir;
    callback(null, html);
  } catch (err) {
    callback(err);
  }
});

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "xian");

// --- Routes ---
app.use("/", router);

// --- Server Start ---
export default app;

if (!process.env.ELECTRON) {
  app.listen(PORT, () =>
    console.log(`🔥 XianFire running at http://localhost:${PORT}`)
  );
}
