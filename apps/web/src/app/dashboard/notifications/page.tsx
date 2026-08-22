'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Bell, Check, CheckCheck, Info, AlertTriangle } from 'lucide-react';

export default function NotificationsPage() {
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res: any = await apiClient.get('/notifications');
      return res.data || res;
    },
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiClient.put(`/notifications/${id}/read`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#222222] tracking-tight flex items-center gap-2">
            <Bell className="w-6 h-6 text-[#ff385c]" />
            Notifications
          </h1>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Alertes de sécurité et informations relatives à votre compte.
          </p>
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-[#ff385c]">
          {notifications.filter((n: any) => !n.isRead).length} non lues
        </span>
      </div>

      <div className="airbnb-card bg-white overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-gray-400">Chargement des notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center">
              <CheckCheck className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-sm font-bold text-gray-500">Aucune notification pour le moment</p>
            <p className="text-xs text-gray-400">Vous serez notifié des événements importants ici.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {notifications.map((n: any) => (
              <li
                key={n.id}
                className={`flex items-start justify-between gap-4 p-4 transition-colors ${
                  !n.isRead ? 'bg-rose-50/40' : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${!n.isRead ? 'bg-[#ff385c]' : 'bg-gray-200'}`} />
                  <div>
                    <p className={`text-sm font-${!n.isRead ? 'bold' : 'medium'} text-[#222222]`}>
                      {n.title || 'Notification'}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      {new Date(n.createdAt).toLocaleString('fr-FR')}
                    </p>
                  </div>
                </div>

                {!n.isRead && (
                  <button
                    onClick={() => markReadMutation.mutate(n.id)}
                    className="shrink-0 text-xs font-bold text-[#ff385c] hover:underline flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Marquer lu</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
