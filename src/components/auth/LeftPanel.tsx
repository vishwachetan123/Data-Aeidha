// export default function LeftPanel() {
//   return (
//     <div className="hidden lg:flex flex-col items-center justify-center w-1/2 bg-gradient-to-br from-purple-700 via-purple-800 to-indigo-900 relative overflow-hidden">
//       {/* Animated data wave background */} 

//       <div className="absolute inset-0 overflow-hidden">
//         <svg
//           className="absolute top-0 left-0 w-full h-full animate-data-flow opacity-20"
//           viewBox="0 0 1200 600"
//           preserveAspectRatio="none"
//         >
//           <defs>
//             <linearGradient id="waveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
//               <stop offset="0%" style={{ stopColor: "#ffffff", stopOpacity: 0.3 }} />
//               <stop offset="100%" style={{ stopColor: "#ffffff", stopOpacity: 0.1 }} />
//             </linearGradient>
//           </defs>
//           <path
//             d="M0,300 Q300,250 600,300 T1200,300 L1200,600 L0,600 Z"
//             fill="url(#waveGradient)"
//           />
//           <path
//             d="M0,350 Q300,300 600,350 T1200,350 L1200,600 L0,600 Z"
//             fill="url(#waveGradient)"
//             style={{ animation: "data-flow 12s linear infinite" }}
//           />
//         </svg>
        
//         {/* Floating data particles */}
//         <div className="absolute top-20 left-20 w-32 h-32 rounded-full bg-white/10 blur-3xl animate-float-wave"></div>
//         <div
//           className="absolute bottom-20 right-20 w-48 h-48 rounded-full bg-purple-400/10 blur-3xl animate-float-wave"
//           style={{ animationDelay: "1s" }}
//         ></div>
//         <div
//           className="absolute top-1/2 left-1/3 w-40 h-40 rounded-full bg-indigo-300/10 blur-3xl animate-float-wave"
//           style={{ animationDelay: "2s" }}
//         ></div>
//       </div>

//       {/* Content */}
//       <div className="relative z-10 text-center px-8 max-w-md">
//         <div className="mb-8">
//           <h1 className="text-4xl font-bold text-white mb-2">
//             AI Enabled Data
//           </h1>
//           <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-200 to-pink-200 bg-clip-text text-transparent mb-6">
//             Harmonization Accelerator
//           </h1>
//         </div>

//         <p className="text-lg font-semibold text-white mb-8">
//           Harmonize your data with confidence.
//         </p>

//         <div className="space-y-4 text-purple-100 text-sm">
//           <div className="flex items-center gap-3">
//             <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
//               <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
//                 <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
//               </svg>
//             </div>
//             <span>Real-time data harmonization</span>
//           </div>
//           <div className="flex items-center gap-3">
//             <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
//               <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
//                 <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
//               </svg>
//             </div>
//             <span>AI-powered insights</span>
//           </div>
//           <div className="flex items-center gap-3">
//             <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
//               <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
//                 <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
//               </svg>
//             </div>
//             <span>Enterprise-grade security</span>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
 

{/* 2nd animation attempt with neural network background */}




