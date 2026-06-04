import {
  Role,
  PropertyStatus,
  InvitationStatus,
  VerifyStep,
  CheckStatus,
  Recommendation,
} from './enums'

export interface User {
  id: string
  email: string
  role: Role
  firstName: string
  lastName: string
  phone?: string
  emailVerified: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Property {
  id: string
  landlordId: string
  address: string
  unit?: string
  city: string
  province: string
  postalCode: string
  monthlyRent: number
  status: PropertyStatus
  createdAt: Date
}

export interface Invitation {
  id: string
  landlordId: string
  propertyId: string
  tenantEmail: string
  token: string
  status: InvitationStatus
  expiresAt: Date
  createdAt: Date
  property?: Property
}

export interface VerificationSession {
  id: string
  invitationId: string
  tenantEmail: string
  step: VerifyStep
  consentGivenAt?: Date
  identityStatus: CheckStatus
  identityProvider?: string
  identityRef?: string
  incomeStatus: CheckStatus
  incomeProvider?: string
  incomeRef?: string
  creditStatus: CheckStatus
  creditRef?: string
  fraudScore?: number
  fraudFlags: string[]
  createdAt: Date
  updatedAt: Date
}

export interface Report {
  id: string
  sessionId: string
  landlordId: string
  propertyId: string
  tenantEmail: string
  overallScore: number
  recommendation: Recommendation
  sealHash: string
  pdfStorageKey: string
  viewCount: number
  createdAt: Date
}

export interface IncomeData {
  avgMonthlyIncome: number
  largestMonthlyIncome: number
  incomeVolatility: number
  employerCount: number
  incomeType: 'employed' | 'self-employed' | 'gig' | 'mixed'
  monthsOfHistory: number
}
