import { Invitation, Property, Report, VerificationSession } from './models'
import { InvitationStatus, Recommendation } from './enums'

export interface ApiResponse<T> {
  data?: T
  error?: string
  requestId: string
}

// Auth
export interface RegisterRequest {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  accessToken: string
  user: {
    id: string
    email: string
    firstName: string
    lastName: string
    role: string
  }
}

// Landlord
export interface CreatePropertyRequest {
  address: string
  unit?: string
  city: string
  province: string
  postalCode: string
  monthlyRent: number
}

export interface InviteTenantRequest {
  propertyId: string
  tenantEmail: string
}

export interface InvitationWithProgress extends Invitation {
  session?: Pick<VerificationSession, 'step'>
}

// Verify (tenant flow)
export interface VerifyContext {
  propertyAddress: string
  landlordName: string
  tenantEmail: string
  expiresAt: Date
  status: InvitationStatus
  currentStep?: string
}

export interface FlinksConnectResponse {
  iframeUrl: string
}

// Reports
export interface ReportSummary {
  id: string
  propertyAddress: string
  tenantEmail: string
  overallScore: number
  recommendation: Recommendation
  createdAt: Date
}

export interface ReportDetail extends Report {
  incomeData?: {
    avgMonthlyIncome: number
    incomeType: string
    monthsOfHistory: number
    incomeVolatility: number
  }
  creditData?: {
    scoreBand: string
    tradelineCount: number
    derogatoryMarks: number
  }
  identityData?: {
    result: string
    idType?: string
  }
  fraudFlagDescriptions: { code: string; description: string }[]
  property: Property
}
