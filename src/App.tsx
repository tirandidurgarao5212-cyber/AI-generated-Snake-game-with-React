/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { TRACKS } from './constants';
import { motion, AnimatePresence } from 'motion/react';
import { Music, LayoutGrid, Settings, Disc3, Terminal } from 'lucide-react';

export default function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);

  return (
    <div className="flex h-screen bg-cyber-black overflow-hidden select-none">
      {/* Visual Glitch Background */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-neon-cyan animate-[glitch-line_4s_infinite]" />
        <div className="absolute bottom-1/4 right-0 w-[2px] h-32 bg-neon-pink animate-[glitch-vertical_5s_infinite]" />
      </div>

      {/* Sidebar Navigation */}
      <nav className="w-20 lg:w-64 border-r border-white/5 flex flex-col items-center lg:items-stretch bg-cyber-gray/20 backdrop-blur-md z-10">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-neon-cyan/20 flex items-center justify-center border border-neon-cyan/50 shadow-[0_0_15px_rgba(0,243,255,0.2)]">
            <Disc3 className="text-neon-cyan animate-spin-slow" size={24} />
          </div>
          <span className="hidden lg:block font-bold text-xl tracking-tighter text-white">NEON PLAYER</span>
        </div>

        <div className="flex-1 px-4 py-8 flex flex-col gap-2">
          {[
            { icon: LayoutGrid, label: 'Dashboard', active: true },
            { icon: Music, label: 'Library' },
            { icon: Terminal, label: 'Console' },
            { icon: Settings, label: 'Settings' }
          ].map((item, idx) => (
            <button
              key={idx}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
                item.active 
                  ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20 shadow-[0_0_10px_rgba(0,243,255,0.05)]' 
                  : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon size={20} />
              <span className="hidden lg:block font-medium">{item.label}</span>
            </button>
          ))}

          {/* Playlist Section - Visible on Desktop */}
          <div className="hidden lg:block mt-12">
            <h4 className="px-4 text-[10px] uppercase tracking-[0.3em] text-white/30 mb-4">Your Playlist</h4>
            <div className="flex flex-col gap-1">
              {TRACKS.map((track, idx) => (
                <button
                  key={track.id}
                  onClick={() => setCurrentTrackIndex(idx)}
                  className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    currentTrackIndex === idx 
                      ? 'bg-neon-pink/10 text-neon-pink border border-neon-pink/20' 
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="relative w-8 h-8 rounded-md overflow-hidden">
                    <img src={track.coverUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    {currentTrackIndex === idx && (
                      <div className="absolute inset-0 bg-neon-pink/40 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 text-left truncate">
                    <p className="text-sm font-bold truncate tracking-tight">{track.title}</p>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest">{track.artist}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 mt-auto">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-neon-purple/20 to-neon-pink/20 border border-white/5">
            <p className="text-[10px] font-bold text-neon-pink uppercase tracking-widest mb-1">Status</p>
            <p className="text-xs text-white/50 leading-relaxed">System running efficiently. Snake version v1.2.4</p>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative">
        {/* Header decoration */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 bg-cyber-gray/10">
          <div className="flex items-center gap-8">
            <div className="flex flex-col">
              <span className="text-[10px] text-white/30 uppercase tracking-[0.2em]">Environment</span>
              <span className="font-mono text-neon-cyan">SECTOR-7G_GRID</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-3 py-1 bg-neon-cyan/5 rounded border border-neon-cyan/20">
              <span className="text-[10px] text-neon-cyan font-mono tracking-tighter uppercase">Connection Stable</span>
            </div>
          </div>
        </header>

        {/* Central Snake Game View */}
        <div className="flex-1 p-8 flex items-center justify-center overflow-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 20 }}
            className="w-full max-w-4xl"
          >
            <SnakeGame />
          </motion.div>
        </div>

        {/* Music Player Footer */}
        <MusicPlayer 
          currentTrackIndex={currentTrackIndex} 
          onTrackChange={setCurrentTrackIndex} 
        />
      </main>

      {/* Global CSS for animations */}
      <style>{`
        @keyframes glitch-line {
          0% { transform: translateY(-100%); opacity: 0; }
          10% { opacity: 0.5; }
          20% { opacity: 0; transform: translateY(200vh); }
          100% { opacity: 0; transform: translateY(200vh); }
        }
        @keyframes glitch-vertical {
          0% { transform: translateX(100%); opacity: 0; }
          45% { opacity: 0; }
          50% { opacity: 0.3; transform: translateX(-50px); }
          55% { opacity: 0; }
          100% { opacity: 0; }
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
