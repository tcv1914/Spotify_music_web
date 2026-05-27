import { useEffect, useState } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import { getToken } from './spotify';
import './index.css';

function App() {
  const [token, setToken] = useState(null);

  useEffect(() => {
    // 1. Kiểm tra xem trên URL có chứa "?code=" hay không (Spotify trả về sau khi Login)
    const args = new URLSearchParams(window.location.search);
    const code = args.get('code');

    const localToken = window.localStorage.getItem("spotify_token");

    if (code) {
      // 1.5 Xoá code khỏi URL ngay lập tức để ngăn React StrictMode (chạy useEffect 2 lần) 
      // gọi API 2 lần với cùng 1 code (Code của Spotify chỉ được dùng 1 lần duy nhất).
      window.history.replaceState({}, document.title, "/");

      // Đổi code lấy Access Token
      getToken(code).then((accessToken) => {
        if (accessToken) {
          setToken(accessToken);
          window.localStorage.setItem("spotify_token", accessToken);
        } else {
          alert("Lỗi: Không lấy được Access Token từ Spotify. Mở F12 sang tab Console để xem chi tiết!");
        }
      }).catch(console.error);
    } else if (localToken) {
      // 2. Nếu không có code, dùng token đã lưu
      setToken(localToken);
    }
  }, []);

  return (
    <div className="w-full h-screen bg-spotify-base">
      {token ? <Dashboard spotifyToken={token} /> : <Login />}
    </div>
  );
}

export default App;
