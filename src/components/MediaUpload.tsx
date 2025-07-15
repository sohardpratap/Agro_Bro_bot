import React, { useRef, useState } from 'react';
import { Camera, Upload, X, Image, FileText } from 'lucide-react';

interface MediaUploadProps {
  onFileUpload: (file: File, type: 'image' | 'document') => void;
  onCameraCapture: (imageData: string) => void;
  onClose: () => void;
  isDarkMode: boolean;
}

const MediaUpload: React.FC<MediaUploadProps> = ({ onFileUpload, onCameraCapture, onClose, isDarkMode }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const type = file.type.startsWith('image/') ? 'image' : 'document';
      onFileUpload(file, type);
    }
  };

  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported on this device');
      }
      
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      setStream(mediaStream);
      setShowCamera(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Unable to access camera. Please check your permissions.');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      try {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        
        if (video.videoWidth === 0 || video.videoHeight === 0) {
          throw new Error('Video not ready for capture');
        }
        
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0);
          const imageData = canvas.toDataURL('image/jpeg', 0.8);
          onCameraCapture(imageData);
          stopCamera();
        } else {
          throw new Error('Canvas context not available');
        }
      } catch (error) {
        console.error('Error capturing photo:', error);
        alert('Failed to capture photo. Please try again.');
      }
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      const files = Array.from(e.dataTransfer.files);
      const file = files[0];
      
      if (!file) return;
      
      const type = file.type.startsWith('image/') ? 'image' : 'document';
      onFileUpload(file, type);
    } catch (error) {
      console.error('Error handling dropped file:', error);
    }
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    try {
      const type = file.type.startsWith('image/') ? 'image' : 'document';
      onFileUpload(file, type);
    } catch (error) {
      console.error('Error handling file input:', error);
    } finally {
      // Reset input value to allow selecting the same file again
      event.target.value = '';
    }
  };

  return (
    <div className={`mb-3 sm:mb-4 p-4 sm:p-6 rounded-2xl border backdrop-blur-sm transition-all duration-300 ${
      isDarkMode
        ? 'bg-slate-700/80 border-slate-600/50 shadow-lg'
        : 'bg-white/90 border-gray-200/50 shadow-md'
    }`}>
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <h3 className={`text-base sm:text-lg font-semibold ${
          isDarkMode ? 'text-slate-200' : 'text-gray-800'
        }`}>Upload Media</h3>
        <button
          onClick={handleClose}
          className={`p-1.5 sm:p-2 rounded-xl transition-all duration-200 ${
            isDarkMode
              ? 'text-slate-500 hover:text-slate-300 hover:bg-slate-600'
              : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
          }`}
        >
          <X className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>

      {showCamera ? (
        <div className="space-y-3 sm:space-y-4">
          <div className="relative bg-black rounded-2xl overflow-hidden shadow-lg">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-48 sm:h-64 object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />
          </div>
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
            <button
              onClick={capturePhoto}
              className="flex-1 flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl hover:from-emerald-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Camera className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="font-medium text-sm sm:text-base">Capture Photo</span>
            </button>
            <button
              onClick={stopCamera}
              className={`flex-1 flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl transition-all duration-200 ${
                isDarkMode
                  ? 'bg-slate-600 text-slate-200 hover:bg-slate-500'
                  : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
              }`}
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="font-medium text-sm sm:text-base">Cancel</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center p-4 sm:p-6 border-2 border-dashed rounded-2xl transition-all duration-200 ${
              isDarkMode
                ? 'border-slate-600 hover:border-emerald-500 hover:bg-slate-600/50'
                : 'border-gray-300 hover:border-emerald-400 hover:bg-emerald-50'
            }`}
          >
            <Upload className={`h-6 w-6 sm:h-8 sm:w-8 mb-2 sm:mb-3 ${
              isDarkMode ? 'text-slate-500' : 'text-gray-400'
            }`} />
            <span className={`text-xs sm:text-sm font-medium ${
              isDarkMode ? 'text-slate-300' : 'text-gray-700'
            }`}>Upload or Drop File</span>
            <span className={`text-xs mt-0.5 sm:mt-1 ${
              isDarkMode ? 'text-slate-500' : 'text-gray-400'
            }`}>Images, PDFs, Documents</span>
          </button>

          <button
            onClick={startCamera}
            className={`flex flex-col items-center justify-center p-4 sm:p-6 border-2 border-dashed rounded-2xl transition-all duration-200 ${
              isDarkMode
                ? 'border-slate-600 hover:border-blue-500 hover:bg-slate-600/50'
                : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
            }`}
          >
            <Camera className={`h-6 w-6 sm:h-8 sm:w-8 mb-2 sm:mb-3 ${
              isDarkMode ? 'text-slate-500' : 'text-gray-400'
            }`} />
            <span className={`text-xs sm:text-sm font-medium ${
              isDarkMode ? 'text-slate-300' : 'text-gray-700'
            }`}>Take Photo</span>
            <span className={`text-xs mt-0.5 sm:mt-1 ${
              isDarkMode ? 'text-slate-500' : 'text-gray-400'
            }`}>Crop Analysis</span>
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,.doc,.docx,.txt"
        onChange={handleFileInputChange}
        className="hidden"
      />

      <div className={`mt-3 sm:mt-4 p-3 sm:p-4 rounded-xl ${
        isDarkMode ? 'bg-slate-600/50' : 'bg-gray-50'
      }`}>
        <div className={`text-xs sm:text-sm ${
          isDarkMode ? 'text-slate-300' : 'text-gray-600'
        }`}>
          <p className="font-medium mb-1 sm:mb-2">💡 <strong>Tips:</strong></p>
          <ul className="list-disc list-inside space-y-0.5 sm:space-y-1 text-xs">
            <li>Upload crop photos for disease/pest identification</li>
            <li>Share soil test reports for fertilizer recommendations</li>
            <li>Take photos of equipment issues for troubleshooting</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MediaUpload;