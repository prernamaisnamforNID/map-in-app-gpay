// Date and time wording used in the list and the payment details.

function toDate(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// "20 December"
export function formatDay(date: string): string {
  return toDate(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })
}

// "20 December 2026, 6:42 pm"
export function formatDateTime(date: string, time: string): string {
  const day = toDate(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  const [h, m] = time.split(':').map(Number)
  const hour = h % 12 === 0 ? 12 : h % 12
  return `${day}, ${hour}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}
