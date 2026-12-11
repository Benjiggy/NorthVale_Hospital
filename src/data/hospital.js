import { CalendarDays, GraduationCap, HeartHandshake, HeartPulse, TrendingUp, Wallet } from 'lucide-react'

// Central hospital config — change the name, contact details and branding here.
export const HOSPITAL = {
  name: 'Northvale General Hospital',
  short: 'Northvale',
  tagline: 'Care that starts with our people.',
  email: 'careers@northvale-hospital.example',
  phone: '+1 (555) 014-2200',
  address: '1200 Riverside Avenue, Northvale',
  founded: 1962,
  stats: [
    { value: '2,400+', label: 'Team members' },
    { value: '38', label: 'Specialties' },
    { value: '450', label: 'Inpatient beds' },
    { value: '94%', label: 'Staff would recommend us' },
  ],
}

export const BENEFITS = [
  { icon: Wallet, title: 'Competitive pay', text: 'Market-leading salaries reviewed every year, plus shift differentials and overtime.' },
  { icon: HeartPulse, title: 'Full health cover', text: 'Medical, dental and vision for you and your family from day one.' },
  { icon: GraduationCap, title: 'Learning budget', text: 'Up to $5,000 a year for courses, certifications and conferences.' },
  { icon: CalendarDays, title: 'Paid time off', text: '25+ days of annual leave, plus public holidays and wellbeing days.' },
  { icon: HeartHandshake, title: 'Wellbeing support', text: 'Free counselling, on-site gym and quiet rooms on every floor.' },
  { icon: TrendingUp, title: 'Clear career paths', text: 'Mentorship programs and internal promotion for over 60% of senior roles.' },
]

export const TESTIMONIALS = [
  { name: 'Amara O.', role: 'ICU Charge Nurse', years: 7, quote: 'I started here as a new graduate. The mentoring I got in my first year is the reason I am still in nursing.' },
  { name: 'Daniel K.', role: 'Emergency Physician', years: 4, quote: 'The ED is busy, but staffing is taken seriously. I can actually focus on my patients.' },
  { name: 'Priya S.', role: 'Clinical Pharmacist', years: 3, quote: 'Pharmacists sit on the ward rounds here. My input changes treatment plans every day.' },
]
