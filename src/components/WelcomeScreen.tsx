import React from 'react';
import { Brain, Camera, FileText, Shield, ArrowRight } from 'lucide-react';

interface WelcomeScreenProps {
  onStart: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-full mb-6">
            <Brain className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4 leading-tight">
            Mind<span className="text-blue-600">Scope</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
            Advanced Depression Detection through Comprehensive Assessment
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">PHQ-9 Questionnaire</h3>
            <p className="text-gray-600 text-sm">
              Clinically validated depression screening questionnaire used by healthcare professionals worldwide
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Camera className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Facial Expression Analysis</h3>
            <p className="text-gray-600 text-sm">
              Advanced AI-powered analysis of facial expressions to detect emotional indicators
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Shield className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Privacy Protected</h3>
            <p className="text-gray-600 text-sm">
              All data is processed locally on your device. No personal information is stored or transmitted
            </p>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-8 max-w-2xl mx-auto">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-sm font-bold">!</span>
            </div>
            <div className="text-left">
              <h4 className="font-semibold text-amber-800 mb-1">Important Notice</h4>
              <p className="text-amber-700 text-sm leading-relaxed">
                This tool is for educational and screening purposes only. It does not replace professional medical advice, 
                diagnosis, or treatment. If you're experiencing severe symptoms, please contact a healthcare professional 
                or mental health crisis line immediately.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onStart}
          className="inline-flex items-center px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
        >
          Begin Assessment
          <ArrowRight className="w-5 h-5 ml-2" />
        </button>

        <div className="mt-8 text-sm text-gray-500">
          <p>Assessment takes approximately 5-10 minutes to complete</p>
        </div>
      </div>
    </div>
  );
};