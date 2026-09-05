export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'Unknown';

export type LanguageCode = 'en' | 'hi' | 'ml' | 'ar' | 'es' | 'fr' | 'zh' | 'ru';

export type VerificationStatus = 'Verified' | 'Needs Review' | 'Unable to Verify';

export type GroundingConfidenceStatus = 'GROUNDED' | 'PARTIALLY_GROUNDED' | 'UNVERIFIED';

export type DocumentProcessingState =
  | 'Processing'
  | 'Successfully extracted'
  | 'Needs Verification'
  | 'AI unavailable'
  | 'Extraction failed'
  | 'Manual Review Required';

export type DocumentStageState =
  | 'processing'
  | 'staged_for_review'
  | 'partially_verified'
  | 'verified'
  | 'rejected'
  | 'failed'
  | 'discarded';

export type FieldVerificationStatus =
  | 'needs_verification'
  | 'user_edited'
  | 'verified'
  | 'rejected';

export interface SourceGrounding {
  pageNumber?: number;
  rawSnippet?: string;
  groundingStatus?: GroundingConfidenceStatus;
  similarityScore?: number;
  matchedText?: string;
  boundingBox?: { x: number; y: number; width: number; height: number };
}

export interface OcrQualityReport {
  isAcceptable: boolean;
  qualityRating: 'good' | 'marginal' | 'poor' | 'unusable';
  qualityScore: number;
  charCount: number;
  wordCount: number;
  unprintableRatio: number;
  garbageTokenRatio: number;
  flags: string[];
  reason?: string;
  userWarning?: string;
}

export interface PiiMinimizationReport {
  minimizedText: string;
  redactedCount: number;
  categories: {
    names: number;
    phones: number;
    emails: number;
    ids: number;
    dobs: number;
    addresses: number;
  };
}

export interface FailureCaseTestResult {
  id: string;
  caseName: string;
  description: string;
  sampleInput: string;
  ocrQualityDetected: 'good' | 'marginal' | 'poor' | 'unusable';
  piiMinimizationTriggered: boolean;
  redactedCount: number;
  geminiProcessingAllowed: boolean;
  groundingStatus: GroundingConfidenceStatus;
  humanInTheLoopTriggered: boolean;
  finalSystemState: DocumentProcessingState;
  details: string;
  testedAt: string;
}

export interface GroundedField<T = string> {
  id: string;
  fieldName: string;
  value: T;
  originalValue?: T;
  status: FieldVerificationStatus;
  source: SourceGrounding;
  validationFlags: string[];
  confidenceScore?: number;
}

export interface GroundedMedication {
  id: string;
  name: string;
  dosage?: string;
  unit?: string;
  frequency?: string;
  notes?: string;
  status: FieldVerificationStatus;
  source: SourceGrounding;
  validationFlags: string[];
}

export interface GroundedLabResult {
  id: string;
  test: string;
  result: string;
  unit?: string;
  referenceRange?: string;
  flag?: 'Normal' | 'High' | 'Low' | 'Abnormal';
  status: FieldVerificationStatus;
  source: SourceGrounding;
  validationFlags: string[];
}

export interface GroundedClinicalItem {
  id: string;
  value: string;
  status: FieldVerificationStatus;
  source: SourceGrounding;
  validationFlags: string[];
}

export interface VerificationItem {
  field: string;
  value: string;
  status: VerificationStatus;
  notes?: string;
}

export interface ExtractedMedication {
  name: string;
  dosage?: string;
  unit?: string;
  frequency?: string;
  notes?: string;
}

export interface ExtractedLabResult {
  test: string;
  result: string;
  unit?: string;
  referenceRange?: string;
  flag?: 'Normal' | 'High' | 'Low' | 'Abnormal';
}

export interface AISummaryData {
  documentType: string;
  documentDate?: string;
  dateMentioned?: string;
  findings?: string[];
  importantFindings?: string[];
  medications: ExtractedMedication[];
  dosages?: string[];
  allergies: string[];
  conditions: string[];
  testResults: ExtractedLabResult[];
  importantDates: string[];
  followUpInformation?: string;
  simpleExplanation: string;
  verificationItems: VerificationItem[];
  verificationStatus?: VerificationStatus;
  verificationNeeded?: string[];
  isSyntheticDemo?: boolean;
}

export interface MedicalRecord {
  id: string;
  userId: string;
  title: string;
  recordType:
    | 'Lab Report'
    | 'Prescription'
    | 'Discharge Summary'
    | 'Doctor Notes'
    | 'Imaging / Scan'
    | 'Vaccination'
    | 'Other';
  date: string; // ISO date of record
  uploadedAt: string;
  sourceFileName: string;
  fileType: string;
  fileData?: string; // Base64 data preview or text
  aiSummary: AISummaryData | null;
  aiStatus: 'success' | 'unavailable' | 'failed' | 'not_requested';
  verificationStatus: VerificationStatus;
  stageState: DocumentStageState;
  processingStatus?: DocumentProcessingState;
  ocrQuality?: OcrQualityReport;
  piiReport?: { redactedCount: number; categories?: any };
  confirmedAt?: string;
  rawText?: string;
  notes?: string;
  // Field-level source-grounded arrays
  groundedMedications?: GroundedMedication[];
  groundedLabResults?: GroundedLabResult[];
  groundedAllergies?: GroundedClinicalItem[];
  groundedConditions?: GroundedClinicalItem[];
  groundedDates?: GroundedClinicalItem[];
  groundedFindings?: GroundedClinicalItem[];
}

