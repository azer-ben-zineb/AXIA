'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  FileCheck,
  Search,
  CheckCircle2,
  XCircle,
  Building,
  Copy,
  Check,
  Clock,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { Pagination } from '@/components/ui/pagination';
import { ConfirmationModal } from '@/components/ui/confirmation-modal';

export default function SubscriptionRequestsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('PENDING');

  // Modals state
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

  // Activation Link result state
  const [activationResult, setActivationResult] = useState<{
    activationUrl: string;
    token: string;
    email: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const { data: responseData, isLoading } = useQuery({
    queryKey: ['admin-subscription-requests', page, limit, search, statusFilter, sortBy, sortOrder],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy,
        sortOrder,
      });
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);

      const res: any = await apiClient.get(`/subscription-requests?${params.toString()}`);
      return res;
    },
  });

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const requests = Array.isArray(responseData)
    ? responseData
    : responseData?.data || [];
  const meta = responseData?.meta || { total: requests.length, page: 1, limit: 10, totalPages: 1 };

  // Approve Mutation
  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res: any = await apiClient.post(`/subscription-requests/${id}/approve`);
      return res.data || res;
    },
    onSuccess: (resData) => {
      queryClient.invalidateQueries({ queryKey: ['admin-subscription-requests'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setIsApproveModalOpen(false);
      const url = resData?.activationUrl || resData?.data?.activationUrl;
      const token = resData?.activationToken || resData?.data?.activationToken;
      if (url) {
        setActivationResult({
          activationUrl: url,
          token: token,
          email: selectedRequest?.email || '',
        });
      }
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || "Erreur lors de l'approbation de la demande.");
    },
  });

  // Reject Mutation
  const rejectMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason?: string }) => {
      return apiClient.post(`/subscription-requests/${id}/reject`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-subscription-requests'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setIsRejectModalOpen(false);
      setSelectedRequest(null);
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Erreur lors du rejet de la demande.');
    },
  });

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff385c] to-[#e00b41] text-white flex items-center justify-center shadow-md shadow-[#ff385c]/20">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#222222] tracking-tight">
              Demandes d'Abonnement Entreprise
            </h1>
            <p className="text-xs text-[#717171] font-medium">
              Validation des inscriptions, activation de l'entreprise et émission du jeton d'activation 1 heure.
            </p>
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-[#ebebeb]">
          {[
            { key: 'PENDING', label: 'En attente' },
            { key: 'ACTIVE', label: 'Approuvées' },
            { key: 'REJECTED', label: 'Rejetées' },
            { key: '', label: 'Toutes' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === tab.key
                  ? 'bg-gradient-to-r from-[#ff385c] to-[#e00b41] text-white shadow-sm'
                  : 'text-[#717171] hover:text-[#222222] hover:bg-[#f7f7f7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-[#ebebeb] shadow-sm flex items-center gap-3">
        <Search className="w-4 h-4 text-[#717171] shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Rechercher par entreprise, nom d'administrateur ou email..."
          className="w-full text-xs text-[#222222] placeholder-[#717171] focus:outline-none bg-transparent"
        />
      </div>

      {/* Activation Result Modal */}
      {activationResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#ebebeb]">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#222222]">
              Demande Approuvée & Entreprise Activée !
            </h3>
            <p className="text-xs text-[#717171] font-medium mt-1 leading-relaxed">
              Un lien d'activation sécurisé a été généré pour <strong>{activationResult.email}</strong>. Il expire dans <strong>exactement 1 heure</strong>.
            </p>

            <div className="mt-4 p-3.5 bg-[#f7f7f7] rounded-2xl border border-[#dddddd]">
              <label className="block text-[10px] font-bold text-[#717171] uppercase tracking-wider mb-1">
                Lien d'activation (Usage unique - 1 heure)
              </label>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-[#222222] truncate select-all">
                  {activationResult.activationUrl}
                </span>
                <button
                  onClick={() => handleCopy(activationResult.activationUrl)}
                  className="p-2 rounded-xl bg-white border border-[#dddddd] hover:bg-[#f7f7f7] text-[#222222] transition-colors shrink-0 flex items-center gap-1 text-xs font-bold"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copié !' : 'Copier'}</span>
                </button>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setActivationResult(null)}
                className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff385c] to-[#e00b41] hover:opacity-95 shadow-md transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Requests Table (List View Only) */}
      <div className="bg-white rounded-3xl border border-[#ebebeb] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Chargement des demandes d'abonnement...
          </div>
        ) : requests.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#717171] font-medium">
            Aucune demande d'abonnement trouvée pour ces critères.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7f7f7] border-b border-[#ebebeb] text-[#717171] font-bold uppercase text-[10px]">
              <tr>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('companyName')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors uppercase font-bold text-[10px]"
                    title="Trier par Entreprise"
                  >
                    <span>Entreprise Candidate</span>
                    {sortBy === 'companyName' ? (
                      sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" /> : <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 opacity-40 hover:opacity-100" />
                    )}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('subscriberName')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors uppercase font-bold text-[10px]"
                    title="Trier par Administrateur"
                  >
                    <span>Administrateur</span>
                    {sortBy === 'subscriberName' ? (
                      sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" /> : <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 opacity-40 hover:opacity-100" />
                    )}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('planTier')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors uppercase font-bold text-[10px]"
                    title="Trier par Forfait"
                  >
                    <span>Forfait Demandé</span>
                    {sortBy === 'planTier' ? (
                      sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" /> : <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 opacity-40 hover:opacity-100" />
                    )}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('status')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors uppercase font-bold text-[10px]"
                    title="Trier par Statut"
                  >
                    <span>Statut</span>
                    {sortBy === 'status' ? (
                      sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" /> : <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 opacity-40 hover:opacity-100" />
                    )}
                  </button>
                </th>
                <th className="px-5 py-3.5">
                  <button
                    onClick={() => handleSort('createdAt')}
                    className="flex items-center gap-1.5 hover:text-[#222222] transition-colors uppercase font-bold text-[10px]"
                    title="Trier par Date de demande"
                  >
                    <span>Date de demande</span>
                    {sortBy === 'createdAt' ? (
                      sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-[#ff385c]" /> : <ArrowDown className="w-3.5 h-3.5 text-[#ff385c]" />
                    ) : (
                      <ArrowUpDown className="w-3.5 h-3.5 opacity-40 hover:opacity-100" />
                    )}
                  </button>
                </th>
                <th className="px-5 py-3.5 text-right">Actions Super Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb] font-medium">
              {requests.map((req: any) => (
                <tr key={req.id} className="hover:bg-[#fff0f3]/40 transition-colors">
                  <td className="px-5 py-4 font-bold text-[#222222]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#fff0f3] text-[#ff385c] flex items-center justify-center shrink-0 border border-[#ffd1da]">
                        <Building className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-[#222222]">{req.companyName}</p>
                        {req.phone && (
                          <p className="text-[11px] text-[#717171] font-normal">{req.phone}</p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-bold text-[#222222]">{req.subscriberName}</p>
                    <p className="text-[11px] text-[#717171]">{req.email}</p>
                  </td>

                  <td className="px-5 py-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-purple-50 text-[#460479] border border-purple-200">
                      {req.planTier}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        req.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-800'
                          : req.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {req.status === 'PENDING' && <Clock className="w-3 h-3" />}
                      {req.status === 'ACTIVE' && <CheckCircle2 className="w-3 h-3" />}
                      {req.status === 'REJECTED' && <XCircle className="w-3 h-3" />}
                      {req.status === 'PENDING'
                        ? 'En attente'
                        : req.status === 'ACTIVE'
                        ? 'Approuvée'
                        : 'Rejetée'}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-[#717171] text-[11px]">
                    {new Date(req.createdAt).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>

                  <td className="px-5 py-4 text-right">
                    {req.status === 'PENDING' ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setSelectedRequest(req);
                            setIsApproveModalOpen(true);
                          }}
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-all active:scale-95"
                        >
                          Approuver
                        </button>
                        <button
                          onClick={() => {
                            setSelectedRequest(req);
                            setIsRejectModalOpen(true);
                          }}
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold text-red-600 hover:bg-red-50 border border-red-200 transition-all active:scale-95"
                        >
                          Rejeter
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-[#717171] italic">Traitée</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <Pagination
          page={meta.page}
          limit={meta.limit}
          total={meta.total}
          totalPages={meta.totalPages}
          onPageChange={setPage}
          onLimitChange={setLimit}
          allowedLimits={[10, 50, 100]}
        />
      </div>

      {/* Confirmation Modal: Approve */}
      <ConfirmationModal
        isOpen={isApproveModalOpen}
        onClose={() => setIsApproveModalOpen(false)}
        onConfirm={() => selectedRequest && approveMutation.mutate(selectedRequest.id)}
        title={`Approuver la souscription de "${selectedRequest?.companyName}" ?`}
        message={`Cette action va activer l'entreprise sur le forfait ${selectedRequest?.planTier} et générer un lien d'activation sécurisé d'une durée de 1 heure destiné à ${selectedRequest?.subscriberName} (${selectedRequest?.email}).`}
        confirmText="Approuver & Générer le lien"
        variant="success"
        isLoading={approveMutation.isPending}
      />

      {/* Confirmation Modal: Reject */}
      <ConfirmationModal
        isOpen={isRejectModalOpen}
        onClose={() => {
          setIsRejectModalOpen(false);
          setSelectedRequest(null);
        }}
        onConfirm={() =>
          selectedRequest &&
          rejectMutation.mutate({
            id: selectedRequest.id,
          })
        }
        title={`Rejeter la demande de "${selectedRequest?.companyName}" ?`}
        message={`Êtes-vous sûr de vouloir rejeter cette demande de souscription ? Cette action est irréversible.`}
        confirmText="Confirmer le Rejet"
        variant="danger"
        isLoading={rejectMutation.isPending}
      />
    </div>
  );
}
