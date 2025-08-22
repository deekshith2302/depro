import { useState, useEffect } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import { QuestionnaireScreen } from './components/QuestionnaireScreen';
import { FaceAnalysisScreen } from './components/FaceAnalysisScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { AppState, QuestionnaireResponse, FaceAnalysisData, AssessmentResult, User } from './types';
import { PHQ9_QUESTIONS, getDepressionLevel, getRecommendations } from './data/questions';
import { saveAssessmentResult, generateAssessmentId } from './utils/dataStorage';
import { FaceAnalyzer } from './utils/faceAnalysis';
import { AuthService } from './utils/auth';

function App() {
  const [appState, setAppState] = useState<AppState>({
    currentStep: 'auth',
    currentQuestion: 0,
    responses: [],
    faceData: [],
    results: null,
    isAnalyzing: false,
    auth: {
      isAuthenticated: false,
      currentUser: null,
      isLoading: true
    }
  });

  const faceAnalyzer = new FaceAnalyzer();
  const authService = AuthService.getInstance();

  useEffect(() => {
    // Check if user is already authenticated
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setAppState(prev => ({
        ...prev,
        currentStep: 'dashboard',
        auth: {
          isAuthenticated: true,
          currentUser,
          isLoading: false
        }
      }));
    } else {
      setAppState(prev => ({
        ...prev,
        auth: {
          isAuthenticated: false,
          currentUser: null,
          isLoading: false
        }
      }));
    }
  }, []);

  const handleAuthSuccess = (user: User) => {
    setAppState(prev => ({
      ...prev,
      currentStep: 'dashboard',
      auth: {
        isAuthenticated: true,
        currentUser: user,
        isLoading: false
      }
    }));
  };

  const handleLogout = () => {
    setAppState(prev => ({
      ...prev,
      currentStep: 'auth',
      auth: {
        isAuthenticated: false,
        currentUser: null,
        isLoading: false
      }
    }));
  };

  const handleStartNewAssessment = () => {
    // Reset assessment state
    setAppState(prev => ({
      ...prev,
      currentStep: 'welcome',
      currentQuestion: 0,
      responses: [],
      faceData: [],
      results: null,
      isAnalyzing: false
    }));
  };

  const handleStart = () => {
    setAppState(prev => ({ ...prev, currentStep: 'questionnaire' }));
  };

  const handleAnswer = (questionId: number, score: number, answer: string) => {
    const question = PHQ9_QUESTIONS.find(q => q.id === questionId);
    if (!question) return;

    const response: QuestionnaireResponse = {
      id: questionId,
      question: question.question,
      score,
      answer
    };

    setAppState(prev => ({
      ...prev,
      responses: prev.responses.filter(r => r.id !== questionId).concat(response)
    }));
  };

  const handleNext = () => {
    setAppState(prev => ({
      ...prev,
      currentQuestion: Math.min(prev.currentQuestion + 1, PHQ9_QUESTIONS.length - 1)
    }));
  };

  const handlePrevious = () => {
    setAppState(prev => ({
      ...prev,
      currentQuestion: Math.max(prev.currentQuestion - 1, 0)
    }));
  };

  const handleQuestionnaireComplete = () => {
    setAppState(prev => ({ ...prev, currentStep: 'faceAnalysis' }));
  };

  const handleFaceAnalysisComplete = (faceData: FaceAnalysisData[]) => {
    const questionnaireScore = appState.responses.reduce((sum, response) => sum + response.score, 0);
    const questionnaireLevel = getDepressionLevel(questionnaireScore);
    
    // Calculate face analysis contribution
    const faceScore = faceData.length > 0 ? faceAnalyzer.calculateDepressionIndicators(faceData) : 0;
    
    // Combine scores (questionnaire weighted 70%, face analysis 30%)
    const combinedScore = Math.round(
      (questionnaireScore / 27) * 70 + (faceScore / 100) * 30
    );

    const results: AssessmentResult = {
      id: generateAssessmentId(),
      timestamp: Date.now(),
      questionnaireScore,
      questionnaireLevel,
      faceAnalysis: faceData,
      combinedScore,
      recommendations: getRecommendations(questionnaireLevel, faceScore),
      responses: appState.responses,
      userId: appState.auth.currentUser!.id
    };

    // Save results to local storage
    saveAssessmentResult(results);

    setAppState(prev => ({
      ...prev,
      currentStep: 'results',
      faceData,
      results
    }));
  };

  const handleRestart = () => {
    setAppState(prev => ({
      ...prev,
      currentStep: 'dashboard',
      currentQuestion: 0,
      responses: [],
      faceData: [],
      results: null,
      isAnalyzing: false
    }));
  };

  const handleViewResults = (results: AssessmentResult) => {
    setAppState(prev => ({
      ...prev,
      currentStep: 'results',
      results
    }));
  };

  const setIsAnalyzing = (analyzing: boolean) => {
    setAppState(prev => ({ ...prev, isAnalyzing: analyzing }));
  };

  // Show loading screen while checking authentication
  if (appState.auth.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {appState.currentStep === 'auth' && (
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
      )}

      {appState.currentStep === 'dashboard' && appState.auth.currentUser && (
        <DashboardScreen
          user={appState.auth.currentUser}
          onLogout={handleLogout}
          onStartNewAssessment={handleStartNewAssessment}
          onViewResults={handleViewResults}
        />
      )}

      {appState.currentStep === 'welcome' && (
        <WelcomeScreen onStart={handleStart} />
      )}

      {appState.currentStep === 'questionnaire' && (
        <QuestionnaireScreen
          currentQuestion={appState.currentQuestion}
          responses={appState.responses}
          onAnswer={handleAnswer}
          onNext={handleNext}
          onPrevious={handlePrevious}
          onComplete={handleQuestionnaireComplete}
        />
      )}

      {appState.currentStep === 'faceAnalysis' && (
        <FaceAnalysisScreen
          onComplete={handleFaceAnalysisComplete}
          isAnalyzing={appState.isAnalyzing}
          setIsAnalyzing={setIsAnalyzing}
        />
      )}

      {appState.currentStep === 'results' && appState.results && (
        <ResultsScreen
          results={appState.results}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}

export default App;