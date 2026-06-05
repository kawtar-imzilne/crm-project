import { useState, useEffect, useCallback } from 'react';
import dashboardService from '../services/dashboardService';

export const useDashboardData = () => {
  const [data, setData] = useState({
    stats: null,
    revenueTrend: [],
    pipeline: [],
    activities: [],
    urgentTickets: [],
    recentLeads: [],
    agentPerformance: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const dashboardData = await dashboardService.getFullDashboard();
      setData(dashboardData);
    } catch (err) {
      console.error('Erreur useDashboardData:', err);
      setError(err.message || 'Erreur lors du chargement des données');
      // Données mockées en cas d'erreur
      setData({
        stats: {
          totalLeads: { value: 1248, trend: 12.5 },
          activeClients: { value: 892, trend: 8.3 },
          monthlyRevenue: { value: 245000, trend: 15.2 },
          conversionRate: { value: 32.5, trend: 5.1 },
          openTickets: { value: 23, trend: -8.5 },
          csatScore: { value: 94, trend: 2.3 }
        },
        revenueTrend: [
          { month: 'Jan', revenus: 185000, abonnements: 95000 },
          { month: 'Fév', revenus: 192000, abonnements: 102000 },
          { month: 'Mar', revenus: 198000, abonnements: 108000 },
          { month: 'Avr', revenus: 205000, abonnements: 115000 },
          { month: 'Mai', revenus: 215000, abonnements: 125000 },
          { month: 'Juin', revenus: 228000, abonnements: 138000 },
          { month: 'Juil', revenus: 235000, abonnements: 145000 },
          { month: 'Aoû', revenus: 240000, abonnements: 152000 },
          { month: 'Sep', revenus: 238000, abonnements: 148000 },
          { month: 'Oct', revenus: 242000, abonnements: 155000 },
          { month: 'Nov', revenus: 245000, abonnements: 158000 },
          { month: 'Déc', revenus: 248000, abonnements: 162000 }
        ],
        pipeline: [
          { stage: 'Nouveau', count: 234, conversion: 80 },
          { stage: 'Contacté', count: 189, conversion: 75 },
          { stage: 'Qualifié', count: 145, conversion: 65 },
          { stage: 'Négociation', count: 98, conversion: 55 },
          { stage: 'Conclusion', count: 67, conversion: 100 }
        ],
        activities: [],
        urgentTickets: [],
        recentLeads: [],
        agentPerformance: []
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
};

export default useDashboardData;