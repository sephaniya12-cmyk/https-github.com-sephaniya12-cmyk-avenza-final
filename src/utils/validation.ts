import {
  GroundedMedication,
  GroundedLabResult,
  GroundedClinicalItem,
  SourceGrounding,
  FieldVerificationStatus,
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
 * Source Grounding Matcher: Locate raw snippet and calculate page / line references
 */
export function groundSnippet(
  query: string,
  rawDocumentText: string
): SourceGrounding & { flags: string[] } {
  if (!rawDocumentText || rawDocumentText.trim().length === 0 || !query || query.trim().length === 0) {
    return {
      flags: ['SOURCE_NOT_FOUND'],
    };
  }

  const cleanDoc = rawDocumentText;
  const cleanQuery = query.trim().toLowerCase();

  // Try exact or substring search
  const index = cleanDoc.toLowerCase().indexOf(cleanQuery);
  if (index !== -1) {
    // Determine page assuming ~2500 chars per page if multi-page text or page markers
    const textBefore = cleanDoc.substring(0, index);
    const pageMarkerMatches = textBefore.match(/--- PAGE (\d+) ---/g);
    let pageNumber = 1;
    if (pageMarkerMatches && pageMarkerMatches.length > 0) {
      const lastMatch = pageMarkerMatches[pageMarkerMatches.length - 1];
      const pNum = lastMatch.match(/--- PAGE (\d+) ---/);
      if (pNum) pageNumber = parseInt(pNum[1], 10);
    } else {
      pageNumber = Math.floor(index / 2500) + 1;
    }

    // Extract surrounding 80-character snippet for grounding
    const startSnippet = Math.max(0, index - 20);
    const endSnippet = Math.min(cleanDoc.length, index + query.length + 40);
    const rawSnippet = cleanDoc.substring(startSnippet, endSnippet).trim();

    return {
      pageNumber,
      rawSnippet: `"...${rawSnippet}..."`,
      flags: [],
    };
  }

  // Word-token fuzzy match for multi-word queries
  const words = cleanQuery.split(/\s+/).filter((w) => w.length > 3);
  for (const word of words) {
    const wordIdx = cleanDoc.toLowerCase().indexOf(word);
    if (wordIdx !== -1) {
      const startSnippet = Math.max(0, wordIdx - 20);
      const endSnippet = Math.min(cleanDoc.length, wordIdx + 60);
      return {
        pageNumber: Math.floor(wordIdx / 2500) + 1,
        rawSnippet: `"...${cleanDoc.substring(startSnippet, endSnippet).trim()}..."`,
        flags: ['PARTIAL_SOURCE_MATCH'],
      };
    }
  }

  return {
    flags: ['SOURCE_NOT_FOUND'],
  };
}

/**
 * Redact Direct Identifiers for Privacy Minimization (Phone, Email, SSN/ID)
 * Crucial rule: Never redact clinical values (medications, lab numbers, dates)
 */
export function minimizePatientDataForAI(rawText: string): { minimizedText: string; redactedCount: number } {
  let text = rawText;
  let count = 0;

  // 1. Redact Emails
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  text = text.replace(emailRegex, () => {
    count++;
    return '[REDACTED_EMAIL]';
  });

  // 2. Redact Phone Numbers (e.g., (123) 456-7890, +1-555-555-5555, 555-555-5555)
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  text = text.replace(phoneRegex, () => {
    count++;
    return '[REDACTED_PHONE]';
  });

  // 3. Redact Social Security / National ID numbers (e.g. XXX-XX-XXXX)
  const idRegex = /\b\d{3}-\d{2}-\d{4}\b/g;
  text = text.replace(idRegex, () => {
    count++;
    return '[REDACTED_ID]';
  });

  return { minimizedText: text, redactedCount: count };
}
