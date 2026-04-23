import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Disc3 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const TRACKS = [
  {
    id: 1,
    title: "Neon Genesis",
    artist: "AI Synthwave Alpha",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "Digital Horizon",
    artist: "AI Synthwave Beta",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  },
  {
    id: 3,
    title: "Synthetic Dreams",
    artist: "AI Synthwave Gamma",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  // Handle play/pause commands
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(err => {
          console.error("Audio playback error:", err);
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    // When manually skipping, ensure we keep playing if already playing
    if (!isPlaying) setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    if (!isPlaying) setIsPlaying(true);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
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

  const handleEnded = () => {
    nextTrack();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const clickedProgress = x / rect.width;
    if (audioRef.current && audioRef.current.duration) {
      audioRef.current.currentTime = clickedProgress * audioRef.current.duration;
      setProgress(clickedProgress * 100);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 w-80 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col z-50">
      
      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        preload="metadata"
      />

      {/* Header Info */}
      <div className="flex items-center gap-4 mb-4">
        <div className="relative w-12 h-12 flex-shrink-0">
          <motion.div 
            animate={{ rotate: isPlaying ? 360 : 0 }}
            transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
            className={`absolute inset-0 bg-gradient-to-tr from-fuchsia-500 to-cyan-500 rounded-full flex items-center justify-center shadow-lg ${isPlaying ? 'shadow-fuchsia-500/50' : ''}`}
          >
            <Disc3 className="text-gray-900 w-8 h-8 opacity-80" />
            <div className="absolute w-3 h-3 bg-gray-900 rounded-full"></div>
          </motion.div>
        </div>
        
        <div className="flex-1 min-w-0 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTrack.id}
              initial={{ y: 5, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -5, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <h3 className="text-white font-bold truncate text-sm">{currentTrack.title}</h3>
              <p className="text-[10px] text-white/40 truncate uppercase tracking-widest mt-0.5">{currentTrack.artist}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <button onClick={toggleMute} className="text-white/40 hover:text-white transition-colors">
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Progress Bar */}
      <div 
        className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-6 cursor-pointer relative group"
        onClick={handleProgressClick}
      >
        <div className="absolute inset-0 bg-transparent z-10"></div>
        <div 
          className="h-full bg-cyan-400 transition-all duration-100 ease-linear shadow-[0_0_10px_rgba(34,211,238,0.5)] group-hover:shadow-[0_0_15px_rgba(34,211,238,0.8)]"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-2">
        <button 
          onClick={prevTrack}
          className="aspect-square rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white p-3 transition-colors"
        >
          <SkipBack className="w-5 h-5 fill-current" />
        </button>
        
        <button 
          onClick={togglePlay}
          className="aspect-square rounded-xl bg-cyan-500 text-black flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.5)] p-3 hover:scale-105 transition-transform"
        >
          {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
        </button>

        <button 
          onClick={nextTrack}
          className="aspect-square rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white p-3 transition-colors"
        >
          <SkipForward className="w-5 h-5 fill-current" />
        </button>
      </div>
      
    </div>
  );
}
