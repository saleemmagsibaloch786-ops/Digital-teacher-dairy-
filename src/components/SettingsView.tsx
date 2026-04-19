/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AdminSettings } from '../types';
import { Building2, MapPin, Image as ImageIcon, FileText, BarChart3 } from 'lucide-react';

interface SettingsViewProps {
  settings: AdminSettings;
  onUpdate: (settings: AdminSettings) => void;
  onExport: () => void;
  onGeneratePDF: () => void;
}

export function SettingsView({ settings, onUpdate, onExport, onGeneratePDF }: SettingsViewProps) {
  return (
    <div className="max-w-2xl space-y-8">
      <div className="bg-white p-8 rounded-xl shadow-sm border border-border-base">
        <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-8 flex items-center gap-3 underline underline-offset-8 decoration-primary/20">
          <Building2 size={18} className="text-primary" />
          Institution Profile
        </h3>
        
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">Official Institution Name</label>
            <div className="relative">
              <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-border-base" size={16} />
              <input 
                value={settings.institutionName}
                onChange={(e) => onUpdate({ ...settings, institutionName: e.target.value })}
                className="w-full pl-10 pr-4 py-2 bg-bg-base border border-border-base rounded-lg focus:ring-1 focus:ring-primary outline-none transition-all text-sm font-medium"
                placeholder="Ex: Beaconhouse School System"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">Campus Address</label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-4 text-border-base" size={16} />
              <textarea 
                value={settings.address}
                onChange={(e) => onUpdate({ ...settings, address: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-bg-base border border-border-base rounded-lg focus:ring-1 focus:ring-primary outline-none transition-all h-24 resize-none text-sm font-medium"
                placeholder="Full address for PDF headers..."
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">Logo / Badge URL</label>
            <div className="relative">
              <ImageIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-border-base" size={16} />
              <input 
                value={settings.logoUrl || ''}
                onChange={(e) => onUpdate({ ...settings, logoUrl: e.target.value })}
                className="w-full pl-10 pr-4 py-2 bg-bg-base border border-border-base rounded-lg focus:ring-1 focus:ring-primary outline-none transition-all text-sm font-medium"
                placeholder="https://example.com/logo.png"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-primary-dark p-6 rounded-xl shadow-lg text-white flex items-center justify-between border border-white/10">
        <div className="space-y-1">
          <h4 className="text-sm font-bold uppercase tracking-widest">Generate PDF Report</h4>
          <p className="text-white/60 text-[11px] font-medium leading-relaxed">Print summaries with official branding.</p>
        </div>
        <button 
          onClick={onGeneratePDF}
          className="bg-white text-primary-dark px-5 py-2 rounded-lg font-black text-[11px] uppercase tracking-widest flex items-center gap-2 hover:bg-white/90 transition-colors shadow-sm"
        >
          <FileText size={16} />
          Export
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-border-base flex items-center justify-between group hover:border-accent transition-all">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center text-accent">
            <BarChart3 size={24} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-text-main uppercase tracking-widest">Looker Studio Export</h4>
            <p className="text-text-muted text-[11px] font-medium">Export performance metrics for visual dashboards.</p>
          </div>
        </div>
        <button 
          onClick={onExport}
          className="bg-accent text-white px-5 py-2 rounded-lg font-black text-[11px] uppercase tracking-widest hover:brightness-95 transition-all shadow-sm group-hover:scale-105"
        >
          Download JSON
        </button>
      </div>
    </div>
  );
}

