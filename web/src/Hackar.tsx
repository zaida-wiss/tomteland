// Tjuvknep (#362, `hacker` i koden): man står över minispelet och får bara veta mot vem.
export function Hackar({ name }: { name: string }) {
  return <p role="status" className="titta-pa-tv">Du gör ett tjuvknep mot {name}. Titta på TV:n.</p>
}
