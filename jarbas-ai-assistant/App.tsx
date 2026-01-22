
import React from 'react';
import JarbasView from './views/JarbasView';

const App: React.FC = () => {
  return (
    <div className="h-screen w-screen bg-zinc-950 overflow-hidden font-['Inter']">
      {/* Interface Única e Soberana */}
      <JarbasView />
      
      {/* Efeitos de Profundidade Visual */}
      <div className="fixed bottom-0 right-0 w-[600px] h-[600px] bg-blue-600/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>
      <div className="fixed top-0 left-0 w-[400px] h-[400px] bg-indigo-600/5 blur-[100px] rounded-full pointer-events-none -z-10"></div>
    </div>
  );
};

export default App;
