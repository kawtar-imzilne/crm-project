// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import {
  TrendingUp, Users, Building2, Package, CreditCard, Ticket, DollarSign,
  Target, Award, Calendar, Filter, Download, RefreshCw, CheckCircle, Clock
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/Card';
import api from '../../services/api';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('revenue');
  const [globalStats, setGlobalStats] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [teamData, setTeamData] = useState(null);
  const [loading, setLoading] = useState(true);

  // ---------- DONNÉES MOCK ----------
  const mockGlobalStats = {
    totalLeads: 42,
    totalClients: 28,
    totalProducts: 15,
    openTickets: 8,
    monthlyRevenue: 12500,
    pendingPayments: 3400,
    activeSubscriptions: 12,
  };

  const mockRevenue = {
    totalRevenue: 10000,
    wonCount: 1,
    newOpportunities: 3,
    avgDealValue: 5000,
  };

  const mockTeam = {
    topSeller: { name: 'KAWTAR IMZILNE', revenue: 10000 },
    teamWinRate: 100,
    teamRevenue: 10000,
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setGlobalStats(mockGlobalStats);
      setRevenueData(mockRevenue);
      setTeamData(mockTeam);
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-500">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Tableau de bord
                </h1>
                <p className="text-slate-500 mt-1">Vue d'ensemble de votre activité</p>
              </div>
              <div className="flex items-center gap-3">
                <button className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50">
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl transition-all flex items-center gap-2">
                  <Filter className="w-4 h-4" /> Période
                </button>
              </div>
            </div>

            {/* Onglets Revenue / Team */}
            <div className="flex gap-2 border-b border-slate-200">
              <button
                onClick={() => setActiveTab('revenue')}
                className={`px-6 py-2.5 text-sm font-medium rounded-t-lg transition ${
                  activeTab === 'revenue'
                    ? 'bg-white text-blue-600 border-b-2 border-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Revenue
              </button>
              <button
                onClick={() => setActiveTab('team')}
                className={`px-6 py-2.5 text-sm font-medium rounded-t-lg transition ${
                  activeTab === 'team'
                    ? 'bg-white text-blue-600 border-b-2 border-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Team
              </button>
            </div>
          </div>

          {/* ========== RANGÉE STATS GLOBALES (nouveau) ========== */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <Card>
              <CardHeader><CardTitle>Leads</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold">{globalStats.totalLeads}</div>
                  <Users className="w-8 h-8 text-blue-500 opacity-70" />
                </div>
                <p className="text-xs text-slate-400 mt-1">Prospects actifs</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Clients</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold">{globalStats.totalClients}</div>
                  <Building2 className="w-8 h-8 text-emerald-500 opacity-70" />
                </div>
                <p className="text-xs text-slate-400 mt-1">Comptes clients</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Produits</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold">{globalStats.totalProducts}</div>
                  <Package className="w-8 h-8 text-purple-500 opacity-70" />
                </div>
                <p className="text-xs text-slate-400 mt-1">Références actives</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Tickets ouverts</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold">{globalStats.openTickets}</div>
                  <Ticket className="w-8 h-8 text-amber-500 opacity-70" />
                </div>
                <p className="text-xs text-slate-400 mt-1">Support en attente</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Revenu mensuel</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold">${globalStats.monthlyRevenue}</div>
                  <DollarSign className="w-8 h-8 text-green-500 opacity-70" />
                </div>
                <p className="text-xs text-slate-400 mt-1">Chiffre d'affaires</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Paiements en attente</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold">${globalStats.pendingPayments}</div>
                  <CreditCard className="w-8 h-8 text-red-500 opacity-70" />
                </div>
                <p className="text-xs text-slate-400 mt-1">À encaisser</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Abonnements actifs</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold">{globalStats.activeSubscriptions}</div>
                  <Calendar className="w-8 h-8 text-indigo-500 opacity-70" />
                </div>
                <p className="text-xs text-slate-400 mt-1">Formules récurrentes</p>
              </CardContent>
            </Card>
          </div>

          {/* ========== ONGLET REVENUE simplifié ========== */}
          {activeTab === 'revenue' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader><CardTitle>Chiffre d'affaires total</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-emerald-600">${revenueData.totalRevenue}</div>
                  <p className="text-sm text-slate-500 mt-1">Période en cours</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Opportunités gagnées</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">{revenueData.wonCount}</div>
                  <p className="text-sm text-slate-500 mt-1">Affaires conclues</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Nouvelles opportunités</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600">{revenueData.newOpportunities}</div>
                  <p className="text-sm text-slate-500 mt-1">Créées sur la période</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Valeur moyenne par deal</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-amber-600">${revenueData.avgDealValue}</div>
                  <p className="text-sm text-slate-500 mt-1">Panier moyen</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ========== ONGLET TEAM simplifié ========== */}
          {activeTab === 'team' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader><CardTitle>Meilleur vendeur</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <Award className="w-10 h-10 text-amber-500" />
                    <div>
                      <p className="font-bold text-lg">{teamData.topSeller.name}</p>
                      <p className="text-emerald-600 font-semibold">${teamData.topSeller.revenue}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Taux de victoire équipe</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">{teamData.teamWinRate}%</div>
                  <div className="w-full bg-slate-100 rounded-full h-2 mt-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: `${teamData.teamWinRate}%` }}></div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Revenu total équipe</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-indigo-600">${teamData.teamRevenue}</div>
                  <p className="text-sm text-slate-500 mt-1">Performance collective</p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}