/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Contact, UserStatus, ActivityType } from './types';
import { subDays, addDays } from 'date-fns';

export const MOCK_CONTACTS: Contact[] = [
  {
    id: '1',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    status: UserStatus.TRIAL,
    trialStartDate: subDays(new Date(), 10).toISOString(),
    trialEndDate: addDays(new Date(), 4).toISOString(),
    lastActivityDate: subDays(new Date(), 2).toISOString(),
    activities: [
      { id: 'a1', type: ActivityType.LOGIN, timestamp: subDays(new Date(), 10).toISOString(), description: 'First login' },
      { id: 'a2', type: ActivityType.CONTACT_ADDED, timestamp: subDays(new Date(), 8).toISOString(), description: 'Added 50 contacts' },
    ],
    revenueGenerated: 0,
  },
  {
    id: '2',
    name: 'Bob Smith',
    email: 'bob@example.com',
    status: UserStatus.TRIAL,
    trialStartDate: subDays(new Date(), 13).toISOString(),
    trialEndDate: addDays(new Date(), 1).toISOString(),
    lastActivityDate: subDays(new Date(), 5).toISOString(),
    activities: [
      { id: 'b1', type: ActivityType.LOGIN, timestamp: subDays(new Date(), 13).toISOString(), description: 'First login' },
    ],
    revenueGenerated: 0,
  },
  {
    id: '3',
    name: 'Charlie Brown',
    email: 'charlie@example.com',
    status: UserStatus.ACTIVE,
    trialStartDate: subDays(new Date(), 45).toISOString(),
    trialEndDate: subDays(new Date(), 31).toISOString(),
    lastActivityDate: new Date().toISOString(),
    activities: [
      { id: 'c1', type: ActivityType.EMAIL_SENT, timestamp: new Date().toISOString(), description: 'Sent weekly newsletter' },
    ],
    revenueGenerated: 150,
  },
  {
    id: '4',
    name: 'Diana Prince',
    email: 'diana@example.com',
    status: UserStatus.TRIAL,
    trialStartDate: subDays(new Date(), 2).toISOString(),
    trialEndDate: addDays(new Date(), 12).toISOString(),
    lastActivityDate: new Date().toISOString(),
    activities: [
      { id: 'd1', type: ActivityType.CAMPAIGN_CREATED, timestamp: new Date().toISOString(), description: 'Created first campaign' },
    ],
    revenueGenerated: 0,
  },
];
