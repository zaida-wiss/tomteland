import { useEffect } from 'react'
import { startJulmusik } from './julmusik'

// Julmusik i bakgrunden på TV:n, genom hela spelet och under samtliga minispel (#1109). Syns inte.
export function Julmusik() {
  useEffect(() => startJulmusik(), [])
  return null
}
