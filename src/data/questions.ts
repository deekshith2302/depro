export const PHQ9_QUESTIONS = [
  {
    id: 1,
    question: "Little interest or pleasure in doing things",
    description: "Over the last 2 weeks, how often have you been bothered by little interest or pleasure in doing things?"
  },
  {
    id: 2,
    question: "Feeling down, depressed, or hopeless",
    description: "Over the last 2 weeks, how often have you been bothered by feeling down, depressed, or hopeless?"
  },
  {
    id: 3,
    question: "Trouble falling or staying asleep, or sleeping too much",
    description: "Over the last 2 weeks, how often have you been bothered by trouble falling or staying asleep, or sleeping too much?"
  },
  {
    id: 4,
    question: "Feeling tired or having little energy",
    description: "Over the last 2 weeks, how often have you been bothered by feeling tired or having little energy?"
  },
  {
    id: 5,
    question: "Poor appetite or overeating",
    description: "Over the last 2 weeks, how often have you been bothered by poor appetite or overeating?"
  },
  {
    id: 6,
    question: "Feeling bad about yourself or that you are a failure",
    description: "Over the last 2 weeks, how often have you been bothered by feeling bad about yourself — or that you are a failure or have let yourself or your family down?"
  },
  {
    id: 7,
    question: "Trouble concentrating on things",
    description: "Over the last 2 weeks, how often have you been bothered by trouble concentrating on things, such as reading the newspaper or watching television?"
  },
  {
    id: 8,
    question: "Moving or speaking slowly or being fidgety",
    description: "Over the last 2 weeks, how often have you been bothered by moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual?"
  },
  {
    id: 9,
    question: "Thoughts of self-harm",
    description: "Over the last 2 weeks, how often have you been bothered by thoughts that you would be better off dead, or of hurting yourself?"
  }
];

export const ANSWER_OPTIONS = [
  { value: 0, label: "Not at all", description: "0 days" },
  { value: 1, label: "Several days", description: "1-6 days" },
  { value: 2, label: "More than half the days", description: "7-11 days" },
  { value: 3, label: "Nearly every day", description: "12-14 days" }
];

export const getDepressionLevel = (score: number): 'Minimal' | 'Mild' | 'Moderate' | 'Moderately Severe' | 'Severe' => {
  if (score <= 4) return 'Minimal';
  if (score <= 9) return 'Mild';
  if (score <= 14) return 'Moderate';
  if (score <= 19) return 'Moderately Severe';
  return 'Severe';
};

export const getRecommendations = (level: string, _faceScore: number): string[] => {
  const baseRecommendations = [
    "Consider speaking with a mental health professional",
    "Maintain regular sleep and exercise routines",
    "Stay connected with supportive friends and family"
  ];

  switch (level) {
    case 'Minimal':
      return [
        "Continue maintaining good mental health practices",
        "Regular exercise and social connections",
        "Monitor your mood and stress levels"
      ];
    case 'Mild':
      return [
        ...baseRecommendations,
        "Practice relaxation techniques like meditation",
        "Consider counseling or therapy"
      ];
    case 'Moderate':
      return [
        ...baseRecommendations,
        "Strongly consider professional counseling",
        "Explore cognitive behavioral therapy (CBT)",
        "Consider support groups"
      ];
    case 'Moderately Severe':
    case 'Severe':
      return [
        "Seek immediate professional help",
        "Contact a mental health crisis line if needed",
        "Consider medication evaluation with a psychiatrist",
        "Develop a safety plan with professional support"
      ];
    default:
      return baseRecommendations;
  }
};