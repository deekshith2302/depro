export interface QuestionnaireResponse {
  id: number;
  question: string;
  score: number;
  answer: string;
}

export interface FaceAnalysisData {
  timestamp: number;
  emotions: {
    happiness: number;
    sadness: number;
    anger: number;
    fear: number;
    surprise: number;
    disgust: number;
    neutral: number;
  };
  confidence: number;
}

export interface AssessmentResult {
  id: string;
  timestamp: number;
  questionnaireScore: number;
  questionnaireLevel: 'Minimal' | 'Mild' | 'Moderate' | 'Moderately Severe' | 'Severe';
  faceAnalysis: FaceAnalysisData[];
  combinedScore: number;
  recommendations: string[];
  responses: QuestionnaireResponse[];
  userId: string;
}

export interface User {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other' | 'prefer-not-to-say';
  createdAt: number;
  lastLogin: number;
  assessmentHistory: string[]; // Array of assessment IDs
}

export interface AuthState {
  isAuthenticated: boolean;
  currentUser: User | null;
  isLoading: boolean;
}

export interface AppState {
  currentStep: 'auth' | 'welcome' | 'questionnaire' | 'faceAnalysis' | 'results' | 'dashboard';
  currentQuestion: number;
  responses: QuestionnaireResponse[];
  faceData: FaceAnalysisData[];
  results: AssessmentResult | null;
  isAnalyzing: boolean;
  auth: AuthState;
}