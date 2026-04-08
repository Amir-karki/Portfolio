import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  Instagram,
  Mail,
  MapPin,
  ExternalLink,
  Moon,
  Sun,
  Search,
  Tag,
  Download,
  FileText,
  X,
  Lock,
  Plus,
  Trash2,
  Pencil,
  Star,
  Loader2,
  Upload,
  Send,
  CheckCircle,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import emailjs from "@emailjs/browser";
import RESUME_CONFIG from "./resume.config.js";

// Use the CDN worker URL matched to the installed pdfjs-dist version
// This avoids Vite module resolution issues with the worker file
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

// ─── Brand icons (inlined SVG — lucide-react deprecated all brand icons) ──────
function LucideGithub({ className }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z"/>
    </svg>
  );
}

function LucideLinkedin({ className }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z"/>
    </svg>
  );
}

// ─── EmailJS config ───────────────────────────────────────────────────────────
// Sign up free at emailjs.com → create a service + template, paste IDs here
const EMAILJS_SERVICE_ID  = "service_216b8hj";   // e.g. "service_abc123"
const EMAILJS_TEMPLATE_ID = "template_woj61mr";  // e.g. "template_xyz789"
const EMAILJS_PUBLIC_KEY  = "xbdHvT--jSGSH3i3g";   // e.g. "abcDEFghiJKL"

// ─── Config ───────────────────────────────────────────────────────────────────
const PROFILE = {
  name: "Amir Karki",
  title: "Data Scientist & ML Engineer",
  subtitle: "I build intelligent systems and turn raw data into clear insights. Currently exploring LLMs, MLOps, and beautiful interfaces.",
  email: "Karkiamir417@gmail.com",
  location: "Vancouver, BC, Canada",
  github_username: "Amir-karki",
  socials: {
    github: "https://github.com/Amir-karki",
    linkedin: "https://www.linkedin.com/in/amirkarki",
    instagram: "https://www.instagram.com/a_for.amir/",
  },
};

const SKILLS = [
  { group: "Languages",      icon: "⌨️", items: ["Python", "JavaScript", "SQL", "Java"], color: "from-violet-500 to-purple-600" },
  { group: "Machine Learning", icon: "🤖", items: ["Scikit-Learn", "Regression", "Classification", "Random Forest", "SVM", "KNN"], color: "from-blue-500 to-cyan-500" },
  { group: "Deep Learning",  icon: "🧠", items: ["TensorFlow", "Keras", "CNNs", "RNNs/LSTM", "Neural Networks"], color: "from-fuchsia-500 to-pink-500" },
  { group: "Data & Analysis", icon: "📊", items: ["NumPy", "Pandas", "EDA", "Feature Engineering", "Excel"], color: "from-emerald-500 to-teal-500" },
  { group: "Visualization",  icon: "📈", items: ["Tableau", "Matplotlib", "Seaborn"], color: "from-orange-500 to-amber-500" },
  { group: "MLOps & Deploy", icon: "🚀", items: ["Docker", "FastAPI", "MLFlow", "CI/CD", "Hugging Face"], color: "from-rose-500 to-red-500" },
  { group: "Databases",      icon: "🗄️", items: ["MySQL", "MongoDB"], color: "from-sky-500 to-indigo-500" },
  { group: "Tools",          icon: "🛠️", items: ["Git", "Jupyter", "VSCode", "Linux"], color: "from-slate-500 to-gray-600" },
];

const LEARNING = ["RAG systems", "AI Agents", "MLOps fundamentals", "LLM fine-tuning"];

const API_BASE = "http://localhost:3001";

// ─── Utils ────────────────────────────────────────────────────────────────────
const cn = (...c) => c.filter(Boolean).join(" ");

const FALLBACK_PROJECTS = [
  { id:"1", title:"OS Processes Scheduling Viz", blurb:"Visualize CPU process execution time across scheduling algorithms with interactive charts.", tags:["Visualization","Matplotlib","Python"], href:"https://os-process-scheduling-simulation.onrender.com/", github:"", featured:false, order:1 },
  { id:"2", title:"Quiz Management System", blurb:"Relational schema for questions, users, and scoring with full CRUD flows and result tracking.", tags:["MySQL","PHP","Database"], href:"https://github.com/Amir-karki/Database", github:"https://github.com/Amir-karki/Database", featured:false, order:2 },
  { id:"3", title:"Superstore Sales Dashboard", blurb:"Interactive Tableau dashboard with 4 KPI cards, ranking, filters, and drill-down analytics on 9,994 orders.", tags:["Tableau","Analytics","Visualization"], href:"https://public.tableau.com/app/profile/amir.karki/viz/TableauDashboard_17318863055700/SuperstoreDashboard?publish=yes", github:"", featured:true, order:3 },
  { id:"4", title:"Digit Classifier (CNN + FastAPI)", blurb:"99% accuracy TensorFlow CNN on MNIST served via FastAPI. Draw or upload digits and get real-time predictions with confidence scores.", tags:["TensorFlow","CNN","FastAPI","MNIST","Computer Vision"], href:"https://huggingface.co/spaces/LeoAmir/digit-classifier", github:"", featured:true, order:4 },
];

