import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, Search, Folder, Star, Sparkles, FolderOpen } from "lucide-react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../../firebase.js";
import { login } from "../features/login.js";
import { setUserData } from "../redux/userSlice.js";
import {
  setProjects,
  setIsCreateModalOpen,
  setSearchTerm,
} from "../redux/projectSlice.js";
import { getProjects } from "../features/project.js";

import NavBar from "../components/NavBar.jsx";
import SideBar from "../components/SideBar.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import CreateProjectModal from "../components/CreateProjectModal.jsx";

function Dashboard() {
  const dispatch = useDispatch();
  const [loadingLogin, setLoadingLogin] = useState(false);

  const { userData, loading } = useSelector((state) => state.user);
  const { projects, activeTab, searchTerm } = useSelector(
    (state) => state.projects
  );

  // Fetch projects from backend API when user is logged in
  useEffect(() => {
    const fetchProjectsData = async () => {
      if (!userData) {
        dispatch(setProjects([]));
        return;
      }

      try {
        const data = await getProjects();
        if (Array.isArray(data)) {
          dispatch(setProjects(data));
        }
      } catch (err) {
        console.error("Failed to fetch projects:", err);
      }
    };

    fetchProjectsData();
  }, [userData, dispatch]);

  const handleLogin = async () => {
    setLoadingLogin(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      const data = await login(token);
      dispatch(setUserData(data));
    } catch (err) {
      console.log("Login error:", err);
    } finally {
      setLoadingLogin(false);
    }
  };

  // While checking existing session on initial load, show ambient loader to prevent login flash
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0c10] flex items-center justify-center p-4 antialiased selection:bg-zinc-800 selection:text-white relative overflow-hidden">
        <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-transparent pointer-events-none" />
        <div className="relative flex flex-col items-center gap-4 z-10">
          <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 rounded-[22px] flex items-center justify-center shadow-lg shadow-indigo-500/30 animate-pulse">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <div className="w-5 h-5 border-2 border-indigo-500/30 border-t-indigo-400 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  // If user is not logged in, show Google Sign-In login page
  if (!userData) {
    return (
      <div className="min-h-screen bg-[#0b0c10] flex items-center justify-center p-4 antialiased selection:bg-zinc-800 selection:text-white relative overflow-hidden">
        {/* Ambient background lighting */}
        <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-transparent pointer-events-none" />

        {/* Sign In Card */}
        <div className="relative w-full max-w-[420px] bg-[#16161a] border border-white/[0.08] rounded-[28px] p-8 sm:p-10 shadow-2xl shadow-black/90 flex flex-col items-center text-center backdrop-blur-md">
          {/* AI Logo Badge */}
          <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 rounded-[22px] flex items-center justify-center shadow-lg shadow-indigo-500/25 mb-6">
            <Sparkles className="w-8 h-8 text-white" />
          </div>

          {/* Heading */}
          <h1 className="text-white text-xl sm:text-[22px] font-semibold tracking-tight">
            Welcome to VertexAI
          </h1>

          {/* Subtitle */}
          <p className="text-[#8e8e96] text-sm font-normal mt-2 leading-relaxed max-w-[300px]">
            Sign in to access your projects and continue building.
          </p>

          {/* Continue with Google Action Button */}
          <button
            type="button"
            onClick={handleLogin}
            disabled={loadingLogin}
            className="w-full mt-8 bg-white hover:bg-zinc-100 active:scale-[0.98] transition-all duration-150 ease-out text-[#16161a] font-medium py-3.5 px-4 rounded-xl flex items-center justify-center gap-3 cursor-pointer shadow-sm group"
          >
            {/* Authentic Multi-color Google SVG Logo */}
            <svg
              className="w-5 h-5 flex-shrink-0"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span className="text-sm font-medium tracking-tight text-zinc-900">
              {loadingLogin ? "Signing in..." : "Continue with Google"}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // Extract first name for personalized greeting
  const firstName =
    userData?.name?.split(" ")[0] ||
    userData?.displayName?.split(" ")[0] ||
    "Ayush";

  // Filter projects by active tab and search term
  const filteredProjects = projects.filter((project) => {
    const isStarred = project.starred ?? project.isStarred ?? false;
    const matchesTab = activeTab === "starred" ? isStarred : true;
    const name = project.name || "";
    const desc = project.description || "";
    const search = (searchTerm || "").toLowerCase();
    const matchesSearch =
      name.toLowerCase().includes(search) ||
      desc.toLowerCase().includes(search);
    return matchesTab && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#0b0c10] text-white flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation Bar */}
      <NavBar />

      {/* Main Layout Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <SideBar />

        {/* Main Workspace Content */}
        <main className="flex-1 bg-[#0b0c10] p-6 sm:p-10 overflow-y-auto">
          <div className="max-w-7xl mx-auto flex flex-col gap-8">
            {/* Top Greeting Header Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2">
                  Welcome Back, {firstName} <span className="inline-block animate-bounce duration-1000"></span>
                </h1>
                <p className="text-sm text-zinc-400 mt-1 font-normal">
                  Ready to build something amazing today?
                </p>
              </div>

              {/* + New Project Action Button */}
              <button
                onClick={() => dispatch(setIsCreateModalOpen(true))}
                className="self-start sm:self-auto bg-white hover:bg-zinc-100 active:scale-95 text-[#0e0f14] font-semibold text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-white/5 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#0e0f14]" />
                <span>New Project</span>
              </button>
            </div>

            {/* Recent Projects Header & Search Filter */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
                <h2 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
                  {activeTab === "starred" ? (
                    <>
                      <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                      <span>Starred Projects</span>
                    </>
                  ) : (
                    <>
                      <Folder className="w-5 h-5 text-zinc-300" />
                      <span>Recent Projects</span>
                    </>
                  )}
                  <span className="text-xs font-normal text-zinc-500 bg-white/[0.06] px-2 py-0.5 rounded-full ml-1">
                    {filteredProjects.length}
                  </span>
                </h2>

                {/* Search Bar Input */}
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search projects..."
                    value={searchTerm}
                    onChange={(e) => dispatch(setSearchTerm(e.target.value))}
                    className="w-full bg-[#14151a] border border-white/[0.08] focus:border-white/20 text-xs text-white rounded-xl pl-9 pr-3 py-2 outline-none transition-all placeholder:text-zinc-600"
                  />
                </div>
              </div>

              {/* Projects Grid List */}
              {filteredProjects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredProjects.map((project) => (
                    <ProjectCard
                      key={project._id || project.id}
                      project={project}
                    />
                  ))}
                </div>
              ) : (
                /* Empty Projects State */
                <div className="bg-[#14151a] border border-dashed border-white/[0.1] rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.04] flex items-center justify-center text-zinc-400">
                    <FolderOpen className="w-6 h-6" />
                  </div>
                  <h3 className="text-white text-base font-semibold">
                    {activeTab === "starred"
                      ? "No starred projects found"
                      : "No projects created yet"}
                  </h3>
                  <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
                    {activeTab === "starred"
                      ? "Star your favorite projects to quickly access them here anytime."
                      : "Create your first AI project to get started with building amazing apps."}
                  </p>
                  <button
                    onClick={() => dispatch(setIsCreateModalOpen(true))}
                    className="mt-2 bg-white hover:bg-zinc-100 text-[#0e0f14] font-semibold text-xs py-2 px-4 rounded-xl flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create New Project</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Create Project Modal Dialog */}
      <CreateProjectModal />
    </div>
  );
}

export default Dashboard;
