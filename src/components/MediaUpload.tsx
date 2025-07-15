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
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } // Use back camera on mobile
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
      const canvas = canvasRef.current;
      const video = videoRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg');
        onCameraCapture(imageData);
        stopCamera();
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

  return (
    <div className={`mb-4 p-4 rounded-lg border transition-colors ${
      isDarkMode
        ? 'bg-gray-700 border-gray-600'
        : 'bg-gray-50 border-gray-200'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className={`text-sm font-medium ${
          isDarkMode ? 'text-gray-200' : 'text-gray-700'
        }`}>Upload Media</h3>
        <button
          onClick={handleClose}
          className={`transition-colors ${
            isDarkMode
              ? 'text-gray-500 hover:text-gray-300'
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {showCamera ? (
        <div className="space-y-3">
          <div className="relative bg-black rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-48 object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />
          </div>
          <div className="flex space-x-2">
            <button
              onClick={capturePhoto}
              className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              <Camera className="h-4 w-4" />
              <span>Capture Photo</span>
            </button>
            <button
              onClick={stopCamera}
              className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                isDarkMode
                  ? 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                  : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
              }`}
            >
              <X className="h-4 w-4" />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-lg transition-colors ${
              isDarkMode
                ? 'border-gray-600 hover:border-green-500 hover:bg-gray-600'
                : 'border-gray-300 hover:border-green-400 hover:bg-green-50'
            }`}
          >
            <Upload className={`h-6 w-6 mb-2 ${
              isDarkMode ? 'text-gray-500' : 'text-gray-400'
            }`} />
            <span className={`text-sm ${
              isDarkMode ? 'text-gray-300' : 'text-gray-600'
            }`}>Upload File</span>
            <span className={`text-xs ${
              isDarkMode ? 'text-gray-500' : 'text-gray-400'
            }`}>Images, PDFs, etc.</span>
          </button>

          <button
            onClick={startCamera}
            className={`flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-lg transition-colors ${
              isDarkMode
                ? 'border-gray-600 hover:border-blue-500 hover:bg-gray-600'
                : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
            }`}
          >
            <Camera className={`h-6 w-6 mb-2 ${
              isDarkMode ? 'text-gray-500' : 'text-gray-400'
            }`} />
            <span className={`text-sm ${
              isDarkMode ? 'text-gray-300' : 'text-gray-600'
            }`}>Take Photo</span>
            <span className={`text-xs ${
              isDarkMode ? 'text-gray-500' : 'text-gray-400'
            }`}>Crop analysis</span>
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,.doc,.docx,.txt"
        onChange={handleFileSelect}
        className="hidden"
      />

      <div className={`mt-3 text-xs ${
        isDarkMode ? 'text-gray-400' : 'text-gray-500'
      }`}>
        <p>💡 <strong>Tips:</strong></p>
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>Upload crop photos for disease/pest identification</li>
          <li>Share soil test reports for fertilizer recommendations</li>
          <li>Take photos of equipment issues for troubleshooting</li>
        </ul>
      </div>
    </div>
  );
};

export default MediaUpload;
              className={`flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-lg transition-colors ${
                isDarkMode
                  ? 'border-gray-600 hover:border-green-500 hover:bg-gray-600'
                  : 'border-gray-300 hover:border-green-400 hover:bg-green-50'
              }`}
          <div className="flex space-x-2">
              <Upload className={`h-6 w-6 mb-2 ${
                isDarkMode ? 'text-gray-500' : 'text-gray-400'
              }`} />
              <span className={`text-sm ${
                isDarkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>Upload File</span>
              <span className={`text-xs ${
                isDarkMode ? 'text-gray-500' : 'text-gray-400'
              }`}>Images, PDFs, etc.</span>
            >
              <Camera className="h-4 w-4" />
              <span>Capture Photo</span>
            </button>
              className={`flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-lg transition-colors ${
                isDarkMode
                  ? 'border-gray-600 hover:border-blue-500 hover:bg-gray-600'
                  : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
              }`}
              onClick={stopCamera}
              <Camera className={`h-6 w-6 mb-2 ${
                isDarkMode ? 'text-gray-500' : 'text-gray-400'
              }`} />
              <span className={`text-sm ${
                isDarkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>Take Photo</span>
              <span className={`text-xs ${
                isDarkMode ? 'text-gray-500' : 'text-gray-400'
              }`}>Crop analysis</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-400 hover:bg-green-50 transition-colors"
          >
            <Upload className="h-6 w-6 text-gray-400 mb-2" />
            <span className="text-sm text-gray-600">Upload File</span>
            <span className="text-xs text-gray-400">Images, PDFs, etc.</span>
          </button>

          <button
            onClick={startCamera}
            className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors"
          >
            <Camera className="h-6 w-6 text-gray-400 mb-2" />
            <span className="text-sm text-gray-600">Take Photo</span>
            <span className="text-xs text-gray-400">Crop analysis</span>
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,.doc,.docx,.txt"
        onChange={handleFileSelect}
        className="hidden"
      />

      <div className={`mt-3 text-xs ${
        isDarkMode ? 'text-gray-400' : 'text-gray-500'
      }`}>
        <p>💡 <strong>Tips:</strong></p>
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>Upload crop photos for disease/pest identification</li>
          <li>Share soil test reports for fertilizer recommendations</li>
          <li>Take photos of equipment issues for troubleshooting</li>
        </ul>
      </div>
    </div>
  );
};

export default MediaUpload;