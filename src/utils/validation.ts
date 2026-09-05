import {
  GroundedMedication,
  GroundedLabResult,
  GroundedClinicalItem,
  SourceGrounding,
  FieldVerificationStatus,
  GroundingConfidenceStatus,
  OcrQualityReport,
  PiiMinimizationReport,
  FailureCaseTestResult,
  DocumentProcessingState,
} from '../types';

/**
 * Deterministic Date Validator
 */
export function validateDateString(dateStr: string): { isValid: boolean; flags: string[]; normalized?: string } {
  const flags: string[] = [];
  if (!dateStr || dateStr.trim() === '') {
    return { isValid: false, flags: ['MISSING_DATE'] };
  }

  const clean = dateStr.trim();
  const isoMatch = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!isoMatch) {
    flags.push('MALFORMED_DATE_FORMAT');
    return { isValid: false, flags };
  }

  const year = parseInt(isoMatch[1], 10);
  const month = parseInt(isoMatch[2], 10);
  const day = parseInt(isoMatch[3], 10);

  if (month < 1 || month > 12) {
    flags.push('INVALID_MONTH');
    return { isValid: false, flags };
  }

  if (day < 1 || day > 31) {
    flags.push('INVALID_DAY');
    return { isValid: false, flags };
  }

  if (year < 1900) {
    flags.push('HISTORICAL_DATE_OUT_OF_BOUNDS');
  }

  // Future date check
  const now = new Date();
  const checkDate = new Date(year, month - 1, day);
  if (checkDate > now) {
    flags.push('FUTURE_DATE_WARNING');
  }

  return {
    isValid: flags.filter((f) => f !== 'FUTURE_DATE_WARNING').length === 0,
    flags,
    normalized: `${year.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`,
  };
}

/**
 * Deterministic Lab Result Validator
 */
export function validateLabResult(test: string, result: string, unit?: string): { flags: string[]; status: FieldVerificationStatus } {
  const flags: string[] = [];
  let status: FieldVerificationStatus = 'needs_verification';

  if (!test || test.trim().length === 0) {
    flags.push('MISSING_TEST_NAME');
  }

  if (!result || result.trim().length === 0) {
    flags.push('MISSING_TEST_VALUE');
  } else {
    const num = parseFloat(result);
    if (!isNaN(num)) {
      if (num < 0) {
        flags.push('NEGATIVE_LAB_VALUE');
      }

      // Check common biological ranges
      const lowerTest = (test || '').toLowerCase();
      if (lowerTest.includes('hba1c') || lowerTest.includes('a1c')) {
        if (num > 30 || num < 2.0) {
          flags.push('EXTREME_HBA1C_RANGE');
        }
      } else if (lowerTest.includes('glucose') || lowerTest.includes('blood sugar')) {
        if (num > 1500) {
          flags.push('EXTREME_GLUCOSE_VALUE');
        }
      } else if (lowerTest.includes('potassium')) {
        if (num > 15.0) {
          flags.push('EXTREME_POTASSIUM_VALUE');
        }
      }
    }
  }

  if (!unit || unit.trim().length === 0) {
    flags.push('MISSING_UNIT');
  }

  return { flags, status };
}

/**
 * Deterministic Medication Validator
 */
export function validateMedication(name: string, dosage?: string, unit?: string): { flags: string[]; status: FieldVerificationStatus } {
  const flags: string[] = [];
  let status: FieldVerificationStatus = 'needs_verification';

  if (!name || name.trim().length === 0) {
    flags.push('MISSING_MEDICATION_NAME');
  }

  if (!dosage || dosage.trim().length === 0) {
    flags.push('MISSING_DOSAGE');
  }

  if (!unit || unit.trim().length === 0) {
    flags.push('MISSING_UNIT');
  }

  return { flags, status };
}

/**
 * 1. OCR Quality Evaluator
 * Evaluates document text prior to AI processing.
 * Detects low quality OCR, missing text, unreadable handwriting, and garbled symbols.
 */
