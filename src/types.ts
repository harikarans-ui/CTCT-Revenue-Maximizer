/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserStatus {
  TRIAL = 'trial',
  ACTIVE = 'active',
  LAPSED = 'lapsed',
}

export enum ActivityType {
  LOGIN = 'login',
  CAMPAIGN_CREATED = 'campaign_created',
  CONTACT_ADDED = 'contact_added',
  EMAIL_SENT = 'email_sent',
  TRIAL_EXPIRED = 'trial_expired',
}

export interface Activity {
  id: string;
  type: ActivityType;
  timestamp: string;
  description: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  trialStartDate: string;
  trialEndDate: string;
  lastActivityDate: string;
  activities: Activity[];
  revenueGenerated: number;
  discountOffered?: number;
  discountReason?: string;
}

export interface DiscountRecommendation {
  contactId: string;
  discountPercentage: number;
  reason: string;
  suggestedMessage: string;
}