// ─── Hooks ────────────────────────────────────────────────────────────────────
function useGitHubRepoCount(username) {
  const [count, setCount] = useState(null);
  useEffect(() => {
    let cancelled = false;
    fetch(`https://api.github.com/users/${username}`, { headers: { Accept: "application/vnd.github+json" } })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (!cancelled && d) setCount(d.public_repos); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [username]);
  return count;
}

function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/projects`);
      if (!res.ok) throw new Error();
      setProjects(await res.json());
    } catch {
      setProjects(FALLBACK_PROJECTS);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { fetchProjects(); }, [fetchProjects]);
  return { projects, loading, refetch: fetchProjects };
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Portfolio() {
  const [theme, setTheme] = useState(() => {
    try {
      const s = localStorage.getItem("theme");
      if (s === "dark" || s === "light") return s;
      return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch { return "dark"; }
  });
  const [query, setQuery] = useState("");
  const [tagFilter, setTagFilter] = useState("All");
  const [showResume, setShowResume] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const repoCount = useGitHubRepoCount(PROFILE.github_username);
  const { projects, loading: projectsLoading, refetch } = useProjects();

  useLayoutEffect(() => {
    try {
      const root = document.documentElement;
      theme === "dark" ? root.classList.add("dark") : root.classList.remove("dark");
      localStorage.setItem("theme", theme);
    } catch {}
  }, [theme]);

  const allTags = useMemo(() => {
    const t = new Set(["All"]);
    projects.filter(Boolean).forEach(p => p?.tags?.forEach(x => t.add(x)));
    return Array.from(t);
  }, [projects]);

  const shownProjects = useMemo(() => {
    let list = projects.filter(Boolean);
    if (tagFilter !== "All") list = list.filter(p => p.tags?.includes(tagFilter));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(p =>
        p.title?.toLowerCase().includes(q) ||
        p.blurb?.toLowerCase().includes(q) ||
        p.tags?.join(" ").toLowerCase().includes(q)
      );
    }
    return list;
  }, [projects, query, tagFilter]);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-neutral-100 selection:bg-violet-500/30">
      <SiteChrome theme={theme} setTheme={setTheme} onResumeClick={() => setShowResume(true)} onAdminClick={() => setShowAdmin(true)} />

      <AnimatePresence>{showResume && <ResumeModal onClose={() => setShowResume(false)} />}</AnimatePresence>
      <AnimatePresence>{showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} onProjectsChanged={refetch} />}</AnimatePresence>

      {/* Hero */}
      <Hero repoCount={repoCount} onResumeClick={() => setShowResume(true)} />

      {/* Projects */}
      <section id="projects" className="relative py-24">
        <div className="container mx-auto px-6 max-w-6xl">
          <SectionLabel>Selected Work</SectionLabel>
          <SectionTitle>Projects</SectionTitle>

          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: 0.2, duration: 0.5 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Search projects…"
                className="w-56 rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-sm outline-none placeholder:text-neutral-600 focus:border-violet-500/50 focus:bg-white/8 focus:ring-1 focus:ring-violet-500/30 transition"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {allTags.map((t, i) => (
                <motion.button key={t}
                  initial={{ opacity: 0, scale: 0.85 }} whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }} transition={{ delay: 0.05 * i }}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setTagFilter(t)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition",
                    tagFilter === t
                      ? "border-violet-500/60 bg-violet-500/20 text-violet-300"
                      : "border-white/10 bg-white/5 text-neutral-400 hover:border-white/20 hover:text-neutral-200"
                  )}
                >
                  <Tag className="h-3 w-3" /> {t}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Cards */}
          {projectsLoading ? (
            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
              {[...Array(4)].map((_, i) => <ProjectSkeleton key={i} />)}
            </div>
          ) : (
            <motion.div
              className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2"
              initial="hidden" whileInView="show" viewport={{ once: true }}
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
            >
              <AnimatePresence mode="popLayout">
                {shownProjects.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
                {shownProjects.length === 0 && (
                  <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-2 py-16 text-center text-neutral-600">
                    No projects match your search.
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      {/* Skills */}
      <section id="skills" className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-950/10 to-transparent pointer-events-none" />
        <div className="container mx-auto px-6 max-w-6xl">
          <SectionLabel>Toolkit</SectionLabel>
          <SectionTitle>Skills & Technologies</SectionTitle>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SKILLS.map((g, i) => <SkillCard key={g.group} skill={g} index={i} />)}
          </div>

          {/* Currently learning */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-8 rounded-2xl border border-white/8 bg-white/3 p-6 backdrop-blur"
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">🌱</span>
              <h3 className="text-sm font-semibold text-neutral-200">Currently Exploring</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {LEARNING.map((x, i) => (
                <motion.span key={x}
                  initial={{ opacity: 0, scale: 0.85 }} whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }} transition={{ delay: 0.1 * i }}
                  whileHover={{ scale: 1.08 }}
                  className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400"
                >
                  {x}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-24">
        <div className="container mx-auto px-6 max-w-5xl">
          <SectionLabel>Say Hello</SectionLabel>
          <SectionTitle>Get In Touch</SectionTitle>
          <p className="mt-4 max-w-xl text-neutral-400 text-sm leading-relaxed">
            Whether you have a project in mind, a question, or just want to connect — my inbox is always open.
          </p>
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-5">
            {/* Info panel */}
            <div className="lg:col-span-2 space-y-4">
              {[
                { icon: Mail, label: "Email", value: PROFILE.email, href: `mailto:${PROFILE.email}` },
                { icon: LucideGithub, label: "GitHub", value: "Amir-karki", href: PROFILE.socials.github },
                { icon: LucideLinkedin, label: "LinkedIn", value: "Amir Karki", href: PROFILE.socials.linkedin },
              ].map(({ icon: Icon, label, value, href }) => (
                <motion.a key={label} href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noreferrer" : undefined}
                  initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} whileHover={{ x: 4 }}
                  className="flex items-center gap-4 rounded-2xl border border-white/8 bg-white/3 p-4 transition hover:border-violet-500/30 hover:bg-violet-500/5 group"
                >
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/15 text-violet-400 group-hover:bg-violet-500/25 transition">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-600">{label}</p>
                    <p className="text-sm text-neutral-200">{value}</p>
                  </div>
                </motion.a>
              ))}
            </div>
            {/* Contact form */}
            <div className="lg:col-span-3">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/6 py-10">
        <div className="container mx-auto px-6 max-w-6xl flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <p className="text-sm text-neutral-600">© {new Date().getFullYear()} {PROFILE.name}</p>
          <div className="flex items-center gap-5">
            {[
              { href: PROFILE.socials.github, icon: LucideGithub, label: "GitHub" },
              { href: PROFILE.socials.linkedin, icon: LucideLinkedin, label: "LinkedIn" },
              { href: PROFILE.socials.instagram, icon: Instagram, label: "Instagram" },
            ].map(({ href, icon: Icon, label }) => (
              <motion.a key={label} href={href} target="_blank" rel="noreferrer"
                whileHover={{ y: -2 }} className="text-neutral-600 hover:text-neutral-300 transition"
              >
                <Icon className="h-4 w-4" />
                <span className="sr-only">{label}</span>
              </motion.a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero({ repoCount, onResumeClick }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 400], [0, 80]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  return (
    <section id="home" className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background orbs */}
      <div className="pointer-events-none absolute inset-0">
        <motion.div style={{ y }} className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/15 blur-[120px]" />
          <div className="absolute top-1/3 right-1/4 h-[400px] w-[400px] rounded-full bg-fuchsia-600/10 blur-[100px]" />
          <div className="absolute bottom-1/4 left-1/2 h-[300px] w-[300px] -translate-x-1/2 rounded-full bg-sky-600/10 blur-[80px]" />
        </motion.div>
        {/* Grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:72px_72px]" />
      </div>

      <motion.div style={{ opacity }} className="container mx-auto px-6 max-w-6xl pt-24 pb-16 relative z-10">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/15 px-4 py-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300 mb-8"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-violet-500 dark:bg-violet-400 animate-pulse" />
          Open to Data / ML Internship opportunities — Summer 2026
        </motion.div>

        {/* Name */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.8 }}
          className="text-5xl font-bold leading-tight sm:text-6xl md:text-7xl lg:text-8xl"
        >
          <span className="block text-neutral-100">Hi, I'm</span>
          <span className="block bg-gradient-to-r from-violet-400 via-fuchsia-400 to-sky-400 bg-clip-text text-transparent">
            Amir Karki
          </span>
        </motion.h1>

        {/* Title */}
        <motion.p
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-6 text-xl font-medium text-neutral-300 sm:text-2xl"
        >
          {PROFILE.title}
        </motion.p>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.6 }}
          className="mt-4 max-w-2xl text-base text-neutral-500 leading-relaxed"
        >
          {PROFILE.subtitle}
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <motion.a
            href="#contact"
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 hover:bg-violet-500 transition"
          >
            <Mail className="h-4 w-4" /> Get in touch
          </motion.a>
          <motion.button
            onClick={onResumeClick}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-neutral-200 hover:border-violet-500/40 hover:bg-violet-500/10 transition"
          >
            <FileText className="h-4 w-4" /> View Resume
          </motion.button>
          <motion.a
            href={PROFILE.socials.github} target="_blank" rel="noreferrer"
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/3 px-5 py-3 text-sm text-neutral-400 hover:text-neutral-200 hover:border-white/20 transition"
          >
            <LucideGithub className="h-4 w-4" />
          </motion.a>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.6 }}
          className="mt-16 flex flex-wrap gap-8"
        >
          {[
            { label: "Public repos", value: repoCount !== null ? String(repoCount) : "…", loading: repoCount === null },
            { label: "Projects shipped", value: "10+" },
          ].map(({ label, value, loading }) => (
            <div key={label} className="flex flex-col">
              <span className="flex items-center gap-2 text-3xl font-bold text-neutral-100">
                {value}
                {loading && <Loader2 className="h-5 w-5 animate-spin text-neutral-600" />}
              </span>
              <span className="mt-1 text-xs text-neutral-600 uppercase tracking-widest">{label}</span>
            </div>
          ))}
        </motion.div>

        {/* Location + scroll hint */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-12 flex items-center justify-between"
        >
          <p className="inline-flex items-center gap-1.5 text-xs text-neutral-600">
            <MapPin className="h-3.5 w-3.5" /> {PROFILE.location}
          </p>
          <motion.div animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
            <ChevronDown className="h-4 w-4 text-neutral-700" />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}

// ─── Skill card ───────────────────────────────────────────────────────────────
function SkillCard({ skill, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }} transition={{ delay: index * 0.07, duration: 0.5 }}
      whileHover={{ y: -4, scale: 1.02 }}
      className="group relative rounded-2xl border border-white/8 bg-white/3 p-5 overflow-hidden backdrop-blur transition-all duration-300 hover:border-white/15"
    >
      {/* Subtle gradient tint on hover — low opacity so text stays readable */}
      <div className={cn("absolute inset-0 opacity-0 group-hover:opacity-[0.07] transition-opacity duration-500 bg-gradient-to-br pointer-events-none", skill.color)} />

      {/* Icon + title */}
      <div className="flex items-center gap-3 mb-4">
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-lg shrink-0", skill.color)}>
          {skill.icon}
        </div>
        <h3 className="text-sm font-semibold text-neutral-200">{skill.group}</h3>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5">
        {skill.items.map((item, i) => (
          <motion.span key={item}
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
            viewport={{ once: true }} transition={{ delay: index * 0.05 + i * 0.04 }}
            className="rounded-lg border border-white/8 bg-white/5 px-2.5 py-1 text-[11px] text-neutral-400 hover:text-neutral-200 hover:border-white/15 transition cursor-default"
          >
            {item}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Project card ─────────────────────────────────────────────────────────────
const PALETTES = [
  "from-violet-500 to-purple-600",
  "from-sky-500 to-cyan-500",
  "from-fuchsia-500 to-pink-500",
  "from-emerald-500 to-teal-500",
  "from-orange-500 to-amber-500",
  "from-rose-500 to-red-500",
];

function ProjectCard({ project: p, index }) {
  const palette = PALETTES[index % PALETTES.length];
  const num = String(index + 1).padStart(2, "0");
  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0 } }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      layout exit={{ opacity: 0, scale: 0.93 }}
      className="group relative"
    >
      {/* Glow on hover */}
      <div className={cn("absolute -inset-px rounded-2xl bg-gradient-to-br opacity-0 group-hover:opacity-30 blur-sm transition-all duration-500", palette)} />

      <a
        href={p.href} target={p.href?.startsWith("http") ? "_blank" : undefined}
        rel={p.href?.startsWith("http") ? "noreferrer" : undefined}
        className="relative flex h-full flex-col rounded-2xl border border-white/8 bg-[#0e0e16] p-6 transition-all duration-300 group-hover:border-white/15 group-hover:bg-[#11111a]"
      >
        {/* Top row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white", palette)}>
              {num}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-neutral-100">{p.title}</h3>
                {p.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-400 border border-amber-500/20">
                    <Star className="h-2.5 w-2.5 fill-current" /> Featured
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {p.github && (
              <motion.a href={p.github} target="_blank" rel="noreferrer"
                onClick={e => e.stopPropagation()}
                whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
                className="grid h-7 w-7 place-items-center rounded-lg text-neutral-600 hover:text-neutral-300 hover:bg-white/8 transition"
              >
                <LucideGithub className="h-3.5 w-3.5" />
              </motion.a>
            )}
            <motion.div whileHover={{ rotate: 45, scale: 1.2 }} transition={{ duration: 0.2 }}
              className="grid h-7 w-7 place-items-center rounded-lg text-neutral-600 group-hover:text-neutral-400 transition"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </motion.div>
          </div>
        </div>

        {/* Divider */}
        <div className={cn("mt-4 h-px bg-gradient-to-r opacity-20 group-hover:opacity-40 transition-opacity", palette)} />

        {/* Description */}
        <p className="mt-4 flex-1 text-sm leading-relaxed text-neutral-500 group-hover:text-neutral-400 transition-colors">
          {p.blurb}
        </p>

        {/* Tags */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {p.tags?.map(t => (
            <span key={t} className="rounded-lg border border-white/8 bg-white/4 px-2.5 py-1 text-[11px] text-neutral-500">
              {t}
            </span>
          ))}
        </div>
      </a>
    </motion.div>
  );
}

function ProjectSkeleton() {
  return (
    <div className="rounded-2xl border border-white/6 bg-[#0e0e16] p-6 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-xl bg-white/8 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-3/5 rounded-full bg-white/8" />
        </div>
      </div>
      <div className="mt-4 h-px bg-white/6" />
      <div className="mt-4 space-y-2">
        <div className="h-3 w-full rounded-full bg-white/6" />
        <div className="h-3 w-4/5 rounded-full bg-white/6" />
        <div className="h-3 w-3/5 rounded-full bg-white/6" />
      </div>
      <div className="mt-5 flex gap-2">
        {[...Array(3)].map((_, i) => <div key={i} className="h-6 w-16 rounded-lg bg-white/6" />)}
      </div>
    </div>
  );
}

// ─── Contact form ─────────────────────────────────────────────────────────────
function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState(null); // null | "sending" | "ok" | "error"
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");

    // If EmailJS isn't configured yet, fall back to mailto: so it always works
    const isConfigured =
      !EMAILJS_SERVICE_ID.startsWith("YOUR_") &&
      !EMAILJS_TEMPLATE_ID.startsWith("YOUR_") &&
      !EMAILJS_PUBLIC_KEY.startsWith("YOUR_");

    if (!isConfigured) {
      const subject = encodeURIComponent(`Portfolio message from ${form.name}`);
      const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`);
      window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
      setStatus("ok");
      setForm({ name: "", email: "", message: "" });
      return;
    }

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        { from_name: form.name, from_email: form.email, message: form.message },
        { publicKey: EMAILJS_PUBLIC_KEY }
      );
      setStatus("ok");
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      setStatus("error");
      setErrorMsg("Failed to send — please email me directly at " + PROFILE.email);
      console.error("EmailJS error:", err);
    }
  }

  if (status === "ok") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="flex h-full min-h-[320px] flex-col items-center justify-center gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-8 text-center"
      >
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
          <CheckCircle className="h-12 w-12 text-emerald-400" />
        </motion.div>
        <h3 className="text-lg font-semibold text-neutral-100">Message sent!</h3>
        <p className="text-sm text-neutral-500">Thanks for reaching out. I'll get back to you soon.</p>
        <button onClick={() => setStatus(null)}
          className="mt-2 rounded-xl border border-white/10 px-5 py-2 text-sm text-neutral-400 hover:text-neutral-200 hover:border-white/20 transition"
        >
          Send another
        </button>
      </motion.div>
    );
  }

  return (
    <motion.form onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }} transition={{ duration: 0.5 }}
      className="rounded-2xl border border-white/8 bg-white/3 p-6 space-y-4 backdrop-blur"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-neutral-500">Name</label>
          <input
            required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="Your name"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-neutral-100 outline-none placeholder:text-neutral-700 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 transition"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-neutral-500">Email</label>
          <input
            required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            placeholder="your@email.com"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-neutral-100 outline-none placeholder:text-neutral-700 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 transition"
          />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-neutral-500">Message</label>
        <textarea
          required rows={5} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
          placeholder="What's on your mind?"
          className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-neutral-100 outline-none placeholder:text-neutral-700 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 transition"
        />
      </div>

      {status === "error" && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-400"
        >
          <AlertCircle className="h-4 w-4 shrink-0" /> {errorMsg}
        </motion.div>
      )}

      <motion.button type="submit" disabled={status === "sending"}
        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 hover:bg-violet-500 disabled:opacity-60 transition"
      >
        {status === "sending"
          ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</>
          : <><Send className="h-4 w-4" /> Send Message</>}
      </motion.button>
    </motion.form>
  );
}

