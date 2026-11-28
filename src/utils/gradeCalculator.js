/**
 * Pure grade-calculation logic for the SQE Final Project.
 *
 * Keeping the logic in a separate module (instead of inside a component)
 * makes it straightforward to unit-test different inputs and outcomes and
 * to reach a high coverage percentage.
 */

const LETTER_GRADES = Object.freeze([
  { min: 90, letter: 'A', points: 4.0 },
  { min: 80, letter: 'B', points: 3.0 },
  { min: 70, letter: 'C', points: 2.0 },
  { min: 60, letter: 'D', points: 1.0 },
  { min: 0, letter: 'F', points: 0.0 },
])

/**
 * Convert a numeric percentage (0-100) into a letter grade.
 * Boundary values belong to the higher band (90 -> A, 80 -> B, ...).
 *
 * @param {number} score numeric percentage
 * @returns {'A'|'B'|'C'|'D'|'F'}
 * @throws {TypeError} when score is not a finite number
 * @throws {RangeError} when score is outside 0-100
 */
export function calculateLetterGrade(score) {
  if (typeof score !== 'number' || !Number.isFinite(score)) {
    throw new TypeError('Score must be a finite number.')
  }
  if (score < 0 || score > 100) {
    throw new RangeError('Score must be between 0 and 100.')
  }
  return LETTER_GRADES.find((band) => score >= band.min).letter
}

/**
 * Map a letter grade onto grade points (4.0 scale).
 *
 * @param {string} letter letter grade, case-insensitive
 * @returns {number} grade points
 * @throws {RangeError} when the letter is not a valid grade
 */
export function gradePoints(letter) {
  const band = LETTER_GRADES.find(
    (entry) => entry.letter === String(letter).toUpperCase(),
  )
  if (!band) {
    throw new RangeError(`Unknown letter grade: ${letter}`)
  }
  return band.points
}

/**
 * Calculate a credit-weighted GPA from a list of courses.
 *
 * @param {Array<{name: string, score: number, credits: number}>} courses
 * @returns {number} GPA rounded to two decimal places
 * @throws {TypeError|RangeError} when a course is malformed
 */
export function calculateGPA(courses) {
  if (!Array.isArray(courses) || courses.length === 0) {
    throw new TypeError('At least one course is required.')
  }

  let weightedPoints = 0
  let totalCredits = 0

  for (const course of courses) {
    if (!course || typeof course.score !== 'number' || typeof course.credits !== 'number') {
      throw new TypeError('Each course needs numeric score and credits.')
    }
    if (!Number.isFinite(course.credits) || course.credits <= 0) {
      throw new RangeError('Credits must be a positive finite number.')
    }
    weightedPoints += gradePoints(calculateLetterGrade(course.score)) * course.credits
    totalCredits += course.credits
  }

  return Math.round((weightedPoints / totalCredits) * 100) / 100
}

/**
 * Classify a GPA into an academic standing.
 *
 * @param {number} gpa value on a 0.0 - 4.0 scale
 * @returns {string} standing label
 * @throws {RangeError} when gpa is outside 0-4
 */
export function classifyGPA(gpa) {
  if (typeof gpa !== 'number' || !Number.isFinite(gpa) || gpa < 0 || gpa > 4) {
    throw new RangeError('GPA must be a finite number between 0 and 4.')
  }
  if (gpa >= 3.5) return "Dean's List"
  if (gpa >= 2.0) return 'Good Standing'
  return 'Academic Probation'
}

/**
 * NEW: classify honors standing.
 * Intentionally left without unit tests for the Part 8 quality-gate demo.
 */
export function classifyHonors(score, withHonors) {
  if (withHonors && score >= 90) return 'With Honors'
  if (score >= 75) return 'Pass'
  return 'No Honors'
}