{/* 3rd animation attempt with enhanced aurora background and starfield */}
export default function LeftPanel() {
  return (
    <div className="hidden lg:flex flex-col items-center justify-center w-1/2 bg-gradient-to-br from-purple-700 via-purple-800 to-indigo-900 relative overflow-hidden">
      {/* Enhanced Aurora Background */} 
      <div className="absolute inset-0 overflow-hidden">
        {/* Aurora waves with multiple layers */}
        <div className="absolute inset-0 opacity-50">
          {/* Main aurora layers */}
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-purple-500/0 via-purple-400/50 to-purple-500/0 animate-aurora-1 blur-2xl"></div>
          <div className="absolute top-20 left-0 w-full h-full bg-gradient-to-r from-blue-500/0 via-blue-400/40 to-blue-500/0 animate-aurora-2 blur-2xl"></div>
          <div className="absolute top-40 left-0 w-full h-full bg-gradient-to-r from-pink-500/0 via-pink-400/45 to-pink-500/0 animate-aurora-3 blur-2xl"></div>
          <div className="absolute top-60 left-0 w-full h-full bg-gradient-to-r from-indigo-500/0 via-indigo-400/40 to-indigo-500/0 animate-aurora-4 blur-2xl"></div>
          <div className="absolute top-80 left-0 w-full h-full bg-gradient-to-r from-violet-500/0 via-violet-400/35 to-violet-500/0 animate-aurora-5 blur-2xl"></div>
          
          {/* Secondary aurora shimmer */}
          <div className="absolute top-10 left-0 w-full h-full bg-gradient-to-r from-cyan-500/0 via-cyan-400/30 to-cyan-500/0 animate-aurora-shimmer-1 blur-xl"></div>
          <div className="absolute top-50 left-0 w-full h-full bg-gradient-to-r from-fuchsia-500/0 via-fuchsia-400/25 to-fuchsia-500/0 animate-aurora-shimmer-2 blur-xl"></div>
        </div>

        {/* Enhanced starfield with shooting stars */}
        <div className="absolute inset-0">
          {/* Static stars */}
          <div className="absolute top-[15%] left-[10%] w-1 h-1 bg-white rounded-full animate-twinkle-1"></div>
          <div className="absolute top-[25%] left-[20%] w-1.5 h-1.5 bg-white rounded-full animate-twinkle-2"></div>
          <div className="absolute top-[35%] left-[15%] w-1 h-1 bg-white rounded-full animate-twinkle-3"></div>
          <div className="absolute top-[45%] left-[25%] w-1 h-1 bg-white rounded-full animate-twinkle-4"></div>
          <div className="absolute top-[20%] right-[15%] w-1 h-1 bg-white rounded-full animate-twinkle-5"></div>
          <div className="absolute top-[30%] right-[25%] w-1.5 h-1.5 bg-white rounded-full animate-twinkle-6"></div>
          <div className="absolute top-[50%] right-[20%] w-1 h-1 bg-white rounded-full animate-twinkle-7"></div>
          <div className="absolute top-[60%] right-[30%] w-1 h-1 bg-white rounded-full animate-twinkle-8"></div>
          <div className="absolute bottom-[20%] left-[30%] w-1 h-1 bg-white rounded-full animate-twinkle-9"></div>
          <div className="absolute bottom-[30%] left-[40%] w-1.5 h-1.5 bg-white rounded-full animate-twinkle-10"></div>
          <div className="absolute top-[18%] left-[50%] w-1 h-1 bg-white rounded-full animate-twinkle-11"></div>
          <div className="absolute top-[42%] right-[45%] w-1 h-1 bg-white rounded-full animate-twinkle-12"></div>
          <div className="absolute bottom-[25%] right-[35%] w-1 h-1 bg-white rounded-full animate-twinkle-13"></div>
          <div className="absolute top-[55%] left-[35%] w-1 h-1 bg-white rounded-full animate-twinkle-14"></div>
          <div className="absolute bottom-[35%] right-[15%] w-1.5 h-1.5 bg-white rounded-full animate-twinkle-15"></div>
          
          {/* Shooting stars */}
          <div className="absolute top-[20%] left-0 w-1 h-1 bg-white rounded-full animate-shooting-star-1 shadow-[0_0_10px_2px_rgba(255,255,255,0.8)]"></div>
          <div className="absolute top-[50%] left-0 w-1 h-1 bg-white rounded-full animate-shooting-star-2 shadow-[0_0_10px_2px_rgba(255,255,255,0.8)]"></div>
          <div className="absolute top-[70%] left-0 w-1 h-1 bg-white rounded-full animate-shooting-star-3 shadow-[0_0_10px_2px_rgba(255,255,255,0.8)]"></div>
        </div>

        {/* Aurora glow effects with pulsing */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-3xl animate-aurora-glow-1"></div>
        <div className="absolute top-1/3 right-1/4 w-[450px] h-[450px] bg-blue-500/15 rounded-full blur-3xl animate-aurora-glow-2"></div>
        <div className="absolute bottom-1/4 left-1/3 w-[480px] h-[480px] bg-pink-500/18 rounded-full blur-3xl animate-aurora-glow-3"></div>
        
        {/* Floating aurora particles */}
        <div className="absolute top-[30%] left-[20%] w-3 h-3 bg-purple-300/40 rounded-full blur-sm animate-aurora-particle-1"></div>
        <div className="absolute top-[45%] left-[40%] w-2 h-2 bg-blue-300/40 rounded-full blur-sm animate-aurora-particle-2"></div>
        <div className="absolute top-[60%] left-[60%] w-3 h-3 bg-pink-300/40 rounded-full blur-sm animate-aurora-particle-3"></div>
        <div className="absolute top-[35%] right-[25%] w-2 h-2 bg-indigo-300/40 rounded-full blur-sm animate-aurora-particle-4"></div>
        <div className="absolute top-[55%] right-[45%] w-3 h-3 bg-violet-300/40 rounded-full blur-sm animate-aurora-particle-5"></div>
        <div className="absolute bottom-[30%] left-[25%] w-2 h-2 bg-cyan-300/40 rounded-full blur-sm animate-aurora-particle-6"></div>
        
        {/* Subtle wave lines */}
        <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 1200 600" preserveAspectRatio="none">
          <defs>
            <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          
          <path d="M0,200 Q300,180 600,200 T1200,200" stroke="url(#waveGradient)" strokeWidth="1" fill="none" className="animate-wave-flow-1" />
          <path d="M0,300 Q300,280 600,300 T1200,300" stroke="url(#waveGradient)" strokeWidth="1" fill="none" className="animate-wave-flow-2" />
          <path d="M0,400 Q300,380 600,400 T1200,400" stroke="url(#waveGradient)" strokeWidth="1" fill="none" className="animate-wave-flow-3" />
        </svg>
        
        {/* Light rays */}
        <div className="absolute top-0 left-1/4 w-1 h-full bg-gradient-to-b from-purple-400/20 via-purple-400/5 to-transparent animate-light-ray-1"></div>
        <div className="absolute top-0 left-1/2 w-1 h-full bg-gradient-to-b from-blue-400/20 via-blue-400/5 to-transparent animate-light-ray-2"></div>
        <div className="absolute top-0 right-1/4 w-1 h-full bg-gradient-to-b from-pink-400/20 via-pink-400/5 to-transparent animate-light-ray-3"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-8 max-w-md">
        <div className="mb-8 animate-fade-in-up">
          <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
            AI Enabled Data
          </h1>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-200 via-pink-200 to-blue-200 bg-clip-text text-transparent mb-6 animate-gradient-flow drop-shadow-[0_0_20px_rgba(192,132,252,0.4)]">
            Harmonization Accelerator
          </h1>
        </div>

        <p className="text-lg font-semibold text-white mb-8 animate-fade-in-up drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]" style={{ animationDelay: "0.2s" }}>
          Harmonize your data with confidence. 
        </p>

        <div className="space-y-4 text-purple-100 text-sm">
          <div className="flex items-center gap-3 animate-slide-in-left backdrop-blur-sm bg-white/5 p-3 rounded-lg hover:bg-white/10 transition-all duration-300 border border-white/10" style={{ animationDelay: "0.3s" }}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400/30 to-pink-400/30 flex items-center justify-center hover:scale-110 transition-transform border border-white/20 animate-icon-glow-1">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="drop-shadow-sm">Real-time data harmonization</span>
          </div>
          <div className="flex items-center gap-3 animate-slide-in-left backdrop-blur-sm bg-white/5 p-3 rounded-lg hover:bg-white/10 transition-all duration-300 border border-white/10" style={{ animationDelay: "0.4s" }}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400/30 to-purple-400/30 flex items-center justify-center hover: scale-110 transition-transform border border-white/20 animate-icon-glow-2">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="drop-shadow-sm">AI-powered insights</span>
          </div>
          <div className="flex items-center gap-3 animate-slide-in-left backdrop-blur-sm bg-white/5 p-3 rounded-lg hover:bg-white/10 transition-all duration-300 border border-white/10" style={{ animationDelay: "0.5s" }}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400/30 to-indigo-400/30 flex items-center justify-center hover:scale-110 transition-transform border border-white/20 animate-icon-glow-3">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="drop-shadow-sm">Enterprise-grade security</span>
          </div>
        </div>
      </div>
    </div>
  );
}  







