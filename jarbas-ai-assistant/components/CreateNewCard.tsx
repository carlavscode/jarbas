
import React from 'react';

interface CreateNewCardProps {
  title: string;
  icon: React.ReactNode;
  description?: string;
  bgColor: string;
  onClick?: () => void;
}

const CreateNewCard: React.FC<CreateNewCardProps> = ({ title, icon, description, bgColor, onClick }) => {
  return (
    <button 
      onClick={onClick}
      className={`${bgColor} hover:brightness-110 transition-all rounded-2xl p-6 flex flex-col h-48 w-full items-center justify-center text-center gap-3 group relative overflow-hidden`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
      <div className="p-4 bg-white/10 rounded-2xl mb-1">
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-lg">{title}</h3>
        {description && <p className="text-xs text-white/70 mt-1">{description}</p>}
      </div>
    </button>
  );
};

export default CreateNewCard;
