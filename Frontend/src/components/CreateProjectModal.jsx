import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { X, FolderPlus, Loader2 } from "lucide-react";
import { setIsCreateModalOpen, addProject,  setProjects, } from "../redux/projectSlice";
import { createProject as createProjectApi, getProjects, } from "../features/project";
import { createRootFolder } from "../features/file";

const CreateProjectModal = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isOpen = useSelector((state) => state.projects.isCreateModalOpen);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setName("");
    setDescription("");
    dispatch(setIsCreateModalOpen(false));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    const generatedId = Date.now().toString();
    const newProjectObj = {
      _id: generatedId,
      name: name.trim(),
      description: description.trim(),
      starred: false,
      isStarred: false,
      createdAt: new Date().toISOString(),
    };

    let targetId = generatedId;

    // Try backend API first
    try {
      const res = await createProjectApi({
        name: name.trim(),
        description: description.trim(),
      });
      if (res && (res._id || res.id)) {
        targetId = res._id || res.id;
        dispatch(addProject(res));
      } else {
        dispatch(addProject(newProjectObj));
      }


    } catch (err) {
      console.log("Backend create failed, adding locally:", err);
      dispatch(addProject(newProjectObj));
    }

    setIsSubmitting(false);
    handleClose();

    // Navigate to the newly created project workspace page
    navigate(`/project/${targetId}`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div
        className="bg-[#16171d] border border-white/[0.1] w-full max-w-md rounded-2xl p-6 shadow-2xl shadow-black/80 flex flex-col gap-5 relative animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <FolderPlus className="w-5 h-5" />
            </div>
            <h2 className="text-white text-lg font-semibold tracking-tight">
              Create New Project
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Project Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Vertex Analytics App"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#0e0f14] border border-white/[0.1] focus:border-indigo-500 text-white text-sm rounded-xl p-3 outline-none transition-all placeholder:text-zinc-600"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Description <span className="text-zinc-500">(Optional)</span>
            </label>
            <textarea
              rows={3}
              placeholder="Brief overview of what this project will build..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#0e0f14] border border-white/[0.1] focus:border-indigo-500 text-white text-sm rounded-xl p-3 outline-none transition-all placeholder:text-zinc-600 resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.08] mt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-white hover:bg-zinc-100 text-[#0e0f14] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Create Project</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;
