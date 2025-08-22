import React from 'react';
import { ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { PHQ9_QUESTIONS, ANSWER_OPTIONS } from '../data/questions';
import { QuestionnaireResponse } from '../types';
import { ProgressBar } from './ProgressBar';

interface QuestionnaireScreenProps {
  currentQuestion: number;
  responses: QuestionnaireResponse[];
  onAnswer: (questionId: number, score: number, answer: string) => void;
  onNext: () => void;
  onPrevious: () => void;
  onComplete: () => void;
}

export const QuestionnaireScreen: React.FC<QuestionnaireScreenProps> = ({
  currentQuestion,
  responses,
  onAnswer,
  onNext,
  onPrevious,
  onComplete
}) => {
  const question = PHQ9_QUESTIONS[currentQuestion];
  const currentResponse = responses.find(r => r.id === question.id);
  const isLastQuestion = currentQuestion === PHQ9_QUESTIONS.length - 1;
  const canProceed = currentResponse !== undefined;

  const handleAnswerSelect = (score: number, label: string) => {
    onAnswer(question.id, score, label);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <div className="max-w-2xl w-full mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">PHQ-9 Assessment</h2>
              <span className="text-sm font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {currentQuestion + 1} of {PHQ9_QUESTIONS.length}
              </span>
            </div>
            <ProgressBar current={currentQuestion + 1} total={PHQ9_QUESTIONS.length} className="mb-6" />
          </div>

          {/* Question */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 leading-tight">
              {question.description}
            </h3>
          </div>

          {/* Answer Options */}
          <div className="space-y-3 mb-8">
            {ANSWER_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => handleAnswerSelect(option.value, option.label)}
                className={`w-full p-4 rounded-2xl border-2 transition-all duration-300 text-left hover:shadow-md ${
                  currentResponse?.score === option.value
                    ? 'border-blue-500 bg-blue-50 shadow-md'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900 mb-1">{option.label}</div>
                    <div className="text-sm text-gray-600">{option.description}</div>
                  </div>
                  {currentResponse?.score === option.value && (
                    <CheckCircle className="w-6 h-6 text-blue-500 flex-shrink-0" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={onPrevious}
              disabled={currentQuestion === 0}
              className={`inline-flex items-center px-6 py-3 rounded-2xl font-medium transition-all duration-300 ${
                currentQuestion === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </button>

            <button
              onClick={isLastQuestion ? onComplete : onNext}
              disabled={!canProceed}
              className={`inline-flex items-center px-6 py-3 rounded-2xl font-medium transition-all duration-300 ${
                canProceed
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isLastQuestion ? 'Complete Assessment' : 'Next'}
              {!isLastQuestion && <ChevronRight className="w-4 h-4 ml-1" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};