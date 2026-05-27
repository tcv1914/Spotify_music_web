import React from "react";
import { redirectToSpotifyAuthorize } from "../spotify";

function Login() {
  return (
    <div className="grid place-items-center min-h-screen bg-spotify-black w-full">
      <div className="flex flex-col items-center gap-8 glass-panel p-12 shadow-2xl">
        <img
          src="https://storage.googleapis.com/pr-newsroom-wp/1/2018/11/Spotify_Logo_RGB_White.png"
          alt="Spotify Logo"
          className="w-64"
        />
        <button
          onClick={redirectToSpotifyAuthorize}
          className="bg-spotify-green text-black font-bold py-4 px-10 rounded-full uppercase tracking-wider hover:scale-105 transition-transform duration-200 shadow-[0_0_15px_rgba(29,185,84,0.5)] cursor-pointer border-none"
        >
          Login with Spotify
        </button>
      </div>
    </div>
  );
}

export default Login;
