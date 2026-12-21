// Choices for the welcome questions. Keep the values in step with backend/src/constants/profileOptions.js.

export const OCCUPATIONS = [
  { value: "student", label: "Studying" },
  { value: "fresher", label: "Fresher, looking for a job" },
  { value: "working", label: "Working" },
  { value: "business", label: "Running a business" },
  { value: "homemaker", label: "Homemaker" },
  { value: "other", label: "Something else" },
];

export const GOALS = [
  { value: "campus", label: "Campus placements" },
  { value: "job", label: "Job interviews" },
  { value: "work", label: "Speaking better at work" },
  { value: "studies", label: "Higher studies" },
  { value: "confidence", label: "Everyday confidence" },
];

// Languages feedback can also be shown in. Keep in step with FEEDBACK_LANGUAGES in the backend.
export const FEEDBACK_LANGUAGES = [
  { value: "en", label: "English", native: "English" },
  { value: "hi", label: "हिन्दी · Hindi", native: "हिन्दी" },
  { value: "mr", label: "मराठी · Marathi", native: "मराठी" },
  { value: "bn", label: "বাংলা · Bengali", native: "বাংলা" },
  { value: "ta", label: "தமிழ் · Tamil", native: "தமிழ்" },
  { value: "te", label: "తెలుగు · Telugu", native: "తెలుగు" },
];

export const SELF_RATINGS = [
  { field: "selfUnderstanding", label: "Understanding English", low: "I get lost", high: "I follow everything" },
  { field: "selfSpeaking", label: "Speaking English", low: "I barely speak", high: "I speak freely" },
  { field: "selfConfidence", label: "Confidence", low: "Very nervous", high: "Totally relaxed" },
];

export const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal", "Outside India",
];