// ─── Resume modal ─────────────────────────────────────────────────────────────
function ResumeModal({ onClose }) {
  const [numPages, setNumPages] = useState(null);
  const [pdfError, setPdfError] = useState(false);
  const containerRef = useRef(null);
  const [pageWidth, setPageWidth] = useState(680);

  useEffect(() => {
    function measure() {
      if (containerRef.current) setPageWidth(containerRef.current.clientWidth - 32);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const pdfUrl = `${RESUME_CONFIG.file}?v=${Date.now()}`;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 24 }} transition={{ duration: 0.3 }}
        onClick={e => e.stopPropagation()}
        className="relative z-10 flex w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0e0e16] shadow-2xl"
        style={{ maxHeight: "92vh" }}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/8 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold text-neutral-100">{RESUME_CONFIG.displayName}</p>
              {numPages && <p className="text-xs text-neutral-600">{numPages} page{numPages > 1 ? "s" : ""}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <motion.a href={RESUME_CONFIG.file} download={RESUME_CONFIG.downloadFilename}
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 transition"
            >
              <Download className="h-4 w-4" /> Download
            </motion.a>
            <motion.button onClick={onClose}
              whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 text-neutral-500 hover:bg-white/8 transition"
            >
              <X className="h-4 w-4" />
            </motion.button>
          </div>
        </div>

        {/* PDF viewer */}
        <div ref={containerRef} className="flex-1 overflow-y-auto bg-neutral-950 px-4 py-4">
          {pdfError ? (
            <div className="flex h-64 flex-col items-center justify-center gap-4 text-neutral-600">
              <FileText className="h-12 w-12 opacity-30" />
              <p className="text-sm">Could not render PDF preview.</p>
              <a href={RESUME_CONFIG.file} download={RESUME_CONFIG.downloadFilename}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-500 transition"
              >
                <Download className="h-4 w-4" /> Download instead
              </a>
            </div>
          ) : (
            <Document file={pdfUrl}
              onLoadSuccess={({ numPages }) => setNumPages(numPages)}
              onLoadError={() => setPdfError(true)}
              loading={<div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-neutral-700" /></div>}
              className="flex flex-col items-center gap-3"
            >
              {numPages && Array.from({ length: numPages }, (_, i) => (
                <motion.div key={i + 1}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="overflow-hidden rounded-xl shadow-xl"
                >
                  <Page pageNumber={i + 1} width={Math.min(pageWidth, 760)} renderTextLayer renderAnnotationLayer />
                </motion.div>
              ))}
            </Document>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Admin panel ──────────────────────────────────────────────────────────────
function AdminPanel({ onClose, onProjectsChanged }) {
  const [password, setPassword]       = useState("");
  const [authed, setAuthed]           = useState(false);
  const [authError, setAuthError]     = useState("");
  const [projects, setProjects]       = useState([]);
  const [loading, setLoading]         = useState(false);
  const [form, setForm]               = useState(emptyForm());
  const [editingId, setEditingId]     = useState(null);
  const [msg, setMsg]                 = useState(null);
  const [resumeFile, setResumeFile]   = useState(null);
  const [resumeUploading, setResumeUploading] = useState(false);
  const resumeInputRef                = useRef(null);

  function emptyForm() {
    return { title: "", blurb: "", tags: "", href: "", github: "", featured: false, order: "" };
  }

  async function handleAuth(e) {
    e.preventDefault();
    setLoading(true); setAuthError("");
    try {
      const res = await fetch(`${API_BASE}/api/projects`, { headers: { "x-admin-password": password } });
      if (res.status === 401) { setAuthError("Wrong password."); return; }
      setProjects(await res.json());
      setAuthed(true);
    } catch {
      setAuthError("Could not reach the backend. Is npm run server:dev running?");
    } finally { setLoading(false); }
  }

  async function refreshProjects() {
    const data = await fetch(`${API_BASE}/api/projects`).then(r => r.json());
    setProjects(data);
    onProjectsChanged();
  }

  function flash(text, ok = true) {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3500);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    const payload = { ...form, tags: form.tags.split(",").map(t => t.trim()).filter(Boolean), order: form.order ? Number(form.order) : undefined };
    try {
      const url = editingId ? `${API_BASE}/api/admin/projects/${editingId}` : `${API_BASE}/api/admin/projects`;
      const res = await fetch(url, { method: editingId ? "PUT" : "POST", headers: { "Content-Type": "application/json", "x-admin-password": password }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error(await res.text());
      flash(editingId ? "Project updated!" : "Project added!");
      setForm(emptyForm()); setEditingId(null);
      await refreshProjects();
    } catch (err) { flash(err.message || "Error saving.", false); }
    finally { setLoading(false); }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this project?")) return;
    try {
      const res = await fetch(`${API_BASE}/api/admin/projects/${id}`, { method: "DELETE", headers: { "x-admin-password": password } });
      if (!res.ok) throw new Error();
      flash("Deleted.");
      await refreshProjects();
    } catch { flash("Delete failed.", false); }
  }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({ title: p.title, blurb: p.blurb, tags: p.tags.join(", "), href: p.href, github: p.github, featured: p.featured, order: String(p.order) });
  }

  async function handleResumeUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setResumeFile(file);
    setResumeUploading(true);
    const fd = new FormData();
    fd.append("resume", file);
    try {
      const res = await fetch(`${API_BASE}/api/admin/resume`, { method: "POST", headers: { "x-admin-password": password }, body: fd });
      if (!res.ok) throw new Error((await res.json()).error || "Upload failed");
      flash("Resume uploaded successfully!");
    } catch (err) { flash(err.message || "Upload failed.", false); }
    finally {
      setResumeUploading(false);
      if (resumeInputRef.current) resumeInputRef.current.value = "";
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 32, scale: 0.92 }} transition={{ duration: 0.3 }}
        onClick={e => e.stopPropagation()}
        className="relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-[#0e0e16] shadow-2xl"
        style={{ maxHeight: "90vh" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/8 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 text-white">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold text-neutral-100">Project Admin</p>
              <p className="text-xs text-neutral-600">Manage portfolio content</p>
            </div>
          </div>
          <motion.button onClick={onClose} whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }}
            className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 text-neutral-500 hover:bg-white/8 transition"
          >
            <X className="h-4 w-4" />
          </motion.button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5" style={{ maxHeight: "calc(90vh - 80px)" }}>
          {!authed ? (
            <form onSubmit={handleAuth} className="space-y-4">
              <p className="text-sm text-neutral-500">Enter your admin password to continue.</p>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Admin password" autoFocus
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-neutral-100 outline-none placeholder:text-neutral-700 focus:border-rose-500/40 focus:ring-1 focus:ring-rose-500/20 transition"
              />
              {authError && <p className="text-sm text-rose-400">{authError}</p>}
              <button type="submit" disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-60 transition"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />} Unlock
              </button>
            </form>
          ) : (
            <>
              {msg && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                  className={cn("rounded-xl px-4 py-3 text-sm border",
                    msg.ok ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
                           : "border-rose-500/25 bg-rose-500/10 text-rose-400"
                  )}
                >
                  {msg.text}
                </motion.div>
              )}

              {/* Resume upload */}
              <div className="rounded-2xl border border-white/8 bg-white/3 p-5">
                <h3 className="text-sm font-semibold text-neutral-200 mb-1">Resume</h3>
                <p className="text-xs text-neutral-600 mb-4">Upload a new PDF to replace the live resume instantly.</p>
                <input ref={resumeInputRef} type="file" accept="application/pdf" id="resume-upload" onChange={handleResumeUpload} className="hidden" />
                <label htmlFor="resume-upload"
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed px-5 py-3 text-sm transition",
                    resumeUploading
                      ? "border-white/10 text-neutral-600 cursor-not-allowed"
                      : "border-violet-500/30 text-violet-400 hover:border-violet-500/60 hover:bg-violet-500/8"
                  )}
                >
                  {resumeUploading ? <><Loader2 className="h-4 w-4 animate-spin" /> Uploading…</> : <><Upload className="h-4 w-4" /> Choose PDF</>}
                </label>
                {resumeFile && !resumeUploading && (
                  <p className="mt-2 text-xs text-neutral-600 truncate">{resumeFile.name}</p>
                )}
              </div>

              {/* Add/edit form */}
              <div className="rounded-2xl border border-white/8 bg-white/3 p-5">
                <h3 className="text-sm font-semibold text-neutral-200 mb-4">{editingId ? "Edit Project" : "Add New Project"}</h3>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <AdminField label="Title *" value={form.title} onChange={v => setForm(f => ({ ...f, title: v }))} placeholder="Project title" />
                  <AdminField label="Description *" value={form.blurb} onChange={v => setForm(f => ({ ...f, blurb: v }))} placeholder="Short description" multiline />
                  <AdminField label="Tags (comma-separated)" value={form.tags} onChange={v => setForm(f => ({ ...f, tags: v }))} placeholder="Python, ML, FastAPI" />
                  <AdminField label="Live URL" value={form.href} onChange={v => setForm(f => ({ ...f, href: v }))} placeholder="https://..." />
                  <AdminField label="GitHub URL" value={form.github} onChange={v => setForm(f => ({ ...f, github: v }))} placeholder="https://github.com/..." />
                  <AdminField label="Order" value={form.order} onChange={v => setForm(f => ({ ...f, order: v }))} placeholder="1" type="number" />
                  <label className="flex items-center gap-2 text-sm text-neutral-400 cursor-pointer">
                    <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} className="rounded accent-violet-500" />
                    Mark as Featured
                  </label>
                  <div className="flex gap-2 pt-1">
                    <button type="submit" disabled={loading}
                      className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-60 transition"
                    >
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                      {editingId ? "Save Changes" : "Add Project"}
                    </button>
                    {editingId && (
                      <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm()); }}
                        className="rounded-xl border border-white/10 px-4 py-2 text-sm text-neutral-400 hover:bg-white/6 transition"
                      >Cancel</button>
                    )}
                  </div>
                </form>
              </div>

              {/* Project list */}
              <div>
                <h3 className="text-sm font-semibold text-neutral-200 mb-3">Current Projects</h3>
                <div className="space-y-2">
                  {[...projects].sort((a, b) => a.order - b.order).map(p => (
                    <div key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/3 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-neutral-200">{p.title}</p>
                        <p className="text-xs text-neutral-600">Order: {p.order} {p.featured && "· ⭐ Featured"}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => startEdit(p)}
                          className="grid h-8 w-8 place-items-center rounded-lg text-neutral-600 hover:bg-white/8 hover:text-neutral-200 transition"
                        ><Pencil className="h-3.5 w-3.5" /></motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => handleDelete(p.id)}
                          className="grid h-8 w-8 place-items-center rounded-lg text-neutral-600 hover:bg-rose-500/15 hover:text-rose-400 transition"
                        ><Trash2 className="h-3.5 w-3.5" /></motion.button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function AdminField({ label, value, onChange, placeholder, multiline, type = "text" }) {
  const base = "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-neutral-100 outline-none placeholder:text-neutral-700 focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition";
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-neutral-600">{label}</label>
      {multiline
        ? <textarea rows={3} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={base} />
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={base} />}
    </div>
  );
}

// ─── Nav ─────────────────────────────────────────────────────────────────────
function SiteChrome({ theme, setTheme, onResumeClick, onAdminClick }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const nav = [
    { href: "#home", label: "Home" },
    { href: "#projects", label: "Projects" },
    { href: "#skills", label: "Skills" },
    { href: "#contact", label: "Contact" },
  ];

  return (
    <motion.header
      initial={{ y: -80 }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}
      className={cn(
        "fixed top-0 left-0 right-0 z-40 transition-all duration-300",
        scrolled
          ? theme === "dark"
            ? "border-b border-white/6 bg-[#0a0a0f]/95 backdrop-blur-xl"
            : "border-b border-black/8 bg-white/95 backdrop-blur-xl shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="container mx-auto flex items-center justify-between px-6 py-4 max-w-6xl">
        {/* Logo */}
        <motion.a href="#home" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/25"
          aria-label="Home"
        >
          {/* Neural / data science icon */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
            <circle cx="12" cy="5"  r="1.5"/>
            <circle cx="5"  cy="19" r="1.5"/>
            <circle cx="19" cy="19" r="1.5"/>
            <line x1="12" y1="6.5"  x2="5.7"  y2="17.5"/>
            <line x1="12" y1="6.5"  x2="18.3" y2="17.5"/>
            <line x1="6.8" y1="18.5" x2="17.2" y2="18.5"/>
            <circle cx="9"  cy="12" r="1"/>
            <circle cx="15" cy="12" r="1"/>
            <line x1="9.8"  y1="11.4" x2="14.2" y2="11.4"/>
          </svg>
        </motion.a>

        {/* Nav links */}
        {/* 3 states: light+unscrolled (dark text on light bg), scrolled (always dark navbar → light text), dark+unscrolled (light text on dark bg) */}
        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((n, i) => (
            <motion.a key={n.href} href={n.href}
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200",
                theme === "light"
                  ? "text-neutral-600 hover:text-violet-700 hover:bg-violet-100/80"
                  : "text-neutral-100 hover:text-white hover:bg-white/12"
              )}
            >
              {n.label}
            </motion.a>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <motion.button onClick={onResumeClick} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className={cn(
              "hidden items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition md:inline-flex",
              theme === "light"
                ? "border-violet-400/50 bg-violet-50 text-violet-600 hover:bg-violet-100"
                : "border-violet-500/30 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20"
            )}
          >
            <FileText className="h-3.5 w-3.5" /> Resume
          </motion.button>

          {/* Subtle admin lock */}
          <motion.button onClick={onAdminClick} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            title="Admin" aria-label="Admin"
            className={cn(
              "grid h-9 w-9 place-items-center rounded-xl border transition",
              theme === "light"
                ? "border-black/10 text-neutral-500 hover:text-neutral-800 hover:bg-black/6"
                : "border-white/15 text-neutral-300 hover:text-white hover:bg-white/12"
            )}
          >
            <Lock className="h-3.5 w-3.5" />
          </motion.button>

          {/* Theme toggle */}
          <motion.button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-xl border transition",
              theme === "light"
                ? "border-black/10 text-neutral-500 hover:text-neutral-800 hover:bg-black/6"
                : "border-white/15 text-neutral-300 hover:text-white hover:bg-white/12"
            )}
            aria-label="Toggle theme"
          >
            <motion.div key={theme} initial={{ rotate: -180, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </motion.div>
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
}

// ─── Shared components ────────────────────────────────────────────────────────
function SectionLabel({ children }) {
  return (
    <motion.p initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }} transition={{ duration: 0.5 }}
      className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-500"
    >{children}</motion.p>
  );
}

function SectionTitle({ children }) {
  return (
    <motion.h2 initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.6 }}
      className="mt-3 text-3xl font-bold text-neutral-100 md:text-4xl"
    >{children}</motion.h2>
  );
}
