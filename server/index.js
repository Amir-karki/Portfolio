import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import crypto from "crypto";

// ─── Load .env from repo root ─────────────────────────────────────────────────
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const require = createRequire(import.meta.url);
const dotenv = require("dotenv");
dotenv.config({ path: path.join(ROOT, ".env") });

import express from "express";
import cors from "cors";
import multer from "multer";
import nodemailer from "nodemailer";

// ─── Config ───────────────────────────────────────────────────────────────────
// Strip surrounding quotes that some dotenv interceptors leave in
function stripQuotes(s) {
  if (!s) return s;
  return s.replace(/^["']|["']$/g, "");
}

const ADMIN_PASSWORD = stripQuotes(process.env.ADMIN_PASSWORD) || "changeme123";
const PROJECTS_FILE  = path.join(__dirname, "projects.json");
const RESUME_DIR     = path.join(ROOT, "public");
const RESUME_FILE    = path.join(RESUME_DIR, "resume.pdf");

// Email config — set these in .env:
// EMAIL_USER=your.gmail@gmail.com
// EMAIL_PASS=your-app-password   (Gmail App Password, NOT your account password)
// CONTACT_TO=amirkarki107@gmail.com
const EMAIL_USER   = stripQuotes(process.env.EMAIL_USER)   || "";
const EMAIL_PASS   = stripQuotes(process.env.EMAIL_PASS)   || "";
const CONTACT_TO   = stripQuotes(process.env.CONTACT_TO)   || "amirkarki107@gmail.com";

const app = express();

app.use(cors({
  origin: (origin, cb) => {
    // Allow all localhost origins (any port) and requests with no origin (Postman/curl)
    if (!origin || /^https?:\/\/localhost(:\d+)?$/.test(origin)) return cb(null, true);
    cb(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
}));
app.use(express.json());

// ─── Multer — PDF upload only, max 10 MB ─────────────────────────────────────
const resumeStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, RESUME_DIR),
  filename:    (_req, _file, cb) => cb(null, "resume.pdf"),
});
const resumeUpload = multer({
  storage: resumeStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (file.mimetype === "application/pdf") return cb(null, true);
    cb(new Error("Only PDF files are allowed."));
  },
});

// ─── Nodemailer transporter ───────────────────────────────────────────────────
function makeTransporter() {
  if (!EMAIL_USER || !EMAIL_PASS) return null;
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
  });
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function readProjects() {
  return JSON.parse(fs.readFileSync(PROJECTS_FILE, "utf-8"));
}
function writeProjects(data) {
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(data, null, 2), "utf-8");
}
function timingSafeCompare(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, Buffer.alloc(bufA.length));
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

// ─── Auth middleware ──────────────────────────────────────────────────────────
function requireAuth(req, res, next) {
  const auth = stripQuotes(req.headers["x-admin-password"] || "");
  if (!auth || !timingSafeCompare(auth, ADMIN_PASSWORD)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.json({ status: "ok", message: "Portfolio API is running." });
});

// ─── Public: projects ─────────────────────────────────────────────────────────
app.get("/api/projects", (_req, res) => {
  const projects = readProjects().sort((a, b) => a.order - b.order);
  res.json(projects);
});

// ─── Public: resume meta ──────────────────────────────────────────────────────
app.get("/api/resume/meta", (_req, res) => {
  if (!fs.existsSync(RESUME_FILE)) {
    return res.status(404).json({ error: "No resume uploaded yet." });
  }
  const stat = fs.statSync(RESUME_FILE);
  res.json({ file: "/resume.pdf", updatedAt: stat.mtime.toISOString() });
});

// ─── Public: contact form → email ────────────────────────────────────────────
app.post("/api/contact", async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: "name, email, and message are required." });
  }
  // Basic email format check
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Invalid email address." });
  }

  const transporter = makeTransporter();

  if (!transporter) {
    // If email isn't configured yet, just log and return success so the form works
    console.log("\n📬 Contact form submission (email not configured):");
    console.log(`  From: ${name} <${email}>`);
    console.log(`  Message: ${message}\n`);
    return res.json({ ok: true, note: "Logged to console — configure EMAIL_USER/EMAIL_PASS to send real emails." });
  }

  try {
    await transporter.sendMail({
      from: `"Portfolio Contact" <${EMAIL_USER}>`,
      replyTo: `"${name}" <${email}>`,
      to: CONTACT_TO,
      subject: `Portfolio message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto">
          <h2 style="color:#1a1a1a">New message from your portfolio</h2>
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px 0;color:#555;font-weight:600;width:80px">Name</td><td style="padding:8px 0">${name}</td></tr>
            <tr><td style="padding:8px 0;color:#555;font-weight:600">Email</td><td style="padding:8px 0"><a href="mailto:${email}">${email}</a></td></tr>
          </table>
          <div style="margin-top:16px;padding:16px;background:#f5f5f5;border-radius:8px;white-space:pre-wrap">${message}</div>
        </div>
      `,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("Email send error:", err.message);
    res.status(500).json({ error: "Failed to send email. Please try again later." });
  }
});

// ─── Admin: projects CRUD ─────────────────────────────────────────────────────
app.post("/api/admin/projects", requireAuth, (req, res) => {
  const { title, blurb, tags, href, github, featured, order } = req.body;
  if (!title || !blurb) return res.status(400).json({ error: "title and blurb are required" });
  const projects = readProjects();
  const newProject = {
    id: crypto.randomUUID(),
    title, blurb,
    tags:     Array.isArray(tags) ? tags : [],
    href:     href     || "",
    github:   github   || "",
    featured: Boolean(featured),
    order:    order ?? projects.length + 1,
  };
  projects.push(newProject);
  writeProjects(projects);
  res.status(201).json(newProject);
});

app.put("/api/admin/projects/:id", requireAuth, (req, res) => {
  const projects = readProjects();
  const idx = projects.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  projects[idx] = { ...projects[idx], ...req.body, id: req.params.id };
  writeProjects(projects);
  res.json(projects[idx]);
});

app.delete("/api/admin/projects/:id", requireAuth, (req, res) => {
  let projects = readProjects();
  const before = projects.length;
  projects = projects.filter((p) => p.id !== req.params.id);
  if (projects.length === before) return res.status(404).json({ error: "Not found" });
  writeProjects(projects);
  res.json({ ok: true });
});

// ─── Admin: resume upload ─────────────────────────────────────────────────────
app.post(
  "/api/admin/resume",
  requireAuth,
  (req, res, next) => {
    resumeUpload.single("resume")(req, res, (err) => {
      if (err) return res.status(400).json({ error: err.message });
      next();
    });
  },
  (_req, res) => {
    res.json({ ok: true, file: "/resume.pdf", message: "Resume uploaded successfully." });
  }
);

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n  Portfolio API  →  http://localhost:${PORT}`);
  console.log(`  Auth password : ${ADMIN_PASSWORD !== "changeme123" ? "✓ loaded from .env" : "⚠ using default"}`);
  console.log(`  Email sending : ${EMAIL_USER ? `✓ via ${EMAIL_USER}` : "⚠ not configured (add EMAIL_USER + EMAIL_PASS to .env)"}\n`);
});
