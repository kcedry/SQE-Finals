import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

describe('Grade Calculator screen', () => {
  it('shows the grade for the starting score', () => {
    render(<App />)
    expect(screen.getByTestId('letter')).toHaveTextContent('B')
    expect(screen.getByTestId('points')).toHaveTextContent('3.0')
  })

  it('updates the grade when a new score is entered', async () => {
    const user = userEvent.setup()
    render(<App />)
    const input = screen.getByLabelText('Score')
    await user.clear(input)
    await user.type(input, '95')
    expect(screen.getByTestId('letter')).toHaveTextContent('A')
    expect(screen.getByTestId('points')).toHaveTextContent('4.0')
  })

  it('shows an error when the score is outside the range', async () => {
    const user = userEvent.setup()
    render(<App />)
    const input = screen.getByLabelText('Score')
    await user.clear(input)
    await user.type(input, '150')
    expect(await screen.findByRole('alert')).toHaveTextContent('between 0 and 100')
  })
})
