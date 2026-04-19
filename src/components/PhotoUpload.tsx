/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, X, Check, RefreshCw } from 'lucide-react';

interface PhotoUploadProps {
  onPhotoSelected: (photoUrl: string) => void;
  currentPhotoUrl?: string;
}

export function PhotoUpload({ onPhotoSelected, currentPhotoUrl }: PhotoUploadProps) {
  const [mode, setMode] = useState<'idle' | 'camera' | 'upload'>('idle');
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentPhotoUrl || null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: 400, height: 400 } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setMode('camera');
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please check permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setMode('idle');
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPreviewUrl(dataUrl);
        onPhotoSelected(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setPreviewUrl(dataUrl);
        onPhotoSelected(dataUrl);
        setMode('idle');
      };
      reader.readAsDataURL(file);
    }
  };

  const clearPhoto = () => {
    setPreviewUrl(null);
    onPhotoSelected('');
  };

  return (
    <div className="space-y-4">
      <div className="relative group">
        <div className="w-32 h-32 mx-auto bg-bg-base border-2 border-dashed border-border-base rounded-2xl overflow-hidden flex items-center justify-center relative">
          {previewUrl ? (
            <>
              <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              <button 
                onClick={clearPhoto}
                className="absolute top-1 right-1 bg-danger-base/80 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={12} />
              </button>
            </>
          ) : (
            <div className="text-center p-4">
              <Camera size={24} className="mx-auto text-text-muted mb-2 animate-pulse" />
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">No Photo</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-center gap-2">
        {mode === 'idle' && (
          <>
            <button 
              type="button"
              onClick={startCamera}
              className="flex items-center gap-2 bg-bg-base border border-border-base px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest text-text-main hover:bg-primary/5 hover:border-primary/30 transition-all shadow-sm"
            >
              <Camera size={14} />
              Camera
            </button>
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 bg-bg-base border border-border-base px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest text-text-main hover:bg-primary/5 hover:border-primary/30 transition-all shadow-sm"
            >
              <Upload size={14} />
              Upload
            </button>
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/*" 
              onChange={handleFileChange} 
              className="hidden" 
            />
          </>
        )}
      </div>

      {mode === 'camera' && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4">
          <div className="relative w-full max-w-sm aspect-square bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border border-white/10">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover scale-x-[-1]" 
            />
            {/* Overlay */}
            <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none" />
          </div>
          
          <div className="flex gap-6 mt-12">
            <button 
              onClick={stopCamera}
              className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all"
            >
              <X size={32} />
            </button>
            <button 
              onClick={capturePhoto}
              className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-black hover:scale-110 active:scale-95 transition-all shadow-2xl relative"
            >
              <div className="w-[calc(100%-10px)] h-[calc(100%-10px)] border-4 border-black/10 rounded-full" />
            </button>
            <button 
              onClick={startCamera}
              className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all"
            >
              <RefreshCw size={28} />
            </button>
          </div>
          <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest mt-8">Align face in the center</p>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
