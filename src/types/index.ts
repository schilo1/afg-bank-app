export interface AccountRecordFormData {
  codeSuccursale: string
  numeroCompte: string
  numeroClient: string
  nomDuCompte: string
  dateOuverture: string
  classeDeCompte: string
  customerType: string
  rm: string
  checkerName: string
  dateDeTraitement: string
  anomalies?: string
  anomaliesIdentifiees?: string
  statut: string
  deadline?: string
  dateDeCorrection?: string
  reseauAgence: string
  autresObservations?: string
}

export interface Creator {
  id: string
  name: string | null
  email: string
}

export interface AccountRecord extends AccountRecordFormData {
  id: string
  numero: number
  createdAt: Date
  updatedAt: Date
  createdBy?: string | null
  creator?: Creator | null
}

export interface User {
  id: string
  email: string
  name?: string | null
  role: 'user' | 'superuser' | 'admin'
}
