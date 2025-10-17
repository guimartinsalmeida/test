export interface Folio {
  id: string
  codigo: string
  fechaRegistro: string
  fechaAdmision?: string
  fechaAlta?: string
  estado: 'Registrado' | 'Admitido' | 'Hospitalizado' | 'Dado de alta'
  hospital: string
  doctor: string
  paciente: string
  diagnostico: string
  tratamiento: string
  observaciones?: string
}

export const mockFolios: Folio[] = [
  {
    id: '1',
    codigo: 'FOL-2024-001',
    fechaRegistro: '2024-01-15',
    fechaAdmision: '2024-01-16',
    estado: 'Hospitalizado',
    hospital: 'Hospital Universitario Central',
    doctor: 'Dr. Carlos Mendoza',
    paciente: 'María González López',
    diagnostico: 'Hipertensión arterial esencial',
    tratamiento: 'Losartán 50mg, Hidroclorotiazida 25mg',
    observaciones: 'Paciente estable, responde bien al tratamiento inicial'
  },
  {
    id: '2',
    codigo: 'FOL-2024-002',
    fechaRegistro: '2024-01-14',
    fechaAdmision: '2024-01-14',
    fechaAlta: '2024-01-20',
    estado: 'Dado de alta',
    hospital: 'Centro Médico Metropolitano',
    doctor: 'Dra. Ana Rodríguez',
    paciente: 'Juan Carlos Pérez',
    diagnostico: 'Apendicitis aguda',
    tratamiento: 'Apendicectomía laparoscópica, Antibioticoterapia',
    observaciones: 'Cirugía exitosa, recuperación sin complicaciones'
  },
  {
    id: '3',
    codigo: 'FOL-2024-003',
    fechaRegistro: '2024-01-13',
    estado: 'Registrado',
    hospital: 'Hospital Santa María',
    doctor: 'Dr. Luis Fernando Castro',
    paciente: 'Carmen Ruiz Jiménez',
    diagnostico: 'Diabetes mellitus tipo 2',
    tratamiento: 'Metformina 850mg, Control dietético',
    observaciones: 'Primera consulta, educación sobre autocuidado'
  },
  {
    id: '4',
    codigo: 'FOL-2024-004',
    fechaRegistro: '2024-01-12',
    fechaAdmision: '2024-01-13',
    estado: 'Admitido',
    hospital: 'Centro Médico Universitario',
    doctor: 'Dr. Roberto Silva',
    paciente: 'Ana Lucía Martínez',
    diagnostico: 'Neumonía comunitaria',
    tratamiento: 'Ceftriaxona IV, Soporte respiratorio',
    observaciones: 'Admisión por dificultad respiratoria, estable'
  },
  {
    id: '5',
    codigo: 'FOL-2024-005',
    fechaRegistro: '2024-01-11',
    fechaAdmision: '2024-01-11',
    fechaAlta: '2024-01-18',
    estado: 'Dado de alta',
    hospital: 'Centro de Salud Regional',
    doctor: 'Dra. Patricia Morales',
    paciente: 'Diego Fernández Vega',
    diagnostico: 'Fractura de radio distal',
    tratamiento: 'Reducción cerrada, Inmovilización con yeso',
    observaciones: 'Fractura reducida exitosamente, seguimiento ambulatorio'
  },
  {
    id: '6',
    codigo: 'FOL-2024-006',
    fechaRegistro: '2024-01-10',
    fechaAdmision: '2024-01-11',
    estado: 'Hospitalizado',
    hospital: 'Clínica del Centro',
    doctor: 'Dr. Alejandro Ramírez',
    paciente: 'Elena Vargas Soto',
    diagnostico: 'Infarto agudo de miocardio',
    tratamiento: 'Angioplastia primaria, Antiagregantes',
    observaciones: 'Procedimiento exitoso, evolución favorable'
  },
  {
    id: '7',
    codigo: 'FOL-2024-007',
    fechaRegistro: '2024-01-09',
    estado: 'Registrado',
    hospital: 'Hospital Infantil',
    doctor: 'Dra. Sofía Guerrero',
    paciente: 'Pablo Jiménez Torres',
    diagnostico: 'Asma bronquial',
    tratamiento: 'Salbutamol inhalado, Corticoides',
    observaciones: 'Crisis asmática leve, tratamiento ambulatorio'
  },
  {
    id: '8',
    codigo: 'FOL-2024-008',
    fechaRegistro: '2024-01-08',
    fechaAdmision: '2024-01-09',
    estado: 'Admitido',
    hospital: 'Hospital de Veteranos',
    doctor: 'Dr. Fernando López',
    paciente: 'Isabel Hernández Cruz',
    diagnostico: 'Colelitiasis sintomática',
    tratamiento: 'Colecistectomía laparoscópica programada',
    observaciones: 'Preparación preoperatoria, cirugía programada'
  }
]

export const statusColors = {
  'Registrado': 'bg-blue-100 text-blue-700',
  'Admitido': 'bg-yellow-100 text-yellow-700',
  'Hospitalizado': 'bg-red-100 text-red-700',
  'Dado de alta': 'bg-green-100 text-green-700'
} as const