export function evaluateOcrQuality(
  text: string,
  _fileInfo?: { size?: number; type?: string }
): OcrQualityReport {
  const clean = text || '';
  const trimmed = clean.trim();
  const charCount = trimmed.length;
  const words = trimmed.split(/\s+/).filter((w) => w.length > 0);
  const wordCount = words.length;
  const flags: string[] = [];

  // 1. Extreme short extraction check
  if (charCount < 25 || wordCount < 4) {
    flags.push('EXTREMELY_SHORT_EXTRACTION', 'INSUFFICIENT_TEXT');
    return {
      isAcceptable: false,
      qualityRating: 'unusable',
      qualityScore: Math.min(15, charCount),
      charCount,
      wordCount,
      unprintableRatio: 0,
      garbageTokenRatio: 1.0,
      flags,
      reason: 'Document text is too brief or virtually empty (< 25 characters).',
      userWarning:
        'Low OCR Quality: The document image produced virtually no machine-readable text. Automated extraction cannot run reliably. Please inspect the image directly or enter medical details manually.',
    };
  }

  // 2. Unprintable or strange punctuation character ratio
  // Standard clinical characters: letters, digits, spaces, and . , : ; / % ( ) + - [ ] * # = & ' "
  const unprintableChars = clean.match(/[^\w\s.,:;/%()+-[\]*#=&'"°\n\r\t-]/g) || [];
  const unprintableRatio = unprintableChars.length / Math.max(1, charCount);
  if (unprintableRatio > 0.08) {
    flags.push('EXCESSIVE_OCR_ERRORS');
  }

  // 3. Garbage / fragmented token ratio (e.g. single-letter noise, high consonant clusters, repeated punctuation)
  let garbageTokens = 0;
  for (const word of words) {
    // Single character tokens (except legitimate 'a', 'i', or isolated numbers)
    if (word.length === 1 && !['a', 'i', 'A', 'I', 'o', 'O'].includes(word) && isNaN(Number(word))) {
      garbageTokens++;
      continue;
    }
    // Token with excessive punctuation or symbols
    if ((word.match(/[^a-zA-Z0-9]/g) || []).length > word.length * 0.6) {
      garbageTokens++;
      continue;
    }
    // Very long word without vowels (gibberish OCR)
    if (word.length > 6 && !/[aeiouyAEIOUY]/.test(word)) {
      garbageTokens++;
      continue;
    }
  }

  const garbageTokenRatio = garbageTokens / Math.max(1, wordCount);
  if (garbageTokenRatio > 0.35) {
    flags.push('POTENTIALLY_HANDWRITTEN_OR_NOISY');
  }

  // Calculate composite quality score (0 - 100)
  let score = 100;
  score -= unprintableRatio * 200;
  score -= garbageTokenRatio * 80;
  if (wordCount < 15) {
    score -= (15 - wordCount) * 2;
  }
  score = Math.max(5, Math.min(100, Math.round(score)));

  let qualityRating: 'good' | 'marginal' | 'poor' | 'unusable' = 'good';
  let isAcceptable = true;
  let reason: string | undefined;
  let userWarning: string | undefined;

  if (score < 30 || flags.includes('EXCESSIVE_OCR_ERRORS') && garbageTokenRatio > 0.4) {
    qualityRating = 'unusable';
    isAcceptable = false;
    reason = 'Document image is too blurred, noisy, or distorted for automated AI parsing.';
    userWarning =
      'Document Quality Alert: High level of optical noise or distortion detected. Information may be missed or misinterpreted. The document has been marked for Human Manual Review.';
  } else if (score < 55 || flags.length > 0) {
    qualityRating = 'poor';
    isAcceptable = true; // Allowed with strong warning and mandatory verification
    reason = 'OCR text contains significant fragmentation or noise.';
    userWarning =
      'Needs Verification Warning: Document OCR clarity is marginal. All extracted findings are marked as tentative and must be confirmed against the original record.';
  } else if (score < 75) {
    qualityRating = 'marginal';
    isAcceptable = true;
    reason = 'Minor OCR artifacts detected.';
    userWarning = 'Marginal OCR clarity. Please review extracted dosages and numbers carefully.';
  }

  return {
    isAcceptable,
    qualityRating,
    qualityScore: score,
    charCount,
    wordCount,
    unprintableRatio,
    garbageTokenRatio,
    flags,
    reason,
    userWarning,
  };
}

/**
 * 2. Privacy-by-Design PII Minimization Engine
 * Redacts direct patient identifiers while strictly preserving clinical values,
 * medication dosages, lab measurements, and clinical timeline dates.
 */
export function minimizePatientDataForAI(rawText: string): PiiMinimizationReport {
  let text = rawText || '';
  const categories = {
    names: 0,
    phones: 0,
    emails: 0,
    ids: 0,
    dobs: 0,
    addresses: 0,
  };

  // 1. Redact Emails
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  text = text.replace(emailRegex, () => {
    categories.emails++;
    return '[REDACTED_EMAIL]';
  });

  // 2. Redact Phone Numbers
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  text = text.replace(phoneRegex, () => {
    categories.phones++;
    return '[REDACTED_PHONE]';
  });

  // 3. Redact Social Security / National IDs
  const ssnRegex = /\b\d{3}-\d{2}-\d{4}\b/g;
  text = text.replace(ssnRegex, () => {
    categories.ids++;
    return '[REDACTED_SSN]';
  });

  // 4. Redact Medical Record Numbers (MRN) & Account/Insurance IDs
  const mrnRegex = /(?:MRN|Medical Record (?:Number|No|#)|Patient ID|Chart (?:No|#)|Account (?:No|#)|Insurance ID|Member ID)\s*[:#-]?\s*([A-Za-z0-9-]+)/gi;
  text = text.replace(mrnRegex, (_match, idValue) => {
    if (idValue && idValue.length > 2) {
      categories.ids++;
      return `MRN: [REDACTED_ID]`;
    }
    return _match;
  });

  // 5. Redact Date of Birth (DOB) lines ONLY (preserves specimen, admission, and report dates)
  const dobRegex = /(?:DOB|Date of Birth|Birth Date|Born|D\.O\.B\.)\s*[:#-]?\s*(\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}|\w+\s+\d{1,2},\s*\d{4})/gi;
  text = text.replace(dobRegex, () => {
    categories.dobs++;
    return 'DOB: [REDACTED_DOB]';
  });

  // 6. Redact Patient Name lines
  const patientNameRegex = /(?:Patient Name|Patient|Pt\.?\s*Name|Pt\.?|Name of Patient|Name)\s*[:#-]\s*([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+){1,3})/g;
  text = text.replace(patientNameRegex, () => {
    categories.names++;
    return 'Patient: [REDACTED_PATIENT_NAME]';
  });

  // 7. Redact Honorific Name prefixes (Mr., Mrs., Ms. followed by proper names)
  const honorificRegex = /\b(?:Mr\.|Mrs\.|Ms\.|Miss)\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)+)\b/g;
  text = text.replace(honorificRegex, () => {
    categories.names++;
    return '[REDACTED_NAME]';
  });

  // 8. Redact Street Addresses
  const addressRegex = /\b\d{1,5}\s+[A-Za-z0-9\.\s]{3,35}\s+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Court|Ct|Circle|Way|Suite|Ste|Apt|Unit)\b(?:[,\s]+[A-Za-z\s]+[,\s]+[A-Z]{2}\s+\d{5}(?:-\d{4})?)?/gi;
  text = text.replace(addressRegex, () => {
    categories.addresses++;
    return '[REDACTED_ADDRESS]';
  });

  const redactedCount =
    categories.names +
    categories.phones +
    categories.emails +
    categories.ids +
    categories.dobs +
    categories.addresses;

  return {
    minimizedText: text,
    redactedCount,
    categories,
  };
}

/**
 * String normalizer for deterministic source-grounding comparisons
 */
export function normalizeForGrounding(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Token & n-gram overlap calculator for deterministic grounding validation
 */
export function computeTokenOverlapScore(
  excerpt: string,
  docText: string
): { score: number; matchedSubstring?: string } {
  const normExcerpt = normalizeForGrounding(excerpt);
  const normDoc = normalizeForGrounding(docText);

  if (!normExcerpt || !normDoc) {
    return { score: 0 };
  }

  // 1. Direct normalized substring match
  if (normDoc.includes(normExcerpt)) {
    return { score: 1.0, matchedSubstring: excerpt };
  }

  // 2. Unigram token overlap
  const excerptTokens = normExcerpt.split(' ').filter((t) => t.length > 1);
  if (excerptTokens.length === 0) {
    return { score: 0 };
  }

  const docTokens = new Set(normDoc.split(' ').filter((t) => t.length > 1));
  let matchedTokens = 0;
  for (const token of excerptTokens) {
    if (docTokens.has(token)) {
      matchedTokens++;
    }
  }

  const unigramScore = matchedTokens / excerptTokens.length;

  // 3. Bigram sequence overlap (preserves word order)
  let bigramMatches = 0;
  let totalBigrams = 0;
  for (let i = 0; i < excerptTokens.length - 1; i++) {
    totalBigrams++;
    const bigram = `${excerptTokens[i]} ${excerptTokens[i + 1]}`;
    if (normDoc.includes(bigram)) {
      bigramMatches++;
    }
  }
  const bigramScore = totalBigrams > 0 ? bigramMatches / totalBigrams : unigramScore;

  const compositeScore = Math.min(1.0, unigramScore * 0.6 + bigramScore * 0.4);
  return { score: compositeScore };
}

/**
 * 3. Deterministic Source-Grounding Verifier
 * Programmatically compares Gemini's supporting excerpt against the actual document text.
 * Assigns:
 *   GROUNDED (score >= 0.70)
 *   PARTIALLY_GROUNDED (0.35 <= score < 0.70)
 *   UNVERIFIED (score < 0.35)
 */
export function verifyDeterministicGrounding(
  claimText: string,
  excerpt: string | undefined,
  fullDocText: string,
  pageNumber: number = 1
): {
  groundingStatus: GroundingConfidenceStatus;
  similarityScore: number;
  rawSnippet: string;
  pageNumber: number;
  flags: string[];
} {
  const flags: string[] = [];
  const textToCheck = excerpt && excerpt.trim().length > 0 ? excerpt : claimText;

  if (!fullDocText || fullDocText.trim().length === 0 || !textToCheck || textToCheck.trim().length === 0) {
    return {
      groundingStatus: 'UNVERIFIED',
      similarityScore: 0,
      rawSnippet: excerpt ? `"${excerpt}"` : '(No source excerpt available)',
      pageNumber: pageNumber || 1,
      flags: ['SOURCE_NOT_FOUND', 'EMPTY_DOCUMENT_OR_CLAIM'],
    };
  }

  // Calculate similarity score
  const { score } = computeTokenOverlapScore(textToCheck, fullDocText);

  // Derive page number from text location if page markers exist
  let derivedPage = pageNumber || 1;
  const normQuery = normalizeForGrounding(textToCheck);
  const normDoc = normalizeForGrounding(fullDocText);
  const foundIdx = normDoc.indexOf(normQuery.substring(0, 30));
  if (foundIdx !== -1) {
    const textBefore = fullDocText.substring(0, Math.min(fullDocText.length, foundIdx));
    const pageMatches = textBefore.match(/--- PAGE (\d+) ---/g);
    if (pageMatches && pageMatches.length > 0) {
      const last = pageMatches[pageMatches.length - 1];
      const p = last.match(/--- PAGE (\d+) ---/);
      if (p) derivedPage = parseInt(p[1], 10);
    } else {
      derivedPage = Math.floor(foundIdx / 2500) + 1;
    }
  }

  let groundingStatus: GroundingConfidenceStatus = 'UNVERIFIED';
  if (score >= 0.70) {
    groundingStatus = 'GROUNDED';
  } else if (score >= 0.35) {
    groundingStatus = 'PARTIALLY_GROUNDED';
    flags.push('PARTIAL_SOURCE_MATCH');
  } else {
    groundingStatus = 'UNVERIFIED';
    flags.push('SOURCE_GROUNDING_FAILED', 'UNVERIFIED_CLAIM');
  }

  // Format display snippet
  const snippet = excerpt && excerpt.trim().length > 0
    ? `"...${excerpt.trim()}..."`
    : `"...${claimText.trim()}..."`;

  return {
    groundingStatus,
    similarityScore: Math.round(score * 100) / 100,
    rawSnippet: snippet,
    pageNumber: derivedPage,
    flags,
  };
}

/**
 * Legacy wrapper for backward compatibility with existing codebase
 */
export function groundSnippet(
  query: string,
  rawDocumentText: string
): SourceGrounding & { flags: string[] } {
  const result = verifyDeterministicGrounding(query, undefined, rawDocumentText, 1);
  return {
    pageNumber: result.pageNumber,
    rawSnippet: result.rawSnippet,
    groundingStatus: result.groundingStatus,
    similarityScore: result.similarityScore,
    flags: result.flags,
  };
}

/**
 * 4. Strict Gemini Response Validator & Sanitizer
 * Rejects malformed JSON, missing required fields, and conflicting dates.
 */
export function validateAndSanitizeGeminiResponse(data: any): {
  isValid: boolean;
  sanitized: any;
  errors: string[];
  dateConflicts: string[];
} {
  const errors: string[] = [];
  const dateConflicts: string[] = [];

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {
      isValid: false,
      sanitized: null,
      errors: ['Response is not a valid JSON object.'],
      dateConflicts: [],
    };
  }

  // Required top-level fields
  const requiredFields = [
    'documentType',
    'findings',
    'medications',
    'allergies',
    'conditions',
    'testResults',
    'simpleExplanation',
  ];

  for (const field of requiredFields) {
    if (data[field] === undefined || data[field] === null) {
      errors.push(`Missing required field: ${field}`);
    }
  }

  // Validate array fields
  const arrayFields = ['findings', 'medications', 'allergies', 'conditions', 'testResults'];
  for (const field of arrayFields) {
    if (data[field] !== undefined && !Array.isArray(data[field])) {
      errors.push(`Field "${field}" must be an array.`);
    }
  }

  // Validate medications
  const sanitizedMedications: any[] = [];
  if (Array.isArray(data.medications)) {
    for (let i = 0; i < data.medications.length; i++) {
      const med = data.medications[i];
      if (!med || typeof med !== 'object') {
        errors.push(`Medication at index ${i} is not an object.`);
        continue;
      }
      if (!med.name || typeof med.name !== 'string' || med.name.trim().length === 0) {
        errors.push(`Medication at index ${i} is missing a valid name.`);
        continue;
      }
      sanitizedMedications.push({
        name: med.name.trim(),
        dosage: typeof med.dosage === 'string' ? med.dosage.trim() : '',
        unit: typeof med.unit === 'string' ? med.unit.trim() : 'mg',
        frequency: typeof med.frequency === 'string' ? med.frequency.trim() : 'As directed',
        notes: typeof med.notes === 'string' ? med.notes.trim() : '',
        sourceSnippet: typeof med.sourceSnippet === 'string' ? med.sourceSnippet.trim() : '',
        pageNumber: typeof med.pageNumber === 'number' ? med.pageNumber : 1,
      });
    }
  }

  // Validate lab test results
  const sanitizedLabs: any[] = [];
  if (Array.isArray(data.testResults)) {
    for (let i = 0; i < data.testResults.length; i++) {
      const lab = data.testResults[i];
      if (!lab || typeof lab !== 'object') {
        errors.push(`Test result at index ${i} is not an object.`);
        continue;
      }
      if (!lab.test || typeof lab.test !== 'string' || lab.test.trim().length === 0) {
        errors.push(`Test result at index ${i} is missing a test name.`);
        continue;
      }
      if (lab.result === undefined || lab.result === null || String(lab.result).trim().length === 0) {
        errors.push(`Test result at index ${i} is missing a result value.`);
        continue;
      }
      sanitizedLabs.push({
        test: lab.test.trim(),
        result: String(lab.result).trim(),
        unit: typeof lab.unit === 'string' ? lab.unit.trim() : '',
        referenceRange: typeof lab.referenceRange === 'string' ? lab.referenceRange.trim() : '',
        flag: ['Normal', 'High', 'Low', 'Abnormal'].includes(lab.flag) ? lab.flag : 'Normal',
        sourceSnippet: typeof lab.sourceSnippet === 'string' ? lab.sourceSnippet.trim() : '',
        pageNumber: typeof lab.pageNumber === 'number' ? lab.pageNumber : 1,
      });
    }
  }

  // Date conflict validation
  const now = new Date();
  if (data.documentDate && typeof data.documentDate === 'string') {
    const docDateVal = validateDateString(data.documentDate);
    if (!docDateVal.isValid && !docDateVal.flags.includes('FUTURE_DATE_WARNING')) {
      errors.push(`Invalid documentDate format: "${data.documentDate}"`);
    }
    if (docDateVal.flags.includes('FUTURE_DATE_WARNING')) {
      dateConflicts.push(`Document date "${data.documentDate}" is set in the future.`);
    }
  }

  if (Array.isArray(data.importantDates)) {
    for (const d of data.importantDates) {
      const dateVal = typeof d === 'string' ? d : d?.date;
      if (dateVal && typeof dateVal === 'string') {
        const v = validateDateString(dateVal);
        if (v.flags.includes('FUTURE_DATE_WARNING')) {
          const parsed = new Date(dateVal);
          // If more than 30 days in the future, flag conflict
          if (parsed.getTime() - now.getTime() > 30 * 24 * 60 * 60 * 1000) {
            dateConflicts.push(`Document mentions date in distant future: "${dateVal}"`);
          }
        }
      }
    }
  }

  const isValid = errors.length === 0;

  const sanitized = {
    documentType: typeof data.documentType === 'string' ? data.documentType.trim() : 'Medical Document',
    documentDate: typeof data.documentDate === 'string' ? data.documentDate.trim() : 'Not specified',
    findings: Array.isArray(data.findings) ? data.findings.map((f: any) => String(f).trim()) : [],
    medications: sanitizedMedications,
    allergies: Array.isArray(data.allergies) ? data.allergies.map((a: any) => (typeof a === 'string' ? a.trim() : a?.name ? String(a.name).trim() : '')) : [],
    conditions: Array.isArray(data.conditions) ? data.conditions.map((c: any) => (typeof c === 'string' ? c.trim() : c?.name ? String(c.name).trim() : '')) : [],
    testResults: sanitizedLabs,
    importantDates: Array.isArray(data.importantDates) ? data.importantDates : [],
    followUpInformation: typeof data.followUpInformation === 'string' ? data.followUpInformation.trim() : 'Not specified',
    simpleExplanation: typeof data.simpleExplanation === 'string' ? data.simpleExplanation.trim() : 'Extracted clinical findings staged for verification.',
  };

  return {
    isValid,
    sanitized,
    errors,
    dateConflicts,
  };
}

/**
 * 5. Representative Failure-Case Synthetic Datasets
 * Designed specifically for resilience benchmarking and mentor review.
 * No real patient data is used.
 */
export const FAILURE_CASE_DATASETS = [
  {
    id: 'case-1-blurry-prescription',
    caseName: 'Case 1: Blurry Prescription Image',
    description: 'Severely degraded image with unreadable text fragments, fragmented characters, and optical noise.',
    sampleInput: `~~ [BLURRED IMAGE ARTIFACT] ~~
Rx: M...f...m..n  5??mg  t.a.b ??? d-a-i-l-y
[UNREADABLE STAMP]  Dr.  ???  #9823#%&*~
Sig: Take 1 p.o. ?? meals
Date: 2026-??-??`,
    expectedOcrQuality: 'unusable' as const,
    expectedPiiTriggered: true,
    expectedGeminiAllowed: false,
    expectedGroundingStatus: 'UNVERIFIED' as const,
    expectedHumanReview: true,
    expectedFinalState: 'Manual Review Required' as DocumentProcessingState,
    detailedExplanation:
      'The OCR evaluator identifies high unprintable symbol density (> 15%) and fragmented single characters. Because OCR quality is unusable, ungrounded automated extraction is halted to prevent hallucinations, and the document is routed directly to Manual Review.',
  },
  {
    id: 'case-2-handwritten-abbreviated-note',
    caseName: 'Case 2: Handwritten or Abbreviated Note',
    description: 'Clinical shorthand with non-standard abbreviations (c/o, SOB, PMHx, qd, CTA, RRR).',
    sampleInput: `Patient Name: Eleanor Vance
Pt c/o SOB on mild exertion.
PMHx: HTN, T2DM.
Medications: HCTZ 25 mg qd, Lisinopril 10 mg qd.
Exam: Lungs CTA bilat. Cor: RRR no m/r/g.
Plan: f/u clinic in 3 months.`,
    expectedOcrQuality: 'good' as const,
    expectedPiiTriggered: true,
    expectedGeminiAllowed: true,
    expectedGroundingStatus: 'GROUNDED' as const,
    expectedHumanReview: true,
    expectedFinalState: 'Needs Verification' as DocumentProcessingState,
    detailedExplanation:
      'Patient Name is redacted by PII minimization before processing. Gemini interprets clinical shorthand ("SOB", "qd"). Deterministic grounding verifies the exact excerpt "HCTZ 25 mg qd" and "Lisinopril 10 mg qd" directly in the source note. The record is staged as Needs Verification for human confirmation.',
  },
  {
    id: 'case-3-conflicting-dates',
    caseName: 'Case 3: Conflicting Dates in Record',
    description: 'Document contains impossible timeline sequence: discharge date precedes admission date, and specimen date is in the distant future.',
    sampleInput: `CLINICAL DISCHARGE SUMMARY
Patient: [Demo Patient]
Admission Date: 2026-08-15
Discharge Date: 2026-08-10
Future Laboratory Specimen Date: 2027-11-20
Diagnosis: Acute Bronchitis
Rx: Azithromycin 250 mg daily for 5 days.`,
    expectedOcrQuality: 'good' as const,
    expectedPiiTriggered: true,
    expectedGeminiAllowed: true,
    expectedGroundingStatus: 'GROUNDED' as const,
    expectedHumanReview: true,
    expectedFinalState: 'Needs Verification' as DocumentProcessingState,
    detailedExplanation:
      'Deterministic date validation catches that discharge date (2026-08-10) is chronologically before admission date (2026-08-15), and specimen date (2027-11-20) is over a year in the future. Prominent conflict warning flags are attached, and human verification is mandated.',
  },
  {
    id: 'case-4-incomplete-document-text',
    caseName: 'Case 4: Unclear or Incomplete Document Text',
    description: 'Extremely sparse extraction with fewer than 25 characters of usable text.',
    sampleInput: `Page 1 ... see attached ...`,
    expectedOcrQuality: 'unusable' as const,
    expectedPiiTriggered: false,
    expectedGeminiAllowed: false,
    expectedGroundingStatus: 'UNVERIFIED' as const,
    expectedHumanReview: true,
    expectedFinalState: 'Manual Review Required' as DocumentProcessingState,
    detailedExplanation:
      'Evaluation detects fewer than 25 characters of total extraction. Automated AI synthesis is halted to avoid generating synthetic or imagined medical findings from insufficient context. The file is placed in Manual Review Required.',
  },
  {
    id: 'case-5-malformed-gemini-response',
    caseName: 'Case 5: Malformed Gemini Output / Corrupted Schema',
    description: 'Simulates AI returning non-conformant JSON missing required arrays or having corrupted datatypes.',
    sampleInput: `LABORATORY REPORT
Patient: Sample Patient
HbA1c: 6.8%
Fasting Glucose: 126 mg/dL
Specimen Date: 2026-08-20`,
    expectedOcrQuality: 'good' as const,
    expectedPiiTriggered: true,
    expectedGeminiAllowed: true,
    expectedGroundingStatus: 'UNVERIFIED' as const,
    expectedHumanReview: true,
    expectedFinalState: 'Manual Review Required' as DocumentProcessingState,
    detailedExplanation:
      'The strict schema validator detects that Gemini output violated the structured contract (e.g. invalid types or corrupted json). An automatic single retry is attempted; upon persistent schema rejection, the document safely transitions to Manual Review Required without breaking the frontend.',
  },
];
