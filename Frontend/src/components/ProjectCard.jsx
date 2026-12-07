import React from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Star, Trash2, ArrowUpRight, Clock, Code2 } from 'lucide-react';
import { toggleStarProject, removeProject } from '../redux/projectSlice';
import { toggleStar, deleteProject as deleteProjectApi } from '../features/project';

const ProjectCard = ({ project }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const id = project._id || project.id;

  const handleToggleStar = async (e) => {
    e.stopPropagation();
    dispatch(toggleStarProject(id));
    try {
      await toggleStar(id);
    } catch (err) {
      console.log("Failed backend star toggle:", err);
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${project.name}"?`)) {
      dispatch(removeProject(id));
      try {
        await deleteProjectApi(id);
      } catch (err) {
        console.log("Failed backend deletion:", err);
      }
    }
  };

  const handleOpenProject = (e) => {
    e.stopPropagation();
    navigate(`/project/${id}`);
  };

  // Helper to format created timestamp
  const formatDate = (dateString) => {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 30) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div
      onClick={handleOpenProject}
      className="group bg-[#14151a] hover:bg-[#181920] border border-white/[0.08] hover:border-white/20 rounded-2xl p-5 transition-all duration-200 hover:shadow-xl hover:shadow-black/60 flex flex-col justify-between min-h-[160px] relative overflow-hidden cursor-pointer"
    >
      {/* Top Header Row */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 group-hover:scale-105 transition-transform">
              <Code2 className="w-4 h-4" />
            </div>
            <h3 className="text-white font-semibold text-base tracking-tight line-clamp-1 group-hover:text-indigo-200 transition-colors">
              {project.name}
            </h3>
          </div>

          {/* Star toggle button */}
          <button
            onClick={handleToggleStar}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-amber-400 transition-all cursor-pointer focus:outline-none"
            title={(project.starred ?? project.isStarred) ? 'Unstar Project' : 'Star Project'}
          >
            <Star
              className={`w-4 h-4 transition-transform active:scale-125 ${
                (project.starred ?? project.isStarred)
                  ? 'text-amber-400 fill-amber-400'
                  : 'text-zinc-500 hover:text-amber-400'
              }`}
            />
          </button>
        </div>

        {/* Project Description */}
        <p className="text-xs text-zinc-400 mt-3 line-clamp-2 leading-relaxed">
          {project.description || 'No description provided for this project.'}
        </p>
      </div>

      {/* Bottom Action Footer */}
      <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
          <Clock className="w-3 h-3 text-zinc-500" />
          <span>{formatDate(project.createdAt)}</span>
        </div>

        <div className="flex items-center gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleDelete}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
            title="Delete Project"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleOpenProject}
            className="flex items-center gap-1 text-xs font-medium text-white hover:text-indigo-400 transition-colors cursor-pointer"
          >
            <span>Open</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
