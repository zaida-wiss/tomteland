// Spelet körs i Sverige, så "natten" följer svensk tid oavsett var servern står.
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Stockholm', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit'
})

// Senaste midnatt. Natten då klockan ställs om kan svaret slå en timme fel, vilket inte spelar någon roll här.
export function lastMidnight(now: number) {
  const [hours, minutes, seconds] = clock.format(now).split(':').map(Number)
  return now - now % 1000 - ((hours * 60 + minutes) * 60 + seconds) * 1000
}
