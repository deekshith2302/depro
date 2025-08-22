import React from 'react';
import { Brain, TrendingUp, AlertTriangle, CheckCircle, RotateCcw, Download } from 'lucide-react';
import { AssessmentResult } from '../types';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ResultsScreenProps {
  results: AssessmentResult;
  onRestart: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({ results, onRestart }) => {
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Minimal': return 'text-green-600 bg-green-100';
      case 'Mild': return 'text-yellow-600 bg-yellow-100';
      case 'Moderate': return 'text-orange-600 bg-orange-100';
      case 'Moderately Severe': return 'text-red-600 bg-red-100';
      case 'Severe': return 'text-red-800 bg-red-200';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'Minimal': return <CheckCircle className="w-5 h-5" />;
      case 'Mild': return <TrendingUp className="w-5 h-5" />;
      default: return <AlertTriangle className="w-5 h-5" />;
    }
  };

  // Prepare emotion data for chart
  const emotionData = results.faceAnalysis.length > 0 
    ? Object.entries(results.faceAnalysis.reduce((acc, analysis) => {
        Object.entries(analysis.emotions).forEach(([emotion, value]) => {
          acc[emotion] = (acc[emotion] || 0) + value;
        });
        return acc;
      }, {} as Record<string, number>)).map(([emotion, value]) => ({
        name: emotion.charAt(0).toUpperCase() + emotion.slice(1),
        value: Math.round((value / results.faceAnalysis.length) * 100)
      }))
    : [];

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#F97316', '#6B7280'];

  // Question response data for chart
  const responseData = results.responses.map((response, index) => ({
    question: `Q${index + 1}`,
    score: response.score,
    fullQuestion: response.question
  }));

  const downloadResults = () => {
    const dataStr = JSON.stringify(results, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `depression-assessment-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-600 rounded-full mb-4">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Assessment Results</h1>
          <p className="text-gray-600">
            Completed on {new Date(results.timestamp).toLocaleDateString()} at {new Date(results.timestamp).toLocaleTimeString()}
          </p>
        </div>

        {/* Main Results Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          {/* Overall Score */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-xl p-8 h-full">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Overall Assessment</h2>
              
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-purple-600 mb-2">
                  {results.combinedScore}/100
                </div>
                <div className={`inline-flex items-center px-4 py-2 rounded-full font-medium ${getLevelColor(results.questionnaireLevel)}`}>
                  {getLevelIcon(results.questionnaireLevel)}
                  <span className="ml-2">{results.questionnaireLevel}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                  <span className="font-medium text-gray-700">PHQ-9 Score</span>
                  <span className="font-bold text-gray-900">{results.questionnaireScore}/27</span>
                </div>
                
                {results.faceAnalysis.length > 0 && (
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Face Analysis</span>
                    <span className="font-bold text-gray-900">
                      {results.faceAnalysis.length} samples
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Questionnaire Breakdown */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-xl p-8 h-full">
              <h2 className="text-xl font-bold text-gray-900 mb-6">PHQ-9 Response Breakdown</h2>
              
              <div className="h-64 mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={responseData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="question" />
                    <YAxis domain={[0, 3]} />
                    <Tooltip 
                      formatter={(value: number) => [value, 'Score']}
                      labelFormatter={(label) => {
                        const item = responseData.find(d => d.question === label);
                        return item ? item.fullQuestion : label;
                      }}
                    />
                    <Bar dataKey="score" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Emotion Analysis */}
        {results.faceAnalysis.length > 0 && (
          <div className="bg-white rounded-3xl shadow-xl p-8 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Facial Expression Analysis</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Average Emotion Distribution</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={emotionData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}%`}
                      >
                        {emotionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Key Findings</h3>
                <div className="space-y-3">
                  {emotionData.slice(0, 5).map((emotion, index) => (
                    <div key={emotion.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <span className="font-medium text-gray-700">{emotion.name}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-12 bg-gray-200 rounded-full h-2">
                          <div 
                            className="h-2 rounded-full"
                            style={{ 
                              width: `${emotion.value}%`, 
                              backgroundColor: COLORS[index % COLORS.length] 
                            }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-600 w-8">
                          {emotion.value}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recommendations */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recommendations</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {results.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start space-x-3 p-4 bg-blue-50 rounded-xl">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-sm font-bold">{index + 1}</span>
                </div>
                <p className="text-blue-800 font-medium">{recommendation}</p>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-red-800 mb-1">Crisis Resources</h4>
                <p className="text-red-700 text-sm mb-2">
                  If you're having thoughts of self-harm or suicide, please reach out for help immediately:
                </p>
                <ul className="text-red-700 text-sm space-y-1">
                  <li>• National Suicide Prevention Lifeline: 988</li>
                  <li>• Crisis Text Line: Text HOME to 741741</li>
                  <li>• Emergency Services: 911</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-center gap-4">
          <button
            onClick={onRestart}
            className="inline-flex items-center px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-2xl transition-all duration-300 transform hover:scale-105"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Take New Assessment
          </button>
          
          <button
            onClick={downloadResults}
            className="inline-flex items-center px-8 py-4 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-2xl transition-all duration-300"
          >
            <Download className="w-5 h-5 mr-2" />
            Download Results
          </button>
        </div>
      </div>
    </div>
  );
};