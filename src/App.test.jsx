import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

describe('Average Grade Calculator screen', () => {
  it('shows the average for the starting grades', () => {
    render(<App />)
    expect(screen.getByTestId('average')).toHaveTextContent('82.33')
    expect(screen.getByTestId('letter')).toHaveTextContent('B')
  })

  it('updates the average when grades are entered', async () => {
    const user = userEvent.setup()
    render(<App />)
    const input = screen.getByLabelText('Grades')
    await user.clear(input)
    await user.type(input, '90, 100')
    expect(screen.getByTestId('average')).toHaveTextContent('95.00')
    expect(screen.getByTestId('letter')).toHaveTextContent('A')
  })

  it('shows an error when a grade is outside the range', async () => {
    const user = userEvent.setup()
    render(<App />)
    const input = screen.getByLabelText('Grades')
    await user.clear(input)
    await user.type(input, '150')
    expect(await screen.findByRole('alert')).toHaveTextContent('between 0 and 100')
  })
})
