// Varje lag har en egen form och ett nummer, så att färg aldrig behövs för att skilja dem åt.
export const teamName = (team: number) => `${['▲', '●', '■'][team]} Lag ${team + 1}`
