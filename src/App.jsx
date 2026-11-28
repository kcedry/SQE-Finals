import { useState } from 'react'
import { calculateLetterGrade } from './utils/gradeCalculator'

export default function App() {
  const [grades, setGrades] = useState('85, 90, 72')

  const values = grades
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part !== '')
    .map(Number)

  let averageText = ''
  let letterText = ''
  let errorText = ''

  if (values.length === 0) {
    errorText = 'Enter at least one grade.'
  } else if (values.some((value) => !Number.isFinite(value) || value < 0 || value > 100)) {
    errorText = 'Grades must be numbers between 0 and 100.'
  } else {
    const average = values.reduce((sum, value) => sum + value, 0) / values.length
    averageText = average.toFixed(2)
    letterText = calculateLetterGrade(average)
  }

  return (
    <main className="app">
      <h1>Average Grade Calculator</h1>
      <p>Enter grades separated by commas to see the average.</p>

      <label htmlFor="grades">Grades</label>
      <input
        id="grades"
        type="text"
        value={grades}
        onChange={(event) => setGrades(event.target.value)}
      />

      <div className="result">
        <p>Average: <strong data-testid="average">{averageText}</strong></p>
        <p>Letter grade: <strong data-testid="letter">{letterText}</strong></p>
      </div>

      {errorText && <p className="error" role="alert">{errorText}</p>}
    </main>
  )
}
