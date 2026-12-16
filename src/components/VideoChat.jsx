import React, { useState, useEffect } from "react";
import {
  LiveKitRoom,
  VideoConference,
  RoomAudioRenderer,
  useLocalParticipant,
} from "@livekit/components-react";
import "@livekit/components-styles";
import axios from "axios";

/**
 * Optimized VideoChat component using LiveKit.
 * Migrated from Agora to LiveKit for superior performance and features.
 */

// Environment configuration
const LIVEKIT_URL = import.meta.env.VITE_LIVEKIT_URL || "wss://your-livekit-endpoint.livekit.cloud";
// Token endpoint for tutoring video calls (backend: /api/videoToken).
// Must not be the voice-agent endpoint, which ignores room and identity.
const API_BASE_URL = import.meta.env.VITE_VIDEO_TOKEN_URL;

/**
 * Internal component to bridge external toolbar states with LiveKit local participant
 */
const TrackController = ({ isVideoOn, isMuted }) => {
  const { localParticipant } = useLocalParticipant();

  useEffect(() => {
    if (localParticipant) {
      localParticipant.setCameraEnabled(isVideoOn).catch(console.error);
    }
  }, [isVideoOn, localParticipant]);

  useEffect(() => {
    if (localParticipant) {
      localParticipant.setMicrophoneEnabled(!isMuted).catch(console.error);
    }
  }, [isMuted, localParticipant]);

  return null;
};

export const VideoCall = ({ roomID, userId, isVideoOn, isMuted, isCalling }) => {
  const [token, setToken] = useState("");
  const [url, setUrl] = useState(LIVEKIT_URL);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchToken = async () => {
      try {
        // Aligning with the pattern in voiceAgent.jsx
        // We try to fetch connection details which may include both token and server URL
        const response = await axios.get(API_BASE_URL, {
          params: {
            room: roomID || "study-session",
            identity: userId || `user-${Math.floor(Math.random() * 10000)}`,
          }
        });

        if (isMounted) {
          // Handle various backend response formats
          const receivedToken = response.data.token || response.data.participantToken;
          const receivedUrl = response.data.serverUrl || LIVEKIT_URL;

          if (receivedToken) {
            setToken(receivedToken);
            setUrl(receivedUrl);
            setError(null);
          } else {
            setError("No connection token received from server.");
          }
        }
      } catch (e) {
        console.error("LiveKit Connection Error:", e);
        if (isMounted) {
          setError("Establishing connection... (Awaiting Backend Pairing)");
        }
      }
    };

    if (isCalling) {
      fetchToken();
    } else {
      setToken("");
      setError(null);
    }

    return () => {
      isMounted = false;
    };
  }, [isCalling, roomID, userId]);

  if (!isCalling) {
    return (
      <div className="flex flex-col items-center justify-center p-12 h-[500px] bg-slate-900/5 rounded-2xl border-2 border-dashed border-slate-300 transition-all duration-500 group hover:border-blue-400 hover:bg-blue-50/30">
        <div className="w-24 h-24 bg-white rounded-3xl shadow-xl flex items-center justify-center mb-8 rotate-3 group-hover:rotate-0 transition-transform duration-500">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-video"><path d="m22 8-6 4 6 4V8Z" /><rect width="14" height="12" x="2" y="6" rx="2" ry="2" /></svg>
        </div>
        <h3 className="text-2xl font-bold text-slate-800 mb-3 tracking-tight">Ready for your session?</h3>
        <p className="text-slate-500 text-center max-w-sm leading-relaxed">
          Connect with your tutor in high definition. Press <span className="font-semibold text-blue-600 underline decoration-blue-200 decoration-2 underline-offset-4">Start Call</span> to begin.
        </p>
      </div>
    );
  }

  if (error && !token) {
    return (
      <div className="flex flex-col items-center justify-center p-12 h-[500px] bg-[#0f172a] rounded-2xl border border-slate-800 shadow-2xl relative overflow-hidden">
        {/* Animated background element */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-shimmer"></div>

        <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mb-8 border border-slate-700/50 backdrop-blur-sm">
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
        </div>
        <p className="text-slate-200 font-medium text-xl mb-3">Syncing LiveKit Engine</p>
        <p className="text-slate-500 text-sm text-center max-w-xs leading-relaxed">{error}</p>

        <div className="mt-12 flex items-center space-x-3">
          <span className="text-[10px] text-slate-600 uppercase tracking-[0.2em] font-bold">Protocol v2.4</span>
          <div className="flex space-x-1.5">
            <div className="w-1 h-1 bg-slate-700 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-1 h-1 bg-slate-700 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-1 h-1 bg-slate-700 rounded-full animate-bounce"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex flex-col items-center justify-center p-12 h-[500px] bg-[#020617] rounded-2xl shadow-inner relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.05)_0%,transparent_70%)]"></div>
        <div className="relative">
          <div className="w-20 h-20 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 bg-blue-500/5 rounded-full animate-ping"></div>
          </div>
        </div>
        <p className="text-blue-400 mt-8 font-bold tracking-[0.3em] uppercase text-[10px]">Authorizing Session</p>
      </div>
    );
  }

  return (
    <div className="h-[600px] w-full bg-[#020617] rounded-3xl overflow-hidden shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)] border border-white/10 relative group">
      <LiveKitRoom
        video={isVideoOn}
        audio={!isMuted}
        token={token}
        serverUrl={url}
        connect={true}
        data-lk-theme="default"
        className="h-full flex flex-col"
      >
        <TrackController isVideoOn={isVideoOn} isMuted={isMuted} />

        <VideoConference
          controlBar={false}
          className="flex-grow lk-video-conference"
        />

        <RoomAudioRenderer />

        {/* Floating Session Info Overlay */}
        <div className="absolute top-6 left-6 z-20">
          <div className="px-5 py-2.5 bg-black/60 backdrop-blur-2xl rounded-2xl border border-white/10 flex items-center space-x-4 shadow-2xl">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
              <span className="text-[11px] text-white font-bold uppercase tracking-widest">Secure Link</span>
            </div>
            <div className="h-4 w-[1px] bg-white/10"></div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] text-white/50 font-medium">Room:</span>
              <span className="text-[11px] text-white/90 font-mono tracking-tight">{roomID}</span>
            </div>
          </div>
        </div>

        {/* Decorative branding */}
        <div className="absolute bottom-8 right-8 z-20 pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity duration-700">
          <div className="flex items-center space-x-2 grayscale brightness-200">
            <div className="w-4 h-4 rounded bg-blue-500 rotate-45"></div>
            <span className="text-[12px] text-white font-black tracking-tighter italic">STUDYBUDDY PRO</span>
          </div>
        </div>
      </LiveKitRoom>
    </div>
  );
};

export default VideoCall;
