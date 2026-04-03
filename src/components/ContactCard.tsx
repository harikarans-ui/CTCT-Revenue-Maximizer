/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Contact, UserStatus } from '../types';
import { Calendar, Mail, TrendingUp, Zap } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '../lib/utils';

interface ContactCardProps {
  contact: Contact;
  onBoost: (contact: Contact) => void;
  isBoosting?: boolean;
  key?: string;
}

export default function ContactCard({ contact, onBoost, isBoosting }: ContactCardProps) {
  const daysLeft = Math.max(0, Math.ceil((new Date(contact.trialEndDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)));
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-200 transition-colors group"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h4 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">{contact.name}</h4>
          <p className="text-sm text-slate-500 flex items-center mt-1">
            <Mail className="w-3 h-3 mr-1" /> {contact.email}
          </p>
        </div>
        <span className={cn(
          "px-2.5 py-1 rounded-full text-xs font-medium",
          contact.status === UserStatus.ACTIVE ? "bg-green-100 text-green-700" : 
          contact.status === UserStatus.TRIAL ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-700"
        )}>
          {contact.status.toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-slate-50 p-2 rounded-lg">
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Trial Ends In</p>
          <p className="text-sm font-semibold text-slate-700 flex items-center">
            <Calendar className="w-3 h-3 mr-1 text-blue-500" /> {daysLeft} days
          </p>
        </div>
        <div className="bg-slate-50 p-2 rounded-lg">
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Last Activity</p>
          <p className="text-sm font-semibold text-slate-700">
            {formatDistanceToNow(new Date(contact.lastActivityDate))} ago
          </p>
        </div>
      </div>

      {contact.discountOffered ? (
        <div className="bg-blue-50 border border-blue-100 p-3 rounded-xl mb-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-blue-700 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" /> {contact.discountOffered}% Discount Offered
            </span>
          </div>
          <p className="text-[11px] text-blue-600 italic">"{contact.discountReason}"</p>
        </div>
      ) : (
        <button
          onClick={() => onBoost(contact)}
          disabled={isBoosting}
          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-xl text-sm font-semibold flex items-center justify-center transition-all shadow-lg shadow-blue-200"
        >
          {isBoosting ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
            />
          ) : <Zap className="w-4 h-4 mr-2" />}
          {isBoosting ? 'Analyzing...' : 'Boost Conversion'}
        </button>
      )}
    </motion.div>
  );
}
