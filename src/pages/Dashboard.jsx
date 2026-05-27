import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { Shuffle, SkipBack, Play, Pause, SkipForward, Repeat, Heart } from 'lucide-react';

function Dashboard({ spotifyToken }) {
  const [user, setUser] = useState(null);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const [similarArtists, setSimilarArtists] = useState([]);
  const [madeForYou, setMadeForYou] = useState([]);
  const [newReleases, setNewReleases] = useState([]);
  const [upNext, setUpNext] = useState([]);
  const [savedTracks, setSavedTracks] = useState([]);
  const [savedAlbums, setSavedAlbums] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    if (!spotifyToken) return;
    const headers = { Authorization: `Bearer ${spotifyToken}` };

    axios.get('https://api.spotify.com/v1/me', { headers }).then(res => setUser(res.data)).catch(console.error);

    const fetchData = async () => {
      try {
        setIsLoading(true);
        setErrorMsg(null);
        
        // Spotify hiện nay chặn TẤT CẢ các API tìm kiếm (Search/Browse) đối với App mới.
        // Giải pháp: Chuyển sang dùng API lấy dữ liệu cá nhân (Top Tracks, Top Artists, Recently Played) của chính bạn!
        
        // 1. Thay New Releases bằng "Nghe gần đây" (Recently Played)
        try {
            const recentRes = await axios.get('https://api.spotify.com/v1/me/player/recently-played?limit=20', { headers });
            const recentAlbums = recentRes.data.items.map(item => item.track.album);
            // Lọc trùng lặp album
            const uniqueAlbums = [];
            const albumIds = new Set();
            for (const album of recentAlbums) {
               if (!albumIds.has(album.id)) {
                   uniqueAlbums.push(album);
                   albumIds.add(album.id);
               }
            }
            setNewReleases(uniqueAlbums.slice(0, 5));
        } catch (e) { console.error("Lỗi Recently Played", e); }

        // 2. Thay Bài hát ngẫu nhiên bằng "Bài hát yêu thích của bạn" (Top Tracks)
        const topTracksRes = await axios.get('https://api.spotify.com/v1/me/top/tracks?limit=30&time_range=short_term', { headers });
        const tracks = topTracksRes.data.items;
        
        if (tracks.length > 0) {
          setCurrentTrack(tracks[0]);
          setUpNext(tracks.slice(1, 10)); 

          // 3. Thay Ca sĩ bằng "Ca sĩ yêu thích của bạn" (Top Artists)
          const topArtistsRes = await axios.get(`https://api.spotify.com/v1/me/top/artists?limit=4`, { headers });
          setSimilarArtists(topArtistsRes.data.items);
        } else {
          throw new Error("Tài khoản Spotify của bạn quá mới, chưa có bài hát yêu thích nào (Top Tracks). Hãy dùng app Spotify nghe vài bài hát rồi quay lại nhé!");
        }

        // 4. Lấy Playlist cá nhân của bạn
        const playlists = await axios.get('https://api.spotify.com/v1/me/playlists?limit=10', { headers });
        setMadeForYou(playlists.data.items.slice(0, 5));
        
        // 5. Lấy danh sách Liked Songs (Favorites)
        const likedSongsRes = await axios.get('https://api.spotify.com/v1/me/tracks?limit=20', { headers });
        setSavedTracks(likedSongsRes.data.items.map(item => item.track));
        
        // 6. Lấy danh sách Saved Albums (Library)
        const savedAlbumsRes = await axios.get('https://api.spotify.com/v1/me/albums?limit=20', { headers });
        setSavedAlbums(savedAlbumsRes.data.items.map(item => item.album));

      } catch (err) {
        console.warn("⚠️ API Bị chặn, chuyển sang chế độ Demo Data (Mock Data) để giữ cho giao diện hoạt động!");
        
        // MOCK DATA (Dữ liệu giả lập khi tài khoản bị Spotify chặn)
        const demoTracks = [
          { id: "t1", name: "Visiting Hours", duration_ms: 215000, preview_url: "", artists: [{ name: "Ed Sheeran" }], album: { name: "=\u003d", release_date: "2021", images: [{ url: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=300&q=80" }] } },
          { id: "t2", name: "Bad Habits", duration_ms: 231000, preview_url: "", artists: [{ name: "Ed Sheeran" }], album: { name: "=\u003d", release_date: "2021", images: [{ url: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=300&q=80" }] } },
          { id: "t3", name: "Shape of You", duration_ms: 233000, preview_url: "", artists: [{ name: "Ed Sheeran" }], album: { name: "÷", release_date: "2017", images: [{ url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=300&q=80" }] } }
        ];
        
        const demoArtists = [
          { id: "a1", name: "Shawn Mendes", followers: { total: 36400000 }, images: [{ url: "https://images.unsplash.com/photo-1516280440502-3818de71a2e4?auto=format&fit=crop&w=150&q=80" }] },
          { id: "a2", name: "James Arthur", followers: { total: 9300000 }, images: [{ url: "https://images.unsplash.com/photo-1493225457124-a1a2a2954c27?auto=format&fit=crop&w=150&q=80" }] },
          { id: "a3", name: "James TW", followers: { total: 1000000 }, images: [{ url: "https://images.unsplash.com/photo-1525362081669-2b476bb628c3?auto=format&fit=crop&w=150&q=80" }] }
        ];

        const demoReleases = [
          { id: "r1", name: "Dharma", artists: [{ name: "Sebastian Yatra" }], images: [{ url: "https://images.unsplash.com/photo-1619983081563-430f63602796?auto=format&fit=crop&w=150&q=80" }] },
          { id: "r2", name: "Me vs. Me", artists: [{ name: "NLE Choppa" }], images: [{ url: "https://images.unsplash.com/photo-1513829596324-4bb2800c5efb?auto=format&fit=crop&w=150&q=80" }] },
          { id: "r3", name: "The lifeboat's empty!", artists: [{ name: "Chelsea Cutler" }], images: [{ url: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=150&q=80" }] }
        ];

        const demoPlaylists = [
          { id: "p1", name: "New Music Friday", images: [{ url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=150&q=80" }] },
          { id: "p2", name: "just hits", images: [{ url: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=150&q=80" }] },
          { id: "p3", name: "Wake Up Happy", images: [{ url: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=150&q=80" }] }
        ];

        setNewReleases(demoReleases);
        setCurrentTrack(demoTracks[0]);
        setUpNext(demoTracks.slice(1));
        setSimilarArtists(demoArtists);
        setMadeForYou(demoPlaylists);
        
        // Mock data for Favorites & Library
        setSavedTracks([...demoTracks, ...demoTracks, ...demoTracks]); // Just repeat some tracks to make a list
        setSavedAlbums(demoReleases);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [spotifyToken]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.error("Auto-play was prevented:", error);
            setIsPlaying(false);
          });
        }
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrack]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const [activeTab, setActiveTab] = useState('Player');

  if (errorMsg) {
    return (
      <div className="h-screen w-full bg-red-900 flex flex-col items-center justify-center text-white text-xl p-10 text-center font-sans">
        <h1 className="text-4xl font-bold mb-4">Ối! Có lỗi xảy ra khi gọi API Spotify</h1>
        <p className="mb-4">{errorMsg}</p>
        <p className="text-sm opacity-80">(Nếu là lỗi 403: Email của bạn vẫn chưa được cấp quyền đúng cách trong Spotify Dashboard, hoặc bạn đang đăng nhập bằng một email khác với email đã khai báo!)</p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="h-screen w-full bg-bg-main flex items-center justify-center text-white text-2xl">Đang tải dữ liệu Spotify...</div>;
  }

  const renderContent = () => {
    switch(activeTab) {
      case 'Feed':
        return (
          <div className="flex-1 h-full overflow-y-auto z-10 p-4 space-y-8 animate-fade-in pb-20">
            <h1 className="text-3xl font-bold text-white mb-6">Your Feed</h1>
            
            <div>
              <h2 className="text-xl font-bold text-white/90 mb-4">New Releases</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {newReleases.map(album => (
                  <div key={album.id} className="glass-panel-purple p-4 flex flex-col items-center hover:scale-105 transition cursor-pointer">
                    <img src={album.images[0]?.url} className="w-full aspect-square rounded-lg shadow-md mb-3 object-cover" alt="" />
                    <p className="text-white font-semibold text-[13px] text-center line-clamp-1">{album.name}</p>
                    <p className="text-text-dim text-[11px] text-center line-clamp-1">{album.artists[0].name}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white/90 mb-4">Made For You</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {madeForYou.map(playlist => (
                  <div key={playlist.id} className="glass-panel-blue p-4 flex flex-col items-center hover:scale-105 transition cursor-pointer">
                    <img src={playlist.images[0]?.url} className="w-full aspect-square rounded-lg shadow-md mb-3 object-cover" alt="" />
                    <p className="text-white font-semibold text-[13px] text-center line-clamp-1">{playlist.name}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h2 className="text-xl font-bold text-white/90 mb-4">Similar Artists</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {similarArtists.map(artist => (
                  <div key={artist.id} className="glass-panel-purple p-4 flex flex-col items-center hover:scale-105 transition cursor-pointer">
                    <img src={artist.images[0]?.url} className="w-24 h-24 rounded-full shadow-md mb-3 object-cover" alt="" />
                    <p className="text-white font-semibold text-[13px] text-center line-clamp-1">{artist.name}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      
      case 'Trending':
        return (
          <div className="flex-1 h-full overflow-y-auto z-10 p-4 animate-fade-in pb-20">
            <h1 className="text-3xl font-bold text-white mb-6">Trending Tracks</h1>
            <div className="glass-panel-purple p-6 rounded-2xl">
              {upNext.map((track, idx) => (
                <div key={track.id} className="flex items-center justify-between p-3 border-b border-white/5 hover:bg-white/5 transition cursor-pointer group" onClick={() => { setCurrentTrack(track); setIsPlaying(true); setActiveTab('Player'); }}>
                  <div className="flex items-center gap-4 w-1/3">
                    <span className="text-text-dim text-lg font-bold w-6">{idx + 1}</span>
                    <img src={track.album?.images?.[0]?.url || 'https://via.placeholder.com/50'} className="w-12 h-12 rounded shadow-md object-cover" alt="" />
                    <div className="overflow-hidden">
                      <p className="text-white font-semibold text-sm truncate group-hover:text-brand-orange">{track.name}</p>
                      <p className="text-text-dim text-xs truncate">{track.artists?.[0]?.name}</p>
                    </div>
                  </div>
                  <div className="text-text-dim text-sm truncate w-1/3 text-center">{track.album?.name}</div>
                  <div className="text-text-dim text-sm w-1/6 text-right font-mono">{(track.duration_ms / 60000).toFixed(2).replace('.', ':')}</div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'Favorites':
        return (
          <div className="flex-1 h-full overflow-y-auto z-10 p-4 animate-fade-in pb-20">
            <h1 className="text-3xl font-bold text-white mb-6">Your Favorite Songs</h1>
            <div className="glass-panel-purple p-6 rounded-2xl">
              {savedTracks.map((track, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 border-b border-white/5 hover:bg-white/5 transition cursor-pointer group" onClick={() => { setCurrentTrack(track); setIsPlaying(true); setActiveTab('Player'); }}>
                  <div className="flex items-center gap-4 w-1/3">
                    <Heart size={20} className="text-brand-orange shrink-0" fill="currentColor" />
                    <img src={track.album?.images?.[0]?.url || 'https://via.placeholder.com/50'} className="w-12 h-12 rounded shadow-md object-cover" alt="" />
                    <div className="overflow-hidden">
                      <p className="text-white font-semibold text-sm truncate group-hover:text-brand-orange">{track.name}</p>
                      <p className="text-text-dim text-xs truncate">{track.artists?.[0]?.name}</p>
                    </div>
                  </div>
                  <div className="text-text-dim text-sm truncate w-1/3 text-center">{track.album?.name}</div>
                  <div className="text-text-dim text-sm w-1/6 text-right font-mono">{(track.duration_ms / 60000).toFixed(2).replace('.', ':')}</div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'Library':
        return (
          <div className="flex-1 h-full overflow-y-auto z-10 p-4 animate-fade-in pb-20">
            <h1 className="text-3xl font-bold text-white mb-6">Your Library (Albums)</h1>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {savedAlbums.map((album, idx) => (
                <div key={idx} className="glass-panel-blue p-4 flex flex-col items-center hover:scale-105 transition cursor-pointer">
                  <img src={album.images?.[0]?.url || 'https://via.placeholder.com/150'} className="w-full aspect-square rounded-lg shadow-md mb-3 object-cover" alt="" />
                  <p className="text-white font-semibold text-[13px] text-center line-clamp-1">{album.name}</p>
                  <p className="text-text-dim text-[11px] text-center line-clamp-1">{album.artists?.[0]?.name}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'Settings':
        return (
          <div className="flex-1 h-full overflow-y-auto z-10 p-4 animate-fade-in">
             <h1 className="text-3xl font-bold text-white mb-6">Settings</h1>
             <div className="glass-panel-purple p-8 rounded-2xl max-w-xl">
                <div className="flex items-center gap-6 mb-8 border-b border-white/10 pb-8">
                   <img src={user?.images?.[0]?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'} className="w-24 h-24 rounded-full border-4 border-white/20 object-cover" alt="" />
                   <div>
                      <h2 className="text-2xl font-bold text-white">{user?.display_name || 'Spotify User'}</h2>
                      <p className="text-text-dim">{user?.email || 'No email available'}</p>
                   </div>
                </div>
                
                <h3 className="text-lg font-bold text-white mb-4">Account Actions</h3>
                <button 
                  onClick={() => {
                     window.localStorage.removeItem('spotify_token');
                     window.location.reload();
                  }}
                  className="px-6 py-3 bg-red-500/80 hover:bg-red-500 text-white font-bold rounded-xl transition shadow-lg w-full md:w-auto"
                >
                  Log Out from Spotify
                </button>
             </div>
          </div>
        );

      case 'Player':
      default:
        return (
          <div className="flex-1 flex flex-col w-full h-full relative z-10 animate-fade-in">
            {/* Top Section */}
            <div className="flex items-center justify-between h-[55%] w-full">
              {/* Left: Vinyl */}
              <div className="w-1/3 flex items-center relative pl-8">
                <div className={`relative w-64 h-64 rounded-full border-8 border-[#0a0a0a] bg-[#111] shadow-[0_0_40px_rgba(0,0,0,0.6)] ${isPlaying ? 'animate-spin-slow' : ''}`}>
                   <div className="absolute inset-0 rounded-full border border-white/5 m-4 pointer-events-none"></div>
                   <div className="absolute inset-0 rounded-full border border-white/5 m-8 pointer-events-none"></div>
                   <div className="absolute inset-0 rounded-full border border-white/10 m-12 pointer-events-none"></div>
                   <div className="absolute inset-0 m-auto w-24 h-24 rounded-full overflow-hidden border border-gray-700 shadow-inner">
                      {currentTrack ? <img src={currentTrack.album.images[0]?.url} alt="Album" className="w-full h-full object-cover" /> : <div className="bg-gray-800 w-full h-full"></div>}
                   </div>
                   <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/5 via-white/10 to-transparent pointer-events-none"></div>
                </div>
                <div className="absolute bottom-2 left-6 w-16 h-1.5 bg-brand-orange rounded-full transform -rotate-[30deg]"></div>
              </div>

              {/* Middle: Controls */}
              <div className="w-1/3 flex flex-col items-center justify-center text-center">
                <h1 className="text-4xl font-extrabold mb-2 tracking-tight text-white drop-shadow-md truncate w-[120%]">{currentTrack?.name || 'Không tìm thấy bài hát'}</h1>
                <p className="text-text-dim text-sm mb-10 font-medium tracking-wide">{currentTrack?.artists?.map(a => a.name).join(', ')}</p>
                
                <div className="w-full max-w-[300px] flex items-center justify-center gap-4 text-xs text-text-dim mb-8">
                  <span>0:00</span>
                  <div className="flex-1 flex items-end gap-1 h-4">
                    {[...Array(18)].map((_, i) => (
                       <div key={i} className={`w-1 rounded-full ${i < 6 && isPlaying ? 'bg-brand-orange h-full' : (i%2===0 ? 'bg-white/20 h-2' : 'bg-white/20 h-3')}`}></div>
                    ))}
                  </div>
                  <span>0:30</span>
                </div>

                <div className="flex items-center gap-8 text-white">
                  <Shuffle size={20} className="text-text-dim hover:text-white cursor-pointer transition" />
                  <SkipBack size={24} fill="currentColor" className="cursor-pointer hover:text-brand-orange transition" />
                  <button 
                    onClick={togglePlay}
                    disabled={!currentTrack?.preview_url}
                    className={`w-[60px] h-[60px] rounded-full flex items-center justify-center shadow-[0_5px_20px_rgba(249,155,125,0.4)] transition-transform ${currentTrack?.preview_url ? 'bg-brand-orange hover:scale-105' : 'bg-gray-600 opacity-50 cursor-not-allowed'}`}
                  >
                    {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
                  </button>
                  <SkipForward size={24} fill="currentColor" className="cursor-pointer hover:text-brand-orange transition" />
                  <Repeat size={20} className="text-text-dim hover:text-white cursor-pointer transition" />
                </div>
                {!currentTrack?.preview_url && currentTrack && (
                   <p className="text-red-400 text-xs mt-4">Bài hát này không có bản nghe thử (Preview)</p>
                )}
              </div>

              {/* Right: Album Card */}
              <div className="w-1/3 flex justify-end">
                <div className="w-72 glass-panel-purple p-5 flex flex-col shadow-xl">
                  <div className="w-full aspect-square rounded-xl overflow-hidden mb-5 relative shadow-[0_5px_15px_rgba(0,0,0,0.5)]">
                    {currentTrack ? <img src={currentTrack.album.images[0]?.url} alt="Album" className="w-full h-full object-cover" /> : <div className="bg-gray-800 w-full h-full"></div>}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  </div>
                  <div className="flex justify-between items-start">
                    <div className="w-full pr-2">
                      <h3 className="font-bold text-[15px] text-white truncate">{currentTrack?.name}</h3>
                      <p className="text-[11px] text-text-dim mt-2 leading-relaxed line-clamp-2">
                        {currentTrack?.name} by {currentTrack?.artists?.[0]?.name} is a track from the album {currentTrack?.album?.name}.
                      </p>
                    </div>
                    <Heart size={20} className="text-brand-orange cursor-pointer shrink-0 mt-1 hover:scale-110 transition" fill="transparent" />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="flex-1 flex gap-6 w-full mb-2">
              <div className="flex-1 flex gap-6">
                <div className="flex-1 glass-panel-purple p-5 flex flex-col">
                  <h3 className="font-bold text-[15px] mb-4 text-white/90">Similar Artists</h3>
                  <div className="space-y-3 flex-1 overflow-y-auto pr-2">
                    {similarArtists.map(artist => (
                      <div key={artist.id} className="flex items-center gap-3 cursor-pointer group">
                        <img src={artist.images[0]?.url} className="w-11 h-11 rounded-xl object-cover shadow-md group-hover:scale-105 transition" alt=""/>
                        <div className="overflow-hidden">
                          <p className="text-[13px] font-semibold text-white truncate group-hover:text-brand-orange transition">{artist.name}</p>
                          <p className="text-[10px] text-text-dim mt-0.5">{artist.followers ? (artist.followers.total / 1000000).toFixed(1) + 'M Followers' : 'Artist'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex-1 glass-panel-purple p-5 flex flex-col">
                  <h3 className="font-bold text-[15px] mb-4 text-white/90">Made for You</h3>
                  <div className="space-y-3 flex-1 overflow-y-auto pr-2">
                    {madeForYou.map(cat => (
                      <div key={cat.id} className="flex items-center gap-3 cursor-pointer group">
                        <img src={cat.images[0]?.url} className="w-11 h-11 rounded-xl object-cover shadow-md group-hover:scale-105 transition" alt=""/>
                        <div className="overflow-hidden">
                          <p className="text-[13px] font-semibold text-white truncate group-hover:text-brand-orange transition">{cat.name}</p>
                          <p className="text-[10px] text-text-dim mt-0.5">Playlist</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex-1 glass-panel-purple p-5 flex flex-col">
                  <h3 className="font-bold text-[15px] mb-4 text-white/90">New Releases</h3>
                  <div className="space-y-3 flex-1 overflow-y-auto pr-2">
                    {newReleases.map(album => (
                      <div key={album.id} className="flex items-center gap-3 cursor-pointer group">
                        <img src={album.images[0]?.url} className="w-11 h-11 rounded-xl object-cover shadow-md group-hover:scale-105 transition" alt=""/>
                        <div className="overflow-hidden">
                          <p className="text-[13px] font-semibold text-white truncate group-hover:text-brand-orange transition">{album.name}</p>
                          <p className="text-[10px] text-text-dim mt-0.5 truncate">{album.artists[0].name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Panel (Up Next) */}
              <div className="w-[300px] glass-panel-blue p-6 flex flex-col relative overflow-hidden">
                <div className="absolute inset-0 bg-white/5 mix-blend-overlay"></div>
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="font-bold text-[18px]">Up Next</h3>
                    <span className="cursor-pointer bg-white/10 p-1.5 rounded-lg hover:bg-white/20 transition">
                       <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                    </span>
                  </div>
                  
                  <div className="space-y-3.5 flex-1 overflow-y-auto scrollbar-hide pr-1">
                    {upNext.map(track => (
                      <div key={track.id} className="flex justify-between items-center text-[13px] font-medium group cursor-pointer" onClick={() => {
                          setCurrentTrack(track);
                          setIsPlaying(true);
                      }}>
                        <span className="truncate flex-1 group-hover:text-brand-orange transition-colors pr-2">{track.name}</span>
                        <span className="text-[11px] text-white/60 font-mono">{(track.duration_ms / 60000).toFixed(2).replace('.', ':')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="h-screen w-full flex bg-bg-main relative font-sans overflow-hidden">
      <Sidebar user={user} activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div className="flex-1 flex flex-col px-10 py-6 overflow-hidden relative">
        {/* Background Waves */}
        <div className="vinyl-bg-waves absolute top-[25%] left-[15%]"></div>
        <div className="vinyl-bg-waves absolute top-[25%] left-[15%] w-[450px] h-[450px]"></div>
        <div className="vinyl-bg-waves absolute top-[25%] left-[15%] w-[700px] h-[700px]"></div>
        <div className="vinyl-bg-waves absolute top-[25%] left-[15%] w-[1000px] h-[1000px] border-white/5 shadow-none"></div>

        {renderContent()}

      </div>

      {currentTrack?.preview_url && (
         <audio ref={audioRef} src={currentTrack.preview_url} onEnded={() => setIsPlaying(false)} />
      )}
    </div>
  );
}

export default Dashboard;
