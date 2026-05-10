import { Loader2 } from 'lucide-react'

export default function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`${className} spin`} aria-hidden="true" />
}
