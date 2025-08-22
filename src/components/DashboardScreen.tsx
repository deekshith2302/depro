import React, { useState, useEffect } from 'react';
import { Brain, Calendar, TrendingUp, User, LogOut, Plus, Eye, Download, BarChart3 } from 'lucide-react';
import { User as UserType, AssessmentResult } from '../types';
import { AuthService } from '../utils/auth';
import { getUserAssessmentResults } from '../utils/dataStorage';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface DashboardScreenProps {
  user: UserType;
  onLogout: () => void;
  onStartNewAssessment: () => void;
  onViewResults: (results: AssessmentResult) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  user,
  onLogout,
  onStartNewAssessment,
  onViewResults
}) => {
  const [assessments, setAssessments] = useState<AssessmentResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUserAssessments();
  }, [user.id]);

  const loadUserAssessments = () => {
    setIsLoading(true);
    try {
      const userAssessments = getUserAssessmentResults(user.id);
      setAssessments(userAssessments.sort((a, b) => b.timestamp - a.timestamp));
    } catch (error) {
      console.error('Error loading assessments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    const authService = AuthService.getInstance();
    authService.logout();
    onLogout();
  };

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

  // Prepare chart data
  const chartData = assessments.slice(0, 10).reverse().map((assessment, index) => ({
    assessment: `#${index + 1}`,
    score: assessment.questionnaireScore,
    combinedScore: assessment.combinedScore,
    date: new Date(assessment.timestamp).toLocaleDateString()
  }));

  const downloadAssessment = (assessment: AssessmentResult) => {
    const dataStr = JSON.stringify(assessment, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `assessment-${new Date(assessment.timestamp).toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-white">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Mind<span className="text-blue-600">Scope</span>
                </h1>
                <p className="text-gray-600">Dashboard</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-xl transition-all duration-300"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user.firstName}!
          </h2>
          <p className="text-gray-600">
            Track your mental health journey and view your assessment history.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Assessments</p>
                <p className="text-2xl font-bold text-gray-900">{assessments.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Latest Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {assessments.length > 0 ? `${assessments[0].questionnaireScore}/27` : 'N/A'}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Member Since</p>
                <p className="text-2xl font-bold text-gray-900">
                  {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Last Assessment</p>
                <p className="text-2xl font-bold text-gray-900">
                  {assessments.length > 0 
                    ? new Date(assessments[0].timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    : 'Never'
                  }
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <User className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Progress Chart */}
        {assessments.length > 1 && (
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Assessment Progress</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="assessment" />
                  <YAxis domain={[0, 27]} />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      value, 
                      name === 'score' ? 'PHQ-9 Score' : 'Combined Score'
                    ]}
                    labelFormatter={(label) => {
                      const item = chartData.find(d => d.assessment === label);
                      return item ? `Assessment ${label} - ${item.date}` : label;
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#3B82F6" 
                    fill="#3B82F6" 
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h3>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={onStartNewAssessment}
              className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl transition-all duration-300 transform hover:scale-105"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Assessment
            </button>
          </div>
        </div>

        {/* Assessment History */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Assessment History</h3>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">Loading assessments...</p>
            </div>
          ) : assessments.length === 0 ? (
            <div className="text-center py-8">
              <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No assessments yet</p>
              <button
                onClick={onStartNewAssessment}
                className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-2xl transition-all duration-300"
              >
                <Plus className="w-4 h-4 mr-2" />
                Take Your First Assessment
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {assessments.map((assessment) => (
                <div key={assessment.id} className="border border-gray-200 rounded-2xl p-6 hover:shadow-md transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getLevelColor(assessment.questionnaireLevel)}`}>
                          {assessment.questionnaireLevel}
                        </span>
                        <span className="text-sm text-gray-500">
                          {new Date(assessment.timestamp).toLocaleDateString()} at {new Date(assessment.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">PHQ-9 Score:</span>
                          <span className="font-medium ml-1">{assessment.questionnaireScore}/27</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Combined Score:</span>
                          <span className="font-medium ml-1">{assessment.combinedScore}/100</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Face Analysis:</span>
                          <span className="font-medium ml-1">
                            {assessment.faceAnalysis.length > 0 ? `${assessment.faceAnalysis.length} samples` : 'Skipped'}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">Recommendations:</span>
                          <span className="font-medium ml-1">{assessment.recommendations.length}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => onViewResults(assessment)}
                        className="inline-flex items-center px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 font-medium rounded-xl transition-all duration-300"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </button>
                      <button
                        onClick={() => downloadAssessment(assessment)}
                        className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-all duration-300"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Export
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};