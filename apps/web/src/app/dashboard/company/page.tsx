'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Building, Save, Globe, Phone, Mail, AlertCircle, CheckCircle } from 'lucide-react';

export default function CompanyPage() {
  const queryClient = useQueryClient();
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: company, isLoading } = useQuery({
    queryKey: ['company'],
    queryFn: async () => {
      const res: any = await apiClient.get('/companies/current');
      return res.data || res;
    },
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [country, setCountry] = useState('France');
  const [currency, setCurrency] = useState('EUR');
  const [language, setLanguage] = useState('fr');

  // Prefill form when data loads
  React.useEffect(() => {
    if (company) {
      setName(company.name || '');
      setEmail(company.email || '');
      setPhone(company.phone || '');
      setWebsite(company.website || '');
      setAddress(company.address || '');
      setCountry(company.country || 'France');
      setCurrency(company.currency || 'EUR');
      setLanguage(company.language || 'fr');
    }
  }, [company]);

  const updateMutation = useMutation({
    mutationFn: async () => {
      return apiClient.put('/companies/current', {
        name,
        email,
        phone,
        website,
        address,
        country,
        currency,
        language,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company'] });
      setSuccessMsg('Informations mises à jour avec succès.');
      setTimeout(() => setSuccessMsg(null), 3000);
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.message || 'Erreur lors de la mise à jour.');
      setTimeout(() => setErrorMsg(null), 3000);
    },
  });

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-black text-[#222222] tracking-tight flex items-center gap-2">
          <Building className="w-6 h-6 text-[#ff385c]" />
          Paramètres de l'Entreprise
        </h1>
        <p className="text-xs text-gray-500 font-medium mt-1">
          Informations de votre organisation enregistrée dans AzerDataVolt.
        </p>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-xs font-semibold text-emerald-700">
          <CheckCircle className="w-4 h-4 shrink-0" />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-100 rounded-2xl text-xs font-semibold text-red-600">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      <div className="airbnb-card bg-white p-6 space-y-5">
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-10 bg-gray-100 rounded-2xl" />
            <div className="h-10 bg-gray-100 rounded-2xl" />
          </div>
        ) : (
          <>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Nom de l'entreprise
              </label>
              <div className="relative">
                <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-2xl text-sm text-[#222222] focus:outline-none focus:border-[#ff385c] transition-colors"
                  placeholder="Acme Corp"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Email de contact
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-2xl text-sm text-[#222222] focus:outline-none focus:border-[#ff385c] transition-colors"
                    placeholder="contact@acme.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Téléphone
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-2xl text-sm text-[#222222] focus:outline-none focus:border-[#ff385c] transition-colors"
                    placeholder="+33 1 23 45 67 89"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Site web
              </label>
              <div className="relative">
                <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-2xl text-sm text-[#222222] focus:outline-none focus:border-[#ff385c] transition-colors"
                  placeholder="https://acme.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Adresse
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-sm text-[#222222] focus:outline-none focus:border-[#ff385c] transition-colors resize-none"
                placeholder="12 Rue de la Paix, 75001 Paris, France"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Pays
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-sm text-[#222222] focus:outline-none focus:border-[#ff385c] transition-colors"
                  placeholder="France"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Devise
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-sm text-[#222222] focus:outline-none focus:border-[#ff385c] transition-colors"
                >
                  <option value="EUR">EUR (€)</option>
                  <option value="USD">USD ($)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="CAD">CAD ($)</option>
                  <option value="CHF">CHF (CHF)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Langue
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-sm text-[#222222] focus:outline-none focus:border-[#ff385c] transition-colors"
                >
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="de">Deutsch</option>
                </select>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={() => updateMutation.mutate()}
                disabled={updateMutation.isPending}
                className="airbnb-btn-primary text-xs flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {updateMutation.isPending ? 'Enregistrement...' : 'Sauvegarder les modifications'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
