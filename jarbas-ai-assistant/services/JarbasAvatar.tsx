
import React, { useEffect, useState, useRef } from 'react';

interface JarbasAvatarProps {
  isSpeaking: boolean;
  isListening: boolean;
}

const JarbasAvatar: React.FC<JarbasAvatarProps> = ({ isSpeaking, isListening }) => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [mouthHeight, setMouthHeight] = useState(2);
  const [headBob, setHeadBob] = useState(0);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [isYawning, setIsYawning] = useState(false);
  const [isLookingAway, setIsLookingAway] = useState<'left' | 'right' | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Blinking Logic
  useEffect(() => {
    const triggerBlink = () => {
      if (isYawning || isLookingAway) return;
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
      const nextBlink = Math.random() * 4000 + 2000;
      return setTimeout(triggerBlink, nextBlink);
    };
    const timer = triggerBlink();
    return () => clearTimeout(timer as any);
  }, [isYawning, isLookingAway]);

  // Looking Around & Looking Behind Logic
  useEffect(() => {
    const lookAround = () => {
      // Chance to look behind
      const chanceToLookBehind = Math.random();
      
      if (chanceToLookBehind > 0.85 && !isSpeaking && !isListening) {
        const side = Math.random() > 0.5 ? 'left' : 'right';
        setIsLookingAway(side);
        setEyeOffset({ x: side === 'left' ? -45 : 45, y: 0 });
        
        // Hold the look for a bit
        setTimeout(() => {
          setIsLookingAway(null);
          setEyeOffset({ x: 0, y: 0 });
        }, 2000 + Math.random() * 2000);
      } else if (!isLookingAway) {
        const directions = [
          { x: 0, y: 0 },    // Center
          { x: -5, y: 0 },   // Left
          { x: 5, y: 0 },    // Right
          { x: 0, y: -4 },   // Up
          { x: 0, y: 4 },    // Down
        ];
        const target = directions[Math.floor(Math.random() * directions.length)];
        setEyeOffset(target);
      }
      
      const nextLook = Math.random() * 3000 + 2000;
      return setTimeout(lookAround, nextLook);
    };
    const timer = lookAround();
    return () => clearTimeout(timer as any);
  }, [isSpeaking, isListening, isLookingAway]);

  // Yawning Logic
  useEffect(() => {
    const triggerYawn = () => {
      if (!isSpeaking && !isLookingAway) {
        setIsYawning(true);
        setTimeout(() => setIsYawning(false), 3000);
      }
      const nextYawn = Math.random() * 25000 + 20000;
      return setTimeout(triggerYawn, nextYawn);
    };
    const timer = triggerYawn();
    return () => clearTimeout(timer as any);
  }, [isSpeaking, isLookingAway]);

  // Mouth Movement Logic
  useEffect(() => {
    let animationId: number;
    const updateMouth = () => {
      if (isYawning) {
        setMouthHeight(35); 
      } else if (isSpeaking) {
        setMouthHeight(Math.random() * 15 + 5);
      } else {
        setMouthHeight(2);
      }
      animationId = requestAnimationFrame(updateMouth);
    };
    updateMouth();
    return () => cancelAnimationFrame(animationId);
  }, [isSpeaking, isYawning]);

  // Head Bobbing Logic
  useEffect(() => {
    let frame = 0;
    const bob = () => {
      frame += isYawning ? 0.02 : 0.05;
      setHeadBob(Math.sin(frame) * 5);
      requestAnimationFrame(bob);
    };
    const anim = requestAnimationFrame(bob);
    return () => cancelAnimationFrame(anim);
  }, [isYawning]);

  // Matrix Background Logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%\"'#&_(),.;:?!\\|{}<>[]^~";
    const charArray = chars.split("");
    const fontSize = 16;
    const columns = width / fontSize;
    const drops: number[] = [];
    for (let x = 0; x < columns; x++) drops[x] = Math.random() * -100;

    let animationId: number;
    const draw = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
      ctx.fillRect(0, 0, width, height);
      ctx.font = `bold ${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const text = charArray[Math.floor(Math.random() * charArray.length)];
        const isYellow = Math.random() > 0.8;
        const color = isYellow ? "#fef08a" : "#22c55e"; 
        const glowColor = isYellow ? "#fde047" : "#4ade80"; 
        ctx.shadowBlur = 8;
        ctx.shadowColor = glowColor;
        ctx.fillStyle = color;
        if (Math.random() > 0.9) ctx.fillStyle = "#ffffff";
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        ctx.shadowBlur = 0;
        if (drops[i] * fontSize > height && Math.random() > 0.975) drops[i] = 0;
        const speed = isSpeaking ? 1.5 : isListening ? 1.2 : 0.8;
        drops[i] += speed;
      }
      animationId = requestAnimationFrame(draw);
    };
    draw();
    const handleResize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isSpeaking, isListening]);

  return (
    <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
      {/* Immersive Outer Glows */}
      <div className={`absolute inset-[-40px] rounded-full blur-[80px] transition-all duration-1000 ${
        isSpeaking ? 'bg-blue-500/30 opacity-100' : isListening ? 'bg-green-500/20 opacity-80' : 'bg-yellow-500/10 opacity-30'
      }`}></div>

      {/* Main Avatar Circle Container */}
      <div 
        className="relative w-full h-full rounded-full border-2 border-zinc-800/40 p-2 overflow-hidden bg-black shadow-2xl transition-transform duration-700 ease-in-out"
        style={{ 
          transform: isLookingAway === 'left' ? 'scaleX(0.92) translateX(-10px)' : isLookingAway === 'right' ? 'scaleX(0.92) translateX(10px)' : 'scaleX(1)'
        }}
      >
        
        {/* Matrix Background Canvas */}
        <canvas 
          ref={canvasRef}
          className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ${
            isListening ? 'opacity-80' : 'opacity-40'
          }`}
        />

        {/* Matrix Vignette Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,black_100%)] pointer-events-none"></div>

        {/* Robot SVG Content */}
        <div 
          className="relative w-full h-full flex items-center justify-center z-10"
          style={{ transform: `translateY(${headBob}px)` }}
        >
          <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_0_20px_rgba(59,130,246,0.4)]">
            <defs>
              <linearGradient id="headGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            
            <circle cx="100" cy="100" r="85" fill="url(#headGrad)" stroke="#334155" strokeWidth="2" opacity="0.95" />
            
            {/* Internal Circular HUD Ring */}
            <circle 
              cx="100" cy="100" r="75" 
              fill="none" 
              stroke="#60a5fa30" 
              strokeWidth="1.5" 
              strokeDasharray="15 8" 
              className="animate-[spin:15s_linear_infinite]"
            />

            {/* Eyes Section with Movement */}
            <g transform={`translate(${100 + eyeOffset.x}, ${85 + eyeOffset.y})`}>
              <g transform="translate(-35, 0)">
                <rect 
                  x="-12" 
                  y={isBlinking || isYawning ? "4" : "-6"} 
                  width={isLookingAway ? "6" : "24"} 
                  height={isBlinking || isYawning ? "2" : "12"} 
                  rx="2" 
                  fill={isListening ? "#60a5fa" : "#475569"} 
                  className="transition-all duration-500 ease-out"
                  filter="url(#glow)"
                  opacity={isLookingAway === 'right' ? 0.3 : 1}
                />
              </g>
              <g transform="translate(35, 0)">
                <rect 
                  x="-12" 
                  y={isBlinking || isYawning ? "4" : "-6"} 
                  width={isLookingAway ? "6" : "24"} 
                  height={isBlinking || isYawning ? "2" : "12"} 
                  rx="2" 
                  fill={isListening ? "#60a5fa" : "#475569"} 
                  className="transition-all duration-500 ease-out"
                  filter="url(#glow)"
                  opacity={isLookingAway === 'left' ? 0.3 : 1}
                />
              </g>
            </g>

            {/* Mouth Section */}
            <g transform="translate(100, 135)">
              <rect 
                x={isLookingAway === 'left' ? "-35" : isLookingAway === 'right' ? "10" : "-25"}
                y={-mouthHeight / 2} 
                width={isLookingAway ? "15" : "50"} 
                height={mouthHeight} 
                rx={mouthHeight / 2} 
                fill={isYawning ? "#fbbf24" : isSpeaking ? "#60a5fa" : "#334155"} 
                filter="url(#glow)"
                className="transition-all duration-500"
              />
              {isSpeaking && !isYawning && !isLookingAway && (
                <g opacity="0.8">
                  <rect x="-35" y="-10" width="2" height="20" fill="#60a5fa" className="animate-[bounce_0.6s_infinite]" />
                  <rect x="33" y="-10" width="2" height="20" fill="#60a5fa" className="animate-[bounce_0.6s_infinite_0.1s]" />
                </g>
              )}
            </g>

            {/* Decorative Tech Elements */}
            <path d="M70 35 Q100 20 130 35" fill="none" stroke="#60a5fa20" strokeWidth="1" />
            <path d="M80 170 Q100 178 120 170" fill="none" stroke="#60a5fa20" strokeWidth="1" />
          </svg>
        </div>
      </div>

      {/* Reactive Pulse Rings */}
      {isListening && !isSpeaking && (
        <div className="absolute inset-[-15px] rounded-full border border-green-500/20 animate-[pulse_2s_infinite]"></div>
      )}
      
      {isSpeaking && (
        <>
          <div className="absolute inset-[-10px] rounded-full border border-blue-500/30 animate-[ping_1.2s_infinite]"></div>
          <div className="absolute inset-[-30px] rounded-full border border-yellow-500/10 animate-[ping_2s_infinite]"></div>
        </>
      )}

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: scaleY(0.4); }
          50% { transform: scaleY(1.4); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.1; }
          50% { transform: scale(1.08); opacity: 0.4; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default JarbasAvatar;
