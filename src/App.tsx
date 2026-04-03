/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  TrendingUp, 
  Clock, 
  DollarSign, 
  Search, 
  Filter, 
  Plus, 
  ArrowRight,
  Zap,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { MOCK_CONTACTS } from './constants';
import { Contact, UserStatus, DiscountRecommendation } from './types';
import StatsCard from './components/StatsCard';
import ContactCard from './components/ContactCard';
import { getDiscountRecommendation } from './services/geminiService';
import { cn } from './lib/utils';

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>(MOCK_CONTACTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<UserStatus | 'all'>('all');
  const [isBoostingAll, setIsBoostingAll] = useState(false);
  const [boostingContactId, setBoostingContactId] = useState<string | null>(null);
  const [showNotification, setShowNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const filteredContacts = useMemo(() => {
    return contacts.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           c.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterStatus === 'all' || c.status === filterStatus;
      return matchesSearch && matchesFilter;
    });
  }, [contacts, searchTerm, filterStatus]);

  const stats = useMemo(() => {
    const trial = contacts.filter(c => c.status === UserStatus.TRIAL).length;
    const active = contacts.filter(c => c.status === UserStatus.ACTIVE).length;
    const revenue = contacts.reduce((sum, c) => sum + c.revenueGenerated, 0);
    const potentialRevenue = contacts
      .filter(c => c.status === UserStatus.TRIAL)
      .reduce((sum, c) => sum + 50, 0); // Assuming $50/mo conversion value

    return { trial, active, revenue, potentialRevenue };
  }, [contacts]);

  const chartData = useMemo(() => {
    return [
      { name: 'Current Revenue', value: stats.revenue, fill: '#10b981' },
      { name: 'Potential Boost', value: stats.potentialRevenue, fill: '#3b82f6' },
    ];
  }, [stats]);

  const handleBoost = async (contact: Contact) => {
    setBoostingContactId(contact.id);
    try {
      const recommendation = await getDiscountRecommendation(contact);
      setContacts(prev => prev.map(c => 
        c.id === contact.id 
          ? { 
              ...c, 
              discountOffered: recommendation.discountPercentage, 
              discountReason: recommendation.reason 
            } 
          : c
      ));
      setShowNotification({ 
        message: `AI recommended ${recommendation.discountPercentage}% discount for ${contact.name}`, 
        type: 'success' 
      });
      setTimeout(() => setShowNotification(null), 5000);
    } catch (error) {
      console.error('Error getting recommendation:', error);
      setShowNotification({ message: 'Failed to get AI recommendation', type: 'info' });
    } finally {
      setBoostingContactId(null);
    }
  };

  const handleBoostAll = async () => {
    setIsBoostingAll(true);
    const trialUsers = contacts.filter(c => c.status === UserStatus.TRIAL && !c.discountOffered);
    
    for (const user of trialUsers) {
      await handleBoost(user);
    }
    
    setIsBoostingAll(false);
    setShowNotification({ message: 'AI analysis complete for all trial users', type: 'success' });
  };

  const [showAddModal, setShowAddModal] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', email: '' });

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    const contact: Contact = {
      id: Math.random().toString(36).substr(2, 9),
      name: newContact.name,
      email: newContact.email,
      status: UserStatus.TRIAL,
      trialStartDate: new Date().toISOString(),
      trialEndDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      lastActivityDate: new Date().toISOString(),
      activities: [],
      revenueGenerated: 0,
    };
    setContacts(prev => [contact, ...prev]);
    setNewContact({ name: '', email: '' });
    setShowAddModal(false);
    setShowNotification({ message: `Added ${contact.name} to trial list`, type: 'success' });
    setTimeout(() => setShowNotification(null), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">RevenueBoost</h1>
          </div>
          <div className="flex items-center space-x-4">
            <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <AlertCircle className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 bg-slate-200 rounded-full border-2 border-white shadow-sm" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard 
            title="Trial Users" 
            value={stats.trial} 
            icon={Clock} 
            color="bg-blue-500" 
            description="Active trials in progress"
          />
          <StatsCard 
            title="Active Customers" 
            value={stats.active} 
            icon={Users} 
            color="bg-green-500" 
            description="Converted from trials"
          />
          <StatsCard 
            title="Current Revenue" 
            value={`$${stats.revenue}`} 
            icon={DollarSign} 
            color="bg-emerald-500" 
            description="Monthly recurring revenue"
          />
          <StatsCard 
            title="Potential Boost" 
            value={`$${stats.potentialRevenue}`} 
            icon={Zap} 
            color="bg-amber-500" 
            description="Estimated conversion value"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content: Contact List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <h2 className="text-lg font-bold flex items-center">
                  Trial Management
                  <span className="ml-2 px-2 py-0.5 bg-slate-100 text-slate-500 text-xs rounded-full">
                    {filteredContacts.length}
                  </span>
                </h2>
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search contacts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 w-full sm:w-64 transition-all"
                    />
                  </div>
                  <button 
                    onClick={() => setFilterStatus(prev => prev === 'all' ? UserStatus.TRIAL : 'all')}
                    className={cn(
                      "p-2 rounded-xl border transition-all",
                      filterStatus === UserStatus.TRIAL ? "bg-blue-50 border-blue-200 text-blue-600" : "bg-white border-slate-200 text-slate-400"
                    )}
                  >
                    <Filter className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AnimatePresence mode="popLayout">
                  {filteredContacts.map((contact) => (
                    <ContactCard 
                      key={contact.id} 
                      contact={contact} 
                      onBoost={handleBoost}
                      isBoosting={boostingContactId === contact.id}
                    />
                  ))}
                </AnimatePresence>
              </div>

              {filteredContacts.length === 0 && (
                <div className="py-12 text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-slate-500">No contacts found matching your criteria</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar: AI Insights & Actions */}
          <div className="space-y-6">
            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl shadow-blue-100 relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-lg font-bold mb-2 flex items-center">
                  <Zap className="w-5 h-5 mr-2 text-amber-400 fill-amber-400" />
                  AI Revenue Optimizer
                </h3>
                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                  Our AI analyzes trial user activity patterns to suggest the perfect discount for conversion.
                </p>
                <button 
                  onClick={handleBoostAll}
                  disabled={isBoostingAll}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-xl font-bold flex items-center justify-center transition-all group"
                >
                  {isBoostingAll ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
                    />
                  ) : <Zap className="w-5 h-5 mr-2" />}
                  {isBoostingAll ? 'Optimizing...' : 'Boost All Trials'}
                  {!isBoostingAll && <ArrowRight className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />}
                </button>
              </div>
              <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl" />
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wider">Revenue Forecast</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fill: '#94a3b8' }} 
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fill: '#94a3b8' }} 
                    />
                    <Tooltip 
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-500">Conversion Rate Goal</span>
                  <span className="font-bold text-blue-600">25%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '25%' }}
                    className="bg-blue-600 h-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Add Contact Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-lg font-bold">Add New Trial User</h3>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <Plus className="w-6 h-6 rotate-45" />
                </button>
              </div>
              <form onSubmit={handleAddContact} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input 
                    required
                    type="text" 
                    value={newContact.name}
                    onChange={(e) => setNewContact(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="John Doe"
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                  <input 
                    required
                    type="email" 
                    value={newContact.email}
                    onChange={(e) => setNewContact(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="john@example.com"
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-200"
                >
                  Start Trial
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notification Toast */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
          >
            <div className={cn(
              "px-6 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 border",
              showNotification.type === 'success' ? "bg-emerald-900 border-emerald-800 text-white" : "bg-slate-900 border-slate-800 text-white"
            )}>
              {showNotification.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <AlertCircle className="w-5 h-5 text-blue-400" />}
              <span className="text-sm font-medium">{showNotification.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button */}
      <button 
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-8 right-8 w-14 h-14 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-20"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}
