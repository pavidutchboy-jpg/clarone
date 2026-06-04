export enum Role {
  LANDLORD = 'LANDLORD',
  TENANT = 'TENANT',
  ADMIN = 'ADMIN',
}

export enum PropertyStatus {
  ACTIVE = 'ACTIVE',
  RENTED = 'RENTED',
  INACTIVE = 'INACTIVE',
}

export enum InvitationStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  EXPIRED = 'EXPIRED',
}

export enum VerifyStep {
  CONSENT = 'CONSENT',
  IDENTITY = 'IDENTITY',
  INCOME = 'INCOME',
  CREDIT = 'CREDIT',
  COMPLETE = 'COMPLETE',
}

export enum CheckStatus {
  PENDING = 'PENDING',
  PASSED = 'PASSED',
  FAILED = 'FAILED',
  MANUAL_REVIEW = 'MANUAL_REVIEW',
}

export enum Recommendation {
  APPROVE = 'APPROVE',
  REVIEW = 'REVIEW',
  DECLINE = 'DECLINE',
}
