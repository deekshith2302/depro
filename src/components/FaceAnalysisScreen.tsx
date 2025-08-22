import React, { useRef, useEffect, useState } from 'react';
import { Camera, CameraOff, Play, Square, AlertCircle } from 'lucide-react';
import { FaceAnalysisData } from '../types';
import { FaceAnalyzer } from '../utils/faceAnalysis';

interface FaceAnalysisScreenProps {
  onComplete: (faceData: FaceAnalysisData[]) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (analyzing: boolean) => void;
}

export const FaceAnalysisScreen: React.FC<FaceAnalysisScreenProps> = ({
  onComplete,
  isAnalyzing,
  setIsAnalyzing
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCamera, setHasCamera] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>('');
  const [analysisData, setAnalysisData] = useState<FaceAnalysisData[]>([]);
  const [analysisProgress, setAnalysisProgress] = useState<number>(0);
  const [currentEmotion, setCurrentEmotion] = useState<string>('');
  const faceAnalyzer = useRef<FaceAnalyzer>(new FaceAnalyzer());

  const ANALYSIS_DURATION = 15000; // 15 seconds
  const ANALYSIS_INTERVAL = 1000; // Analyze every second

  useEffect(() => {
    return () => {
      // Cleanup video stream when component unmounts
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      setCameraError('');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 }
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setHasCamera(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setCameraError('Unable to access camera. Please ensure camera permissions are granted.');
      setHasCamera(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setHasCamera(false);
  };

  const startAnalysis = async () => {
    if (!videoRef.current || !hasCamera) return;

    setIsAnalyzing(true);
    setAnalysisData([]);
    setAnalysisProgress(0);

    const analysisInterval = setInterval(async () => {
      if (videoRef.current) {
        try {
          const data = await faceAnalyzer.current.analyzeFace(videoRef.current);
          setAnalysisData(prev => [...prev, data]);
          
          // Find dominant emotion for display
          const dominantEmotion = Object.entries(data.emotions).reduce((a, b) => 
            data.emotions[a[0] as keyof typeof data.emotions] > data.emotions[b[0] as keyof typeof data.emotions] ? a : b
          )[0];
          setCurrentEmotion(dominantEmotion);
        } catch (error) {
          console.error('Analysis error:', error);
        }
      }
    }, ANALYSIS_INTERVAL);

    // Progress tracking
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        const newProgress = prev + (100 / (ANALYSIS_DURATION / 100));
        return Math.min(100, newProgress);
      });
    }, 100);

    // Complete analysis after duration
    setTimeout(() => {
      clearInterval(analysisInterval);
      clearInterval(progressInterval);
      setIsAnalyzing(false);
      setAnalysisProgress(100);
    }, ANALYSIS_DURATION);
  };

  const completeAnalysis = () => {
    onComplete(analysisData);
    stopCamera();
  };

  const skipAnalysis = () => {
    onComplete([]);
    stopCamera();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white flex items-center justify-center p-4">
      <div className="max-w-4xl w-full mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Facial Expression Analysis</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We'll analyze your facial expressions for 15 seconds to complement the questionnaire results. 
              Please look directly at the camera and try to maintain a natural expression.
            </p>
          </div>

          {/* Camera Section */}
          <div className="bg-gray-100 rounded-2xl p-6 mb-8">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-80 h-60 bg-gray-900 rounded-2xl object-cover"
                />
                {!hasCamera && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-900 rounded-2xl">
                    <div className="text-center">
                      <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-400 text-sm">Camera not active</p>
                    </div>
                  </div>
                )}
                {isAnalyzing && (
                  <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center">
                    <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                    Recording
                  </div>
                )}
              </div>
            </div>

            {/* Camera Controls */}
            <div className="flex justify-center space-x-4 mb-4">
              {!hasCamera ? (
                <button
                  onClick={startCamera}
                  className="inline-flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-2xl transition-all duration-300"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Enable Camera
                </button>
              ) : (
                <>
                  <button
                    onClick={stopCamera}
                    className="inline-flex items-center px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-2xl transition-all duration-300"
                  >
                    <CameraOff className="w-4 h-4 mr-2" />
                    Stop Camera
                  </button>
                  {!isAnalyzing ? (
                    <button
                      onClick={startAnalysis}
                      className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-2xl transition-all duration-300"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Analysis
                    </button>
                  ) : (
                    <button
                      disabled
                      className="inline-flex items-center px-6 py-3 bg-gray-400 text-white font-medium rounded-2xl cursor-not-allowed"
                    >
                      <Square className="w-4 h-4 mr-2" />
                      Analyzing...
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Error Message */}
            {cameraError && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-red-800 mb-1">Camera Access Error</h4>
                    <p className="text-red-700 text-sm">{cameraError}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Analysis Progress */}
          {isAnalyzing && (
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Analysis Progress</span>
                <span className="text-sm text-gray-500">{Math.round(analysisProgress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${analysisProgress}%` }}
                />
              </div>
              {currentEmotion && (
                <p className="text-center mt-4 text-gray-600">
                  Detected: <span className="font-medium capitalize">{currentEmotion}</span>
                </p>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4">
            {!isAnalyzing && analysisData.length > 0 && (
              <button
                onClick={completeAnalysis}
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl transition-all duration-300 transform hover:scale-105"
              >
                Continue to Results
              </button>
            )}
            
            {!isAnalyzing && (
              <button
                onClick={skipAnalysis}
                className="px-8 py-4 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-2xl transition-all duration-300"
              >
                Skip Analysis
              </button>
            )}
          </div>

          {/* Privacy Notice */}
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              🔒 Your video data is processed locally and never leaves your device
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};