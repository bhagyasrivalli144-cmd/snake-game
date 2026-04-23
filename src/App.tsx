/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Gamepad2 } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col p-8 overflow-hidden bg-[#050505] text-white font-sans relative">
      
      {/* Background Decor */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] bg-cyan-500/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-100px] right-[-100px] w-[400px] h-[400px] bg-magenta-500/20 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[150px]"></div>
      </div>

      <div className="z-10 relative flex flex-col items-center w-full max-w-4xl mx-auto flex-1">
        {/* Main Title Section */}
        <header className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-4 mb-2">
            <Gamepad2 className="w-10 h-10 text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)]" />
            <h1 className="text-4xl font-black tracking-tighter italic text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">
              NEON SNAKE
            </h1>
          </div>
          <p className="text-xs uppercase tracking-widest text-white/40 mt-1">Multitask / Performance / Audio</p>
        </header>

        {/* Game Component */}
        <SnakeGame />
      </div>

      {/* Music Player widget */}
      <MusicPlayer />
      
    </div>
  );
}
