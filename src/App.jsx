import { useState } from 'react'
import { calculateLetterGrade, gradePoints } from './utils/gradeCalculator'

export default function App() {
  const [score, setScore] = useState(85)

  let letterText = ''
  let pointsText = ''
  let errorText = ''

  try {
    letterText = calculateLetterGrade(score)
    pointsText = gradePoints(letterText).toFixed(1)
  } catch (error) {
    errorText = error.message
  }

  function handleChange(event) {
    const value = event.target.value
    setScore(value === '' ? '' : Number(value))
  }

  return (
    <main className="app">
      <h1>Grade Calculator</h1>
      <p>Enter a score from 0 to 100 to see the letter grade.</p>

      <label htmlFor="score">Score</label>
      <input
        id="score"
        type="number"
        value={score}
        onChange={handleChange}
      />

      <div className="result">
        <p>Letter grade: <strong data-testid="letter">{letterText}</strong></p>
        <p>Grade points: <strong data-testid="points">{pointsText}</strong></p>
      </div>

      {errorText && <p className="error" role="alert">{errorText}</p>}
    </main>
  )
}
