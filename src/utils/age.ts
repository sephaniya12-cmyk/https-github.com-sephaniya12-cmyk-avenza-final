/**
 * Deterministic Age Calculation Utility
 * Compliant with exact healthcare rules:
 * - Deterministically calculates age from DOB
 * - Never uses AI for age calculation
 * - Correctly handles birthdays, leap years, future dates, and invalid dates
 */

export interface AgeCalculationResult {
  age: number;
  isValid: boolean;
  isFutureDate: boolean;
  isTodayBirthday: boolean;
  formattedText: string;
  error?: string;
}

export function calculateDeterministicAge(dobString?: string | null, referenceDate: Date = new Date()): AgeCalculationResult {
  if (!dobString || typeof dobString !== 'string' || dobString.trim() === '') {
    return {
      age: 0,
      isValid: false,
      isFutureDate: false,
      isTodayBirthday: false,
      formattedText: 'Not provided',
      error: 'Date of birth is required'
    };
  }

  // Parse YYYY-MM-DD or standard ISO date string
  const parts = dobString.split(/[-/]/);
  if (parts.length !== 3) {
    return {
      age: 0,
      isValid: false,
      isFutureDate: false,
      isTodayBirthday: false,
      formattedText: 'Invalid Date',
      error: 'Date format must be YYYY-MM-DD'
    };
  }

  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // 0-indexed month
  const day = parseInt(parts[2], 10);

  if (isNaN(year) || isNaN(month) || isNaN(day) || year < 1890 || month < 0 || month > 11 || day < 1 || day > 31) {
    return {
      age: 0,
      isValid: false,
      isFutureDate: false,
      isTodayBirthday: false,
      formattedText: 'Invalid Date',
      error: 'Invalid year, month, or day values'
    };
  }

  const birthDate = new Date(year, month, day);

  // Check if date was adjusted by JavaScript Date object (e.g. Feb 30 -> Mar 2)
  if (birthDate.getFullYear() !== year || birthDate.getMonth() !== month || birthDate.getDate() !== day) {
    return {
      age: 0,
      isValid: false,
      isFutureDate: false,
      isTodayBirthday: false,
      formattedText: 'Invalid Date',
      error: 'Invalid day for the specified month (e.g., leap year validation)'
    };
  }

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth();
  const refDay = referenceDate.getDate();

  // Check future date
  if (
    birthDate.getTime() >
    new Date(refYear, refMonth, refDay, 23, 59, 59, 999).getTime()
  ) {
    return {
      age: 0,
      isValid: false,
      isFutureDate: true,
      isTodayBirthday: false,
      formattedText: 'Future Date',
      error: 'Date of birth cannot be in the future'
    };
  }

  let age = refYear - year;
  const monthDiff = refMonth - month;
  const isTodayBirthday = (monthDiff === 0 && refDay === day);

  // If birth month has not arrived yet this year, or birth month is this month but birth day hasn't arrived
  if (monthDiff < 0 || (monthDiff === 0 && refDay < day)) {
    age--;
  }

  if (age < 0) {
    age = 0;
  }

  return {
    age,
    isValid: true,
    isFutureDate: false,
    isTodayBirthday,
    formattedText: `${age} ${age === 1 ? 'year' : 'years'} old`
  };
}

export function isElderlyAge(age: number): boolean {
  return age >= 60;
}
