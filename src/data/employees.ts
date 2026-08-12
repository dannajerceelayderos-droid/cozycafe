// ============================================================
// Hireable café employees — they auto-serve waiting guests.
// ============================================================

export interface Employee {
  id: string;
  name: string;
  role: string;
  cost: number;
  /** seconds between auto-serves */
  interval: number;
  /** star quality of the drinks they make */
  stars: number;
  skin: string;
  hair: string;
  apron: string;
  blurb: string;
}

export const EMPLOYEES: Employee[] = [
  {
    id: 'pip', name: 'Pip', role: 'Trainee', cost: 450,
    interval: 15, stars: 3, skin: '#f2cbaa', hair: '#5b4636', apron: '#a7bd97',
    blurb: 'Serves a waiting guest about every 15s at ⭐⭐⭐.',
  },
  {
    id: 'rosa', name: 'Rosa', role: 'Barista', cost: 1050,
    interval: 12, stars: 4, skin: '#e7b088', hair: '#8a5a3a', apron: '#e7b4ad',
    blurb: 'Serves about every 12s at ⭐⭐⭐⭐.',
  },
  {
    id: 'sol', name: 'Sol', role: 'Head Barista', cost: 2200,
    interval: 10, stars: 5, skin: '#c98a63', hair: '#241a12', apron: '#f0c3a0',
    blurb: 'Serves about every 10s at ⭐⭐⭐⭐⭐.',
  },
  {
    id: 'juno', name: 'Juno', role: 'Pastry Chef', cost: 1600,
    interval: 11, stars: 4, skin: '#f6d0b8', hair: '#c96f6f', apron: '#f4d9a0',
    blurb: 'A cheerful helper who serves about every 11s at ⭐⭐⭐⭐.',
  },
];

export const EMPLOYEE_MAP: Record<string, Employee> =
  Object.fromEntries(EMPLOYEES.map((e) => [e.id, e]));
