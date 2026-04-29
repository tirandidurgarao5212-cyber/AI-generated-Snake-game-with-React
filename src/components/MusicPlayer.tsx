import React, { useState, useRef, useEffect } from 'react';
import { TRACKS } from '../constants';
import { Track } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipBack, SkipForward, Volume2, ListMusic } from 'lucide-react';

interface MusicPlayerProps {
  currentTrackIndex: number;
  onTrackChange: (index: number) => void;
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({ currentTrackIndex, onTrackChange }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = TRACKS[currentTrackIndex];

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleNext = () => {
    onTrackChange((currentTrackIndex + 1) % TRACKS.length);
  };

  const handlePrev = () => {
    onTrackChange((currentTrackIndex - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Playback failed", e));
    }
  }, [currentTrackIndex]);

  return (
    <div className="w-full bg-cyber-gray/40 border-t border-white/5 backdrop-blur-xl px-6 py-4 flex items-center justify-between">
      <audio
        ref={audioRef}
        src={currentTrack.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleNext}
      />
      
      {/* Left: Track Info */}
      <div className="flex items-center gap-4 w-1/3">
        <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-white/10 group">
          <img 
            src={currentTrack.coverUrl} 
            alt={currentTrack.title} 
            className={`w-full h-full object-cover transition-transform duration-700 ${isPlaying ? 'scale-110' : 'scale-100'}`}
            referrerPolicy="no-referrer"
          />
          {isPlaying && (
            <div className="absolute inset-0 bg-neon-cyan/20 flex items-center justify-center">
              <div className="flex gap-1 h-3 items-end">
                {[1, 2, 3].map(i => (
                  <motion.div
                    key={i}
                    animate={{ height: [4, 12, 4] }}
                    transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }}
                    className="w-1 bg-neon-cyan rounded-full"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="flex flex-col">
          <h3 className="font-bold text-white tracking-tight truncate max-w-[200px]">{currentTrack.title}</h3>
          <p className="text-xs text-white/50 uppercase tracking-widest">{currentTrack.artist}</p>
        </div>
      </div>

      {/* Center: Controls & Progress */}
      <div className="flex flex-col items-center gap-2 w-1/3 max-w-md">
        <div className="flex items-center gap-8">
          <button onClick={handlePrev} className="text-white/40 hover:text-neon-cyan transition-colors">
            <SkipBack size={20} />
          </button>
          
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={togglePlay}
            className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:bg-neon-cyan transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]"
          >
            {isPlaying ? <Pause fill="currentColor" size={24} /> : <Play fill="currentColor" size={24} className="ml-1" />}
          </motion.button>
          
          <button onClick={handleNext} className="text-white/40 hover:text-neon-cyan transition-colors">
            <SkipForward size={20} />
          </button>
        </div>
        
        <div className="w-full flex items-center gap-3">
          <span className="text-[10px] font-mono text-white/30">{formatTime(audioRef.current?.currentTime || 0)}</span>
          <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden relative">
            <motion.div 
              className="absolute h-full bg-neon-cyan" 
              style={{ width: `${progress}%` }}
              transition={{ type: 'spring', bounce: 0, duration: 0.2 }}
            />
          </div>
          <span className="text-[10px] font-mono text-white/30">{formatTime(audioRef.current?.duration || TRACKS[currentTrackIndex].duration)}</span>
        </div>
      </div>

      {/* Right: Extra Controls */}
      <div className="flex items-center justify-end gap-6 w-1/3">
        <div className="flex items-center gap-2 text-white/40 group cursor-pointer hover:text-white transition-colors">
          <Volume2 size={18} />
          <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden">
            <div className="w-2/3 h-full bg-white/40 group-hover:bg-neon-cyan" />
          </div>
        </div>
        <button className="text-white/40 hover:text-neon-pink transition-colors">
          <ListMusic size={18} />
        </button>
      </div>
    </div>
  );
};

export default MusicPlayer;
