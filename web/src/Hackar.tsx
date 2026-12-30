// Hacker (#362): man står över minispelet och får bara veta vem man hackar.
export function Hackar({ name }: { name: string }) {
  return <p role="status" className="titta-pa-tv">Du hackar {name}. Titta på TV:n.</p>
}
