import { describe, expect, it } from 'vitest'
import {
  calculateLetterGrade,
  calculateGPA,
  classifyGPA,
  gradePoints,
} from './gradeCalculator'

describe('calculateLetterGrade', () => {
  // Valid input - the happy path.
  it('returns A for a high valid score', () => {
    expect(calculateLetterGrade(95)).toBe('A')
    expect(calculateLetterGrade(100)).toBe('A')
  })

  // Alternative outcome + boundary behaviour.
  it('returns the correct band for other scores and lower boundaries', () => {
    expect(calculateLetterGrade(85)).toBe('B')
    expect(calculateLetterGrade(72)).toBe('C')
    expect(calculateLetterGrade(65)).toBe('D')
    expect(calculateLetterGrade(40)).toBe('F')
    expect(calculateLetterGrade(90)).toBe('A')
    expect(calculateLetterGrade(89.99)).toBe('B')
    expect(calculateLetterGrade(0)).toBe('F')
  })

  // Invalid input / boundary checks.
  it('rejects scores outside 0-100 and non-numeric values', () => {
    expect(() => calculateLetterGrade(-1)).toThrow(RangeError)
    expect(() => calculateLetterGrade(101)).toThrow(RangeError)
    expect(() => calculateLetterGrade('95')).toThrow(TypeError)
    expect(() => calculateLetterGrade(NaN)).toThrow(TypeError)
  })
})

describe('gradePoints', () => {
  it('maps letter grades to the 4.0 scale and is case-insensitive', () => {
    expect(gradePoints('A')).toBe(4)
    expect(gradePoints('c')).toBe(2)
    expect(gradePoints('F')).toBe(0)
  })

  it('rejects unknown letters', () => {
    expect(() => gradePoints('Z')).toThrow(RangeError)
  })
})

describe('calculateGPA', () => {
  it('computes a simple unweighted average', () => {
    const gpa = calculateGPA([
      { name: 'Math', score: 95, credits: 3 },
      { name: 'History', score: 85, credits: 3 },
    ])
    expect(gpa).toBe(3.5)
  })

  it('weights courses by credits (alternative outcome)', () => {
    const gpa = calculateGPA([
      { name: 'Math', score: 90, credits: 4 },
      { name: 'Lab', score: 60, credits: 2 },
    ])
    // (4.0*4 + 1.0*2) / 6 = 3.0
    expect(gpa).toBe(3)
  })

  it('rejects an empty list and malformed courses (invalid input)', () => {
    expect(() => calculateGPA([])).toThrow(TypeError)
    expect(() => calculateGPA([{ name: 'Math', score: 90, credits: 0 }])).toThrow(RangeError)
    expect(() => calculateGPA([{ name: 'Math', score: 'A', credits: 3 }])).toThrow(TypeError)
  })
})

describe('classifyGPA', () => {
  it('classifies standing across boundaries', () => {
    expect(classifyGPA(3.5)).toBe("Dean's List")
    expect(classifyGPA(2.4)).toBe('Good Standing')
    expect(classifyGPA(1.9)).toBe('Academic Probation')
  })

  it('rejects GPAs outside 0-4', () => {
    expect(() => classifyGPA(-0.1)).toThrow(RangeError)
    expect(() => classifyGPA(4.1)).toThrow(RangeError)
  })
})
