export const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:8000'
).replace(/\/+$/, '');

export const COLORES = [
  { id: 'verde', etiqueta: 'Aceptable', peso: 1, bg: 'bg-emerald-500', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
  { id: 'amarillo', etiqueta: 'Regular', peso: 2, bg: 'bg-amber-400', badge: 'bg-amber-400/20 text-amber-300 border-amber-400/40' },
  { id: 'naranja', etiqueta: 'Molesto', peso: 4, bg: 'bg-orange-500', badge: 'bg-orange-500/20 text-orange-300 border-orange-500/40' },
  { id: 'rosado', etiqueta: 'Peligroso', peso: 7, bg: 'bg-pink-500', badge: 'bg-pink-500/20 text-pink-300 border-pink-500/40' },
];