export interface Medication {
  id: string;
  userId: string;
  name: string;
  dosage: string;
  unit: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  notes?: string;
  isActive: boolean;
  prescribedBy?: string;
  sourceRecordId?: string;
}

export interface Appointment {
  id: string;
  userId: string;
  doctor: string;
  specialty: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  location: string;
  notes?: string;
  status: 'upcoming' | 'completed' | 'past';
  isTelehealth?: boolean;
}

export interface InAppNotification {
  id: string;
  userId: string;
  type: 'medication' | 'appointment' | 'record' | 'caregiver' | 'system' | 'privacy';
  title: string;
  message: string;
  date: string;
  isRead: boolean;
  actionTab?: string;
}

export interface CaregiverPermissions {
  viewRecords: boolean;
  manageMedications: boolean;
  manageAppointments: boolean;
  receiveNotifications: boolean;
  assistedCare: boolean;
}

export interface Caregiver {
  id: string;
  userId: string;
  name: string;
  email: string;
  relationship: string;
  permissions: CaregiverPermissions;
  status: 'approved' | 'pending' | 'revoked';
  addedAt: string;
}

export interface TimelineEvent {
  id: string;
  userId: string;
  date: string;
  title: string;
  description: string;
  category: 'record' | 'medication' | 'appointment' | 'condition' | 'allergy';
  source: string;
  verificationStatus: VerificationStatus;
  linkId?: string;
}

export interface AccessibilitySettings {
  largeText: boolean;
  largeButtons: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  elderFriendlyMode: boolean;
  simplifiedUI: boolean;
}

export interface PatientProfile {
  fullName: string;
  dob: string; // YYYY-MM-DD
  age: number; // Deterministically calculated
  bloodGroup: BloodGroup;
  allergies: string[];
  conditions: string[];
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  preferredLanguage: LanguageCode;
  accessibility: AccessibilitySettings;
  onboardingCompleted: boolean;
}

export interface User {
  id: string;
  email: string;
  profile: PatientProfile;
  isDemo?: boolean;
  createdAt: string;
}

export interface AuthSession {
  token: string;
  user: User;
  expiresAt: number;
}

export type AuditActionType =
  | 'AI_EXTRACTION'
  | 'USER_VERIFIED'
  | 'FIELD_EDITED'
  | 'FIELD_REJECTED'
  | 'RECORD_SAVED'
  | 'RECORD_STAGED'
  | 'RECORD_DISCARDED'
  | 'CAREGIVER_ACCESS_GRANTED'
  | 'CAREGIVER_ACCESS_REVOKED'
  | 'PROVIDER_ACCESS_GRANTED'
  | 'PROVIDER_ACCESS_REVOKED'
  | 'EMERGENCY_ACCESS_GRANTED'
  | 'MEDICATION_TAKEN'
  | 'MEDICATION_PAUSED'
  | 'MEDICATION_RESUMED';

export interface HealthcareProviderShare {
  id: string;
  userId: string;
  providerName: string;
  providerSpecialty?: string;
  clinicOrHospital?: string;
  accessType: 'temporary_limited';
  expiresAt: string; // ISO string
  createdAt: string;
  status: 'active' | 'expired' | 'revoked';
  shareCode: string; // 6-character access token for prototype
  sharedItems: {
    records: boolean;
    selectedRecordIds: string[];
    medications: boolean;
    allergies: boolean;
    conditions: boolean;
    timeline: boolean;
    emergencyInfo: boolean;
  };
  notes?: string;
}

export interface MedicationConflict {
  id: string;
  medicationName: string;
  currentMedication: Medication;
  extractedDosage: string;
  extractedFrequency: string;
  sourceRecordId: string;
  sourceRecordTitle: string;
  detectedAt: string;
  status: 'pending' | 'resolved';
}

export interface MedicationDoseLog {
  id: string;
  medicationId: string;
  medicationName: string;
  takenAt: string; // ISO date-time
  date: string; // YYYY-MM-DD
  status: 'taken' | 'skipped' | 'scheduled';
}

export interface AuditLog {
  id: string;
  sequenceNumber?: number;
  actorId: string;
  actorEmail: string;
  patientId: string;
  actionType: AuditActionType;
  recordId?: string;
  createdAt: string;
  metadata: {
    summary: string;
    details?: string;
    fieldName?: string;
    ipOrAgent?: string;
    expiryIso?: string;
    emergencyTokenId?: string;
    role?: string;
    sequenceNumber?: number;
    immutable?: boolean;
  };
}

export interface VoiceIntentResponse {
  intent: 'add_medication' | 'schedule_appointment' | 'add_allergy' | 'navigate' | 'general_query' | 'unknown';
  extractedDetails: any;
  confidence: number;
  actionSummary: string;
  transcript: string;
}
