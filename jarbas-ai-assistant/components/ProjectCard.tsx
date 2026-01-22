
import React from 'react';
import { MoreVertical, Play } from 'lucide-react';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  return (
    <div className="group relative bg-zinc-900/40 rounded-xl overflow-hidden border border-zinc-800 hover:border-zinc-600 transition-all cursor-pointer">
      <div className="aspect-video relative overflow-hidden bg-zinc-800">
        <img 
          src={project.thumbnail} 
          alt={project.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-black shadow-lg">
                <Play fill="black" size={20} />
            </div>
        </div>
        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 rounded text-[10px] font-bold">
          {project.duration}
        </div>
      </div>
      
      <div className="p-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-zinc-100 truncate group-hover:text-white">
              {project.title}
            </h4>
            <p className="text-xs text-zinc-500 mt-1">
              Modified {project.lastEdited}
            </p>
          </div>
          <button className="p-1 text-zinc-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreVertical size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
