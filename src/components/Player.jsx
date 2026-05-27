import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Shuffle, Repeat } from 'lucide-react';

function Player({ track }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play();
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, track]);

  // Tự động play khi chọn track mới
  useEffect(() => {
    if (track) {
      setIsPlaying(true);
    }
  }, [track]);

  return (
    <div className="h-[90px] bg-black border-t border-white/10 flex items-center justify-between px-4 fixed bottom-0 w-full z-50">
      {/* Left: Track Info */}
      <div className="flex items-center w-[30%] min-w-[180px]">
        {track ? (
          <>
            <img src={track.albumUrl} alt="" className="h-14 w-14 rounded-md shadow-lg" />
            <div className="ml-4">
              <h4 className="text-white text-sm font-semibold truncate hover:underline cursor-pointer">{track.title}</h4>
              <p className="text-xs text-subdued truncate hover:underline hover:text-white cursor-pointer">{track.artist}</p>
            </div>
          </>
        ) : (
          <div className="text-xs text-subdued">No track selected</div>
        )}
      </div>

      {/* Center: Controls */}
      <div className="flex flex-col items-center max-w-[40%] w-full">
        <div className="flex items-center gap-6 mb-2">
          <Shuffle className="w-4 h-4 text-subdued hover:text-white cursor-pointer transition" />
          <SkipBack className="w-5 h-5 text-subdued hover:text-white cursor-pointer transition fill-current" />
          <button 
            className="w-8 h-8 flex items-center justify-center bg-white rounded-full hover:scale-105 transition"
            onClick={() => {
              if (track?.previewUrl) setIsPlaying(!isPlaying);
            }}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 text-black fill-current" />
            ) : (
              <Play className="w-4 h-4 text-black ml-1 fill-current" />
            )}
          </button>
          <SkipForward className="w-5 h-5 text-subdued hover:text-white cursor-pointer transition fill-current" />
          <Repeat className="w-4 h-4 text-subdued hover:text-white cursor-pointer transition" />
        </div>
        <div className="w-full max-w-[400px] flex items-center gap-2 text-xs text-subdued">
          <span>0:00</span>
          <div className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden group hover:h-1.5 cursor-pointer">
            <div className="h-full bg-white group-hover:bg-spotify-green w-1/3 rounded-full relative"></div>
          </div>
          <span>0:30</span>
        </div>
      </div>

      {/* Right: Volume */}
      <div className="flex items-center justify-end w-[30%] min-w-[180px] gap-2 text-subdued">
        <Volume2 className="w-5 h-5 hover:text-white cursor-pointer transition" />
        <div className="w-24 h-1 bg-white/30 rounded-full group hover:h-1.5 cursor-pointer">
          <div className="h-full bg-white group-hover:bg-spotify-green w-2/3 rounded-full"></div>
        </div>
      </div>

      {track?.previewUrl && (
         <audio ref={audioRef} src={track.previewUrl} onEnded={() => setIsPlaying(false)} />
      )}
    </div>
  );
}

export default Player;
