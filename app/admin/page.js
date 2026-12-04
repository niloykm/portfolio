"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Lock,
  ArrowRight,
  LayoutDashboard,
  Plus,
  Edit2,
  Trash2,
  Globe,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Eye,
  Info,
} from "lucide-react";
import Link from "next/link";

const EMPTY_PROJECT_FORM = {
  title: "",
  description: "Web App",
  bgImageName: "handsOn",
  bgImage: "",
  url: "",
  github: "",
};

const EMPTY_SERVICE_FORM = {
  iconName: "fe_icon",
  title: "",
  description: "",
};

const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
const isCloudinaryConfigured = Boolean(
  CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET
);

function slugifyTitle(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Portfolio state
  const [portfolioData, setPortfolioData] = useState(null);
  const [activeTab, setActiveTab] = useState("projects");
  const [statusMessage, setStatusMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageUploadLoading, setImageUploadLoading] = useState(false);

  // Edit / Add Item States
  const [editingId, setEditingId] = useState(null);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE_FORM);

  const showStatus = useCallback((type, text) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 5000);
  }, []);

  const fetchPortfolio = useCallback(async () => {
    const res = await fetch("/api/portfolio");
    if (res.ok) {
      const data = await res.json();
      setPortfolioData(data);
    } else {
      throw new Error("Failed to load portfolio data.");
    }
  }, []);

  // Verify authentication and load portfolio data on mount
  useEffect(() => {
    let active = true;

    async function initializeAdmin() {
      try {
        const [sessionRes, portfolioRes] = await Promise.all([
          fetch("/api/admin/session", { cache: "no-store" }),
          fetch("/api/portfolio"),
        ]);

        if (!active) return;

        if (sessionRes.ok) {
          const session = await sessionRes.json();
          setIsAuthenticated(Boolean(session.authenticated));
          setIsReadOnly(Boolean(session.readOnly));
        }

        if (portfolioRes.ok) {
          const data = await portfolioRes.json();
          setPortfolioData(data);
        } else {
          showStatus("error", "Failed to load portfolio database.");
        }
      } catch {
        if (active) {
          showStatus("error", "Failed to initialize admin session.");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    initializeAdmin();
    return () => {
      active = false;
    };
  }, [showStatus]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        setIsAuthenticated(true);
        setPassword("");
        try {
          await fetchPortfolio();
        } catch {
          showStatus("error", "Failed to refresh portfolio data.");
        }
        showStatus("success", "Authenticated successfully.");
      } else {
        setLoginError(data.error || "Authentication failed.");
      }
    } catch {
      setLoginError("Failed to reach auth gateway.");
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/admin/logout", { method: "POST" });
      if (!res.ok) {
        showStatus("error", "Logout failed.");
        return;
      }
      setIsAuthenticated(false);
      setPassword("");
      showStatus("info", "Logged out successfully.");
    } catch {
      showStatus("error", "Logout failed.");
    }
  };

  const resetForms = () => {
    setEditingId(null);
    setProjectForm(EMPTY_PROJECT_FORM);
    setServiceForm(EMPTY_SERVICE_FORM);
  };

  const handleSavePortfolio = async (updatedData) => {
    if (isReadOnly) {
      showStatus(
        "error",
        "Production deployment is read-only. Update data/projects.ts and data/portfolio-data.json in local dev or via git."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });
      const data = await res.json();
      if (res.ok) {
        setPortfolioData(data.data || updatedData);
        showStatus("success", "Portfolio database compiled and saved successfully.");
        resetForms();
      } else if (res.status === 401) {
        setIsAuthenticated(false);
        showStatus("error", "Session expired. Please re-authenticate.");
      } else {
        showStatus("error", data.error || "Save execution failed.");
      }
    } catch {
      showStatus("error", "Server communication link interrupted.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // CRUD: Projects
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isCloudinaryConfigured) {
      showStatus(
        "error",
        "Cloudinary upload is not configured in environment variables."
      );
      return;
    }

    setImageUploadLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );
      if (res.ok) {
        const data = await res.json();
        setProjectForm((prev) => ({
          ...prev,
          bgImage: data.secure_url,
          bgImageName: "",
        }));
        showStatus("success", "Image uploaded successfully to Cloudinary.");
      } else {
        const errData = await res.json();
        showStatus(
          "error",
          errData.error?.message || "Cloudinary upload failed. Check credentials."
        );
      }
    } catch {
      showStatus("error", "Network connection to Cloudinary failed.");
    } finally {
      setImageUploadLoading(false);
    }
  };

  const handleAddProject = (e) => {
    e.preventDefault();
    if (!projectForm.title.trim()) return;
    const id = Date.now().toString();
    const slug = slugifyTitle(projectForm.title) || id;
    const newProject = {
      id,
      slug,
      title: projectForm.title.trim(),
      tagline: projectForm.description.trim(),
      category: projectForm.description.trim(),
      filterCategory: "Consumer & Utilities",
      liveUrl: projectForm.url.trim(),
      url: projectForm.url.trim(),
      github: projectForm.github.trim(),
      techStack: [],
      architectureHighlights: [],
      highlights: [],
      image: projectForm.bgImage.trim(),
      bgImage: projectForm.bgImage.trim(),
      bgImageName: projectForm.bgImageName,
      featured: false,
      description: projectForm.description.trim(),
      longDescription: projectForm.description.trim(),
      teardown: {
        problemSolved: "",
        architecture: "",
        performanceChallenges: "",
      },
    };
    const updated = {
      ...portfolioData,
      workData: [...(portfolioData?.workData || []), newProject],
    };
    handleSavePortfolio(updated);
  };

  const handleEditProject = (item) => {
    setEditingId(item.id);
    setProjectForm({
      title: item.title || "",
      description: item.description || "Web App",
      bgImageName: item.bgImageName || "",
      bgImage:
        item.bgImage ||
        (typeof item.image === "string" && item.image.startsWith("http")
          ? item.image
          : ""),
      url: item.url || item.liveUrl || "",
      github: item.github || "",
    });
  };

  const handleUpdateProject = (e) => {
    e.preventDefault();
    if (!projectForm.title.trim()) return;
    const updatedWork = (portfolioData?.workData || []).map((p) =>
      p.id === editingId
        ? {
            ...p,
            id: editingId,
            title: projectForm.title.trim(),
            description: projectForm.description.trim(),
            bgImageName: projectForm.bgImageName,
            bgImage: projectForm.bgImage.trim(),
            image: projectForm.bgImage.trim() || p.image || "",
            url: projectForm.url.trim(),
            liveUrl: projectForm.url.trim() || p.liveUrl || "",
            github: projectForm.github.trim(),
          }
        : p
    );
    const updated = { ...portfolioData, workData: updatedWork };
    handleSavePortfolio(updated);
  };

  const handleDeleteProject = (id) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    const updatedWork = (portfolioData?.workData || []).filter((p) => p.id !== id);
    const updated = { ...portfolioData, workData: updatedWork };
    handleSavePortfolio(updated);
  };

  // CRUD: Services
  const handleAddService = (e) => {
    e.preventDefault();
    if (!serviceForm.title.trim()) return;
    const newService = {
      iconName: serviceForm.iconName,
      title: serviceForm.title.trim(),
      description: serviceForm.description.trim(),
      id: Date.now().toString(),
    };
    const updated = {
      ...portfolioData,
      serviceData: [...(portfolioData?.serviceData || []), newService],
    };
    handleSavePortfolio(updated);
  };

  const handleEditService = (item) => {
    setEditingId(item.id);
    setServiceForm({
      iconName: item.iconName || "fe_icon",
      title: item.title || "",
      description: item.description || "",
    });
  };

  const handleUpdateService = (e) => {
    e.preventDefault();
    if (!serviceForm.title.trim()) return;
    const updatedServices = (portfolioData?.serviceData || []).map((s) =>
      s.id === editingId
        ? {
            ...s,
            id: editingId,
            iconName: serviceForm.iconName,
            title: serviceForm.title.trim(),
            description: serviceForm.description.trim(),
          }
        : s
    );
    const updated = { ...portfolioData, serviceData: updatedServices };
    handleSavePortfolio(updated);
  };

  const handleDeleteService = (id) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    const updatedServices = (portfolioData?.serviceData || []).filter(
      (s) => s.id !== id
    );
    const updated = { ...portfolioData, serviceData: updatedServices };
    handleSavePortfolio(updated);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 flex items-center justify-center px-6">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-zinc-300 dark:border-zinc-800 border-t-emerald-500 rounded-full animate-spin mx-auto" />
          <p className="text-zinc-600 dark:text-zinc-400 font-mono tracking-wider text-xs uppercase">
            Verifying Admin Session...
          </p>
        </div>
      </div>
    );
  }

  // --- LOGIN PANEL ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 flex items-center justify-center px-6 structural-grid">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono text-zinc-600 dark:text-zinc-400 hover:text-emerald-700 dark:hover:text-emerald-400 mb-6 transition-colors duration-150"
          >
            <ArrowRight className="w-3.5 h-3.5 rotate-180" />
            <span>Return to Portfolio</span>
          </Link>

          <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 shadow-sm">
            <div className="mb-6 pb-5 border-b border-zinc-200 dark:border-zinc-800">
              <div className="inline-flex p-2.5 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-emerald-700 dark:text-emerald-400 mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
                Portfolio Admin Gateway
              </h1>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 font-mono mt-1 uppercase tracking-wider">
                Authentication Required
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-mono text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-2"
                >
                  Access Key
                </label>
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  required
                  autoComplete="current-password"
                  className="w-full px-3.5 py-2.5 min-h-[40px] bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-md text-sm text-zinc-900 dark:text-zinc-100 font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                />
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 rounded-md flex items-center gap-2 text-rose-700 dark:text-rose-400 text-xs font-mono"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 min-h-[40px] bg-zinc-950 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-950 font-mono text-xs font-semibold rounded-md flex items-center justify-center gap-2 transition-colors duration-150 group"
              >
                <span>Authenticate</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-150" />
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // --- MAIN CRUD DASHBOARD ---
  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 structural-grid">
      {/* Header bar */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-[#09090b]/95 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-md bg-zinc-100 dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 text-emerald-700 dark:text-emerald-400 flex-shrink-0">
              <LayoutDashboard className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold tracking-tight text-sm sm:text-base text-zinc-950 dark:text-zinc-50 truncate">
                Portfolio Control Panel
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    isReadOnly ? "bg-amber-500" : "bg-emerald-500"
                  }`}
                />
                <p
                  className={`text-xs font-mono uppercase tracking-wider truncate ${
                    isReadOnly
                      ? "text-amber-700 dark:text-amber-400"
                      : "text-emerald-700 dark:text-emerald-400"
                  }`}
                >
                  {isReadOnly ? "Read-Only Production Mode" : "Local Sync Active"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            <Link
              href="/"
              className="px-3.5 py-2 min-h-[40px] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 bg-white dark:bg-[#111114] text-xs font-mono font-semibold text-zinc-800 dark:text-zinc-200 rounded-md transition-colors duration-150 inline-flex items-center gap-2"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-2 min-h-[40px] border border-zinc-200 dark:border-zinc-800 hover:border-rose-500/60 bg-white dark:bg-[#111114] text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md transition-colors duration-150 inline-flex items-center justify-center"
              title="Logout session"
              aria-label="Logout session"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Status Toast */}
      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 max-w-sm"
        >
          <div
            className={`px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 border bg-white dark:bg-[#111114] ${
              statusMessage.type === "success"
                ? "text-emerald-700 dark:text-emerald-400 border-emerald-500/40"
                : statusMessage.type === "error"
                ? "text-rose-700 dark:text-rose-400 border-rose-500/40"
                : "text-zinc-800 dark:text-zinc-200 border-zinc-300 dark:border-zinc-700"
            }`}
          >
            {statusMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : statusMessage.type === "error" ? (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            ) : (
              <Info className="w-4 h-4 flex-shrink-0" />
            )}
            <p className="text-xs font-mono font-medium">{statusMessage.text}</p>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {isReadOnly && (
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-800/60 p-4 flex items-start gap-3 text-xs font-mono text-amber-900 dark:text-amber-300">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Production deployment uses a read-only filesystem.
              </p>
              <p className="mt-1 text-amber-800 dark:text-amber-400">
                Write operations are disabled in this environment. Edit{" "}
                <code>data/projects.ts</code> and{" "}
                <code>data/portfolio-data.json</code> in local development and
                deploy via git.
              </p>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Navigation Sidebar */}
          <aside className="lg:col-span-3">
            <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-4">
              <h2 className="text-xs font-mono text-zinc-600 dark:text-zinc-400 uppercase tracking-wider font-semibold mb-3">
                Portfolio Datasets
              </h2>
              <nav className="space-y-1.5" aria-label="Admin datasets">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("projects");
                    resetForms();
                  }}
                  className={`w-full px-3.5 py-2.5 min-h-[40px] rounded-md font-mono text-xs font-semibold flex items-center justify-between transition-colors duration-150 border ${
                    activeTab === "projects"
                      ? "bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 border-zinc-950 dark:border-zinc-100"
                      : "bg-transparent border-transparent text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  }`}
                >
                  <span>Projects (Work)</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-mono tabular-nums">
                    {portfolioData?.workData?.length || 0}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("services");
                    resetForms();
                  }}
                  className={`w-full px-3.5 py-2.5 min-h-[40px] rounded-md font-mono text-xs font-semibold flex items-center justify-between transition-colors duration-150 border ${
                    activeTab === "services"
                      ? "bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 border-zinc-950 dark:border-zinc-100"
                      : "bg-transparent border-transparent text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  }`}
                >
                  <span>Services</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-mono tabular-nums">
                    {portfolioData?.serviceData?.length || 0}
                  </span>
                </button>
              </nav>
            </div>
          </aside>

          {/* Action Panel and Table list */}
          <div className="lg:col-span-9">
            {/* TAB 1: PROJECTS */}
            {activeTab === "projects" && (
              <div className="grid md:grid-cols-12 gap-6 items-start">
                {/* Form Block */}
                <div className="md:col-span-5">
                  <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 space-y-5">
                    <div className="flex items-center gap-2 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <h3 className="font-bold text-zinc-950 dark:text-zinc-50 text-sm font-mono uppercase tracking-wider">
                        {editingId ? "Edit Project" : "Create Project"}
                      </h3>
                    </div>

                    <form
                      onSubmit={
                        editingId ? handleUpdateProject : handleAddProject
                      }
                      className="space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="project-title"
                          className="block text-xs font-mono text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5"
                        >
                          Project Title
                        </label>
                        <input
                          id="project-title"
                          type="text"
                          value={projectForm.title}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              title: e.target.value,
                            })
                          }
                          placeholder="e.g. Finance Dashboard"
                          required
                          className="w-full px-3 py-2 min-h-[40px] bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-md text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="project-description"
                          className="block text-xs font-mono text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5"
                        >
                          Tag / Short Description
                        </label>
                        <input
                          id="project-description"
                          type="text"
                          value={projectForm.description}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              description: e.target.value,
                            })
                          }
                          placeholder="e.g. Web App, SaaS Platform"
                          required
                          className="w-full px-3 py-2 min-h-[40px] bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-md text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="project-bg-asset"
                          className="block text-xs font-mono text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5"
                        >
                          Image Asset Source
                        </label>
                        <select
                          id="project-bg-asset"
                          value={projectForm.bgImageName}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              bgImageName: e.target.value,
                              bgImage: "",
                            })
                          }
                          disabled={!!projectForm.bgImage}
                          className="w-full px-3 py-2 min-h-[40px] bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-md text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 cursor-pointer disabled:opacity-50"
                        >
                          <option value="">-- Choose local asset fallback --</option>
                          <option value="handsOn">handsOn (Event Management)</option>
                          <option value="newcare">newcare (Appointment)</option>
                          <option value="ndemy1">ndemy1 (Ndemy LMS)</option>
                          <option value="nqr">nqr (QR Generator)</option>
                          <option value="nrl">nrl (Url Shortener)</option>
                          <option value="nobot">nobot (AI Chatbot)</option>
                          <option value="niloyinventory">
                            niloyinventory (Inventory)
                          </option>
                        </select>

                        <div className="relative my-3 flex items-center justify-center">
                          <div className="border-t border-zinc-200 dark:border-zinc-800 w-full" />
                          <span className="bg-white dark:bg-[#111114] px-2.5 text-xs font-mono text-zinc-500 dark:text-zinc-400 uppercase -ml-px">
                            OR
                          </span>
                        </div>

                        {isCloudinaryConfigured ? (
                          <div className="border border-dashed border-zinc-300 dark:border-zinc-700 rounded-md p-4 text-center hover:border-emerald-500/60 transition-colors cursor-pointer relative bg-zinc-50 dark:bg-[#09090b]">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              disabled={imageUploadLoading}
                              aria-label="Upload custom project image to Cloudinary"
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            {imageUploadLoading ? (
                              <div className="text-xs text-emerald-700 dark:text-emerald-400 font-mono uppercase">
                                Uploading to Cloudinary...
                              </div>
                            ) : projectForm.bgImage ? (
                              <div className="space-y-2">
                                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-mono font-semibold">
                                  Cloudinary image attached
                                </p>
                                <p className="text-xs text-zinc-600 dark:text-zinc-400 truncate max-w-[220px] mx-auto">
                                  {projectForm.bgImage}
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setProjectForm({
                                      ...projectForm,
                                      bgImage: "",
                                      bgImageName: "handsOn",
                                    })
                                  }
                                  className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-mono uppercase z-10 relative"
                                >
                                  Remove image
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-1 text-zinc-600 dark:text-zinc-400">
                                <p className="text-xs font-medium">
                                  Upload custom project image
                                </p>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                                  Uploads to Cloudinary
                                </p>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="border border-zinc-200 dark:border-zinc-800 rounded-md p-3 bg-zinc-50 dark:bg-[#09090b] text-xs font-mono text-zinc-600 dark:text-zinc-400">
                            Cloudinary uploads disabled (set{" "}
                            <code>NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code> and{" "}
                            <code>NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET</code>).
                          </div>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="project-url"
                          className="block text-xs font-mono text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5"
                        >
                          Live Demo Link
                        </label>
                        <input
                          id="project-url"
                          type="url"
                          value={projectForm.url}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              url: e.target.value,
                            })
                          }
                          placeholder="https://example.com"
                          className="w-full px-3 py-2 min-h-[40px] bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-md text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="project-github"
                          className="block text-xs font-mono text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5"
                        >
                          GitHub Repository Link
                        </label>
                        <input
                          id="project-github"
                          type="url"
                          value={projectForm.github}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              github: e.target.value,
                            })
                          }
                          placeholder="https://github.com/niloykm/..."
                          className="w-full px-3 py-2 min-h-[40px] bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-md text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        />
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          type="submit"
                          disabled={isSubmitting || isReadOnly}
                          className="flex-1 py-2.5 px-4 min-h-[40px] bg-zinc-950 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-950 font-mono text-xs font-semibold rounded-md transition-colors duration-150 flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>
                            {editingId ? "Save Changes" : "Add Project"}
                          </span>
                        </button>
                        {editingId && (
                          <button
                            type="button"
                            onClick={resetForms}
                            className="px-3.5 py-2.5 min-h-[40px] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 text-zinc-700 dark:text-zinc-300 font-mono text-xs font-semibold rounded-md transition-colors duration-150"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </form>
                  </div>
                </div>

                {/* Data Table List Block */}
                <div className="md:col-span-7">
                  <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6">
                    <h3 className="font-bold text-zinc-950 dark:text-zinc-50 text-sm font-mono uppercase tracking-wider pb-3 mb-4 border-b border-zinc-200 dark:border-zinc-800">
                      Projects List
                    </h3>

                    <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                      {portfolioData?.workData?.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 rounded-md flex items-center justify-between gap-4 transition-colors duration-150"
                        >
                          <div className="min-w-0">
                            <h4 className="font-bold text-zinc-950 dark:text-zinc-50 text-sm truncate">
                              {item.title}
                            </h4>
                            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-zinc-600 dark:text-zinc-400 font-mono">
                              <span className="truncate max-w-[240px]">
                                {item.description}
                              </span>
                              <span>•</span>
                              <span>
                                {item.bgImageName ||
                                  item.image ||
                                  "Cloudinary Image"}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            {(item.url || item.liveUrl) && (
                              <a
                                href={item.url || item.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-emerald-700 dark:hover:text-emerald-400 rounded-md transition-colors"
                                title="Open live URL"
                                aria-label={`Open live URL for ${item.title}`}
                              >
                                <Globe className="w-4 h-4" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => handleEditProject(item)}
                              className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 rounded-md transition-colors"
                              title="Edit project"
                              aria-label={`Edit ${item.title}`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(item.id)}
                              disabled={isReadOnly}
                              className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                              title="Delete project"
                              aria-label={`Delete ${item.title}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {(!portfolioData?.workData ||
                        portfolioData.workData.length === 0) && (
                        <p className="text-zinc-600 dark:text-zinc-400 text-xs font-mono uppercase text-center py-8">
                          No project entries in database.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: SERVICES */}
            {activeTab === "services" && (
              <div className="grid md:grid-cols-12 gap-6 items-start">
                {/* Form Block */}
                <div className="md:col-span-5">
                  <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 space-y-5">
                    <div className="flex items-center gap-2 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <h3 className="font-bold text-zinc-950 dark:text-zinc-50 text-sm font-mono uppercase tracking-wider">
                        {editingId ? "Edit Service" : "Create Service"}
                      </h3>
                    </div>

                    <form
                      onSubmit={
                        editingId ? handleUpdateService : handleAddService
                      }
                      className="space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="service-title"
                          className="block text-xs font-mono text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5"
                        >
                          Service Title
                        </label>
                        <input
                          id="service-title"
                          type="text"
                          value={serviceForm.title}
                          onChange={(e) =>
                            setServiceForm({
                              ...serviceForm,
                              title: e.target.value,
                            })
                          }
                          placeholder="e.g. Backend Architecture"
                          required
                          className="w-full px-3 py-2 min-h-[40px] bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-md text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="service-icon"
                          className="block text-xs font-mono text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5"
                        >
                          Icon Asset Key
                        </label>
                        <select
                          id="service-icon"
                          value={serviceForm.iconName}
                          onChange={(e) =>
                            setServiceForm({
                              ...serviceForm,
                              iconName: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 min-h-[40px] bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-md text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 cursor-pointer"
                        >
                          <option value="fe_icon">fe_icon (Frontend)</option>
                          <option value="be_icon">be_icon (Backend)</option>
                          <option value="api_icon">
                            api_icon (API Development)
                          </option>
                          <option value="fs_icon">fs_icon (Full Stack)</option>
                          <option value="web_icon">web_icon (Web Icon)</option>
                          <option value="mobile_icon">
                            mobile_icon (Mobile Icon)
                          </option>
                          <option value="ui_icon">ui_icon (UI UX Design)</option>
                          <option value="graphics_icon">
                            graphics_icon (Graphics)
                          </option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="service-description"
                          className="block text-xs font-mono text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5"
                        >
                          Description
                        </label>
                        <textarea
                          id="service-description"
                          value={serviceForm.description}
                          onChange={(e) =>
                            setServiceForm({
                              ...serviceForm,
                              description: e.target.value,
                            })
                          }
                          placeholder="Short overview of the service details..."
                          required
                          rows={4}
                          className="w-full px-3 py-2 bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-md text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 resize-none"
                        />
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          type="submit"
                          disabled={isSubmitting || isReadOnly}
                          className="flex-1 py-2.5 px-4 min-h-[40px] bg-zinc-950 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-950 font-mono text-xs font-semibold rounded-md transition-colors duration-150 flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>
                            {editingId ? "Save Changes" : "Add Service"}
                          </span>
                        </button>
                        {editingId && (
                          <button
                            type="button"
                            onClick={resetForms}
                            className="px-3.5 py-2.5 min-h-[40px] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 text-zinc-700 dark:text-zinc-300 font-mono text-xs font-semibold rounded-md transition-colors duration-150"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </form>
                  </div>
                </div>

                {/* Data Table List Block */}
                <div className="md:col-span-7">
                  <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6">
                    <h3 className="font-bold text-zinc-950 dark:text-zinc-50 text-sm font-mono uppercase tracking-wider pb-3 mb-4 border-b border-zinc-200 dark:border-zinc-800">
                      Services List
                    </h3>

                    <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                      {portfolioData?.serviceData?.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 rounded-md flex items-start justify-between gap-4 transition-colors duration-150"
                        >
                          <div className="min-w-0">
                            <h4 className="font-bold text-zinc-950 dark:text-zinc-50 text-sm truncate">
                              {item.title}
                            </h4>
                            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mt-1">
                              {item.description}
                            </p>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono uppercase mt-2 block">
                              {item.iconName}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditService(item)}
                              className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 rounded-md transition-colors"
                              title="Edit service"
                              aria-label={`Edit ${item.title}`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteService(item.id)}
                              disabled={isReadOnly}
                              className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                              title="Delete service"
                              aria-label={`Delete ${item.title}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {(!portfolioData?.serviceData ||
                        portfolioData.serviceData.length === 0) && (
                        <p className="text-zinc-600 dark:text-zinc-400 text-xs font-mono uppercase text-center py-8">
                          No service entries in database.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
