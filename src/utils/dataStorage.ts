import { AssessmentResult } from '../types';
import { AuthService } from './auth';

const STORAGE_KEY = 'depression_assessment_results';

export const saveAssessmentResult = (result: AssessmentResult): void => {
  try {
    const existingResults = getAssessmentResults();
    const updatedResults = [...existingResults, result];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedResults));

    // Update user's assessment history
    const authService = AuthService.getInstance();
    authService.updateUserAssessmentHistory(result.userId, result.id);
  } catch (error) {
    console.error('Error saving assessment result:', error);
  }
};

export const getAssessmentResults = (): AssessmentResult[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading assessment results:', error);
    return [];
  }
};

export const getUserAssessmentResults = (userId: string): AssessmentResult[] => {
  try {
    const allResults = getAssessmentResults();
    return allResults.filter(result => result.userId === userId);
  } catch (error) {
    console.error('Error loading user assessment results:', error);
    return [];
  }
};

export const clearAssessmentResults = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing assessment results:', error);
  }
};

export const generateAssessmentId = (): string => {
  return `assessment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};