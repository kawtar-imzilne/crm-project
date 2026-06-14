import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Download, FileText, Table2, X,
  LineChart as LineChartIcon, BarChart3, PieChart,
  Target, CheckCircle2, AlertTriangle, TrendingUp, Activity, Eye
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, PieChart as RePieChart, Pie, Cell
} from 'recharts';
import * as XLSX from 'xlsx';
import { getObjectiveDetails, getObjectiveEvolution, getObjectiveData } from '../services/objectiveService';
import useObjectiveTypes from '../hooks/useObjectiveTypes';
import { OBJECTIVE_TYPES, formatObjectiveValue } from '../constants/objectiveConfig';

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (active && payload && payload.length) {
    const data = payload[0]?.payload;
    const overflow = data?.overflow || 0;
    return (
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 min-w-[220px]">
        <p className="text-sm font-bold text-slate-800 mb-2 pb-2 border-b border-slate-100">{label}</p>
        <div className="space-y-1.5">
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-sm text-slate-600">{entry.name}</span>
              </div>
              <span className="text-sm font-semibold text-slate-800">
                {typeof entry.value === 'number' ? entry.value.toLocaleString('fr-FR') : entry.value}
                {unit ? ` ${unit}` : ''}
              </span>
            </div>
          ))}
          {overflow > 0 && (
            <div className="flex items-center justify-between gap-4 pt-1.5 border-t border-slate-100">
              <span className="text-xs text-emerald-600 font-medium">Dépassement</span>
              <span className="text-xs font-bold text-emerald-600">+{overflow.toLocaleString('fr-FR')}{unit ? ` ${unit}` : ''}</span>
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};

export default function ObjectiveEvolutionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { types: objectiveTypes } = useObjectiveTypes();

  const [objective, setObjective] = useState(null);
  const [evolutionData, setEvolutionData] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState('line');
  const [granularity, setGranularity] = useState('week');
  const [periodModal, setPeriodModal] = useState({ open: false, period: null, startDate: null, endDate: null });
  const [periodRecords, setPeriodRecords] = useState([]);
  const [periodCount, setPeriodCount] = useState(0);
  const [periodLoading, setPeriodLoading] = useState(false);

  const typeConfig = objective ? (objectiveTypes[objective.type] || OBJECTIVE_TYPES[objective.type]) : null;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const detailRes = await getObjectiveDetails(id);
      const obj = detailRes.data.data;
      setObjective(obj);

      const evolutionRes = await getObjectiveEvolution({
        objective_id: id,
        start_date: obj.start_date,
        end_date: obj.end_date,
        granularity,
      });
      const evoData = evolutionRes.data.data;
      const evoList = Array.isArray(evoData) ? evoData : (evoData?.evolution || []);
      setEvolutionData(evoList.map(item => ({
        period: item.period,
        target: item.target,
        realized: item.realized,
        overflow: item.overflow || 0,
        startDate: item.start_date,
        endDate: item.end_date,
      })));
    } catch (err) {
      console.error('Erreur chargement objectif:', err);
    } finally {
      setLoading(false);
    }
  }, [id, granularity]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenPeriodData = async (item) => {
    setPeriodModal({ open: true, period: item.period, startDate: item.startDate, endDate: item.endDate });
    setPeriodLoading(true);
    try {
      const res = await getObjectiveData(id, {
        start_date: item.startDate,
        end_date: item.endDate,
      });
      const data = res.data.data;
      setPeriodRecords(data.records || []);
      setPeriodCount(data.count || 0);
    } catch (err) {
      console.error('Erreur chargement données période:', err);
      setPeriodRecords([]);
    } finally {
      setPeriodLoading(false);
    }
  };

  const totalRealized = evolutionData.reduce((sum, d) => sum + (d.realized || 0), 0);
  const totalTarget = evolutionData.reduce((sum, d) => sum + (d.target || 0), 0);
  const progress = totalTarget > 0 ? Math.min(Math.round((totalRealized / totalTarget) * 100), 100) : 0;
  const remaining = Math.max(totalTarget - totalRealized, 0);
  const periodsCount = evolutionData.length;
  const bestPeriod = evolutionData.length > 0
    ? evolutionData.reduce((best, d) => (d.realized > (best?.realized || 0)) ? d : best, null)
    : null;

  const unitLabel = typeConfig?.unit || '';

  const buildLineChartSVG = () => {
    if (!evolutionData.length) return '';
    const W = 800, H = 320, pad = { t: 20, r: 40, b: 50, l: 60 };
    const cW = W - pad.l - pad.r, cH = H - pad.t - pad.b;
    const realizedColor = typeConfig?.realizedColor || '#10B981';
    const targetColor = typeConfig?.targetColor || '#8B5CF6';
    const maxVal = Math.max(...evolutionData.map(d => Math.max(d.target || 0, d.realized || 0)), 1);
    const niceMax = Math.ceil(maxVal * 1.15);
    const yTicks = 5;
    const xStep = evolutionData.length > 1 ? cW / (evolutionData.length - 1) : cW / 2;
    const xOf = (i) => pad.l + (evolutionData.length > 1 ? i * xStep : cW / 2);
    const yOf = (v) => pad.t + cH - (v / niceMax) * cH;

    const fmt = (v) => { if (v >= 1e6) return (v/1e6).toFixed(1)+'M'; if (v >= 1e3) return (v/1e3).toFixed(0)+'k'; return v.toString(); };

    let gridLines = '';
    for (let i = 0; i <= yTicks; i++) {
      const v = (niceMax / yTicks) * i;
      const y = yOf(v);
      gridLines += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="#F1F5F9" stroke-width="1"/>`;
      gridLines += `<text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" fill="#94a3b8" font-size="11" font-family="system-ui">${fmt(v)}</text>`;
    }

    let xLabels = '';
    evolutionData.forEach((d, i) => {
      xLabels += `<text x="${xOf(i)}" y="${H - 10}" text-anchor="middle" fill="#94a3b8" font-size="11" font-family="system-ui">${d.period}</text>`;
    });

    const buildPath = (key) => {
      return evolutionData.map((d, i) => `${i === 0 ? 'M' : 'L'}${xOf(i)},${yOf(d[key] || 0)}`).join(' ');
    };

    const buildDots = (key, color) => {
      return evolutionData.map((d, i) => `<circle cx="${xOf(i)}" cy="${yOf(d[key] || 0)}" r="4" fill="${color}" stroke="#fff" stroke-width="2"/>`).join('');
    };

    const areaPath = evolutionData.map((d, i) => `${i === 0 ? 'M' : 'L'}${xOf(i)},${yOf(d.realized || 0)}`).join(' ') +
      ` L${xOf(evolutionData.length - 1)},${pad.t + cH} L${xOf(0)},${pad.t + cH} Z`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="font-family:system-ui,-apple-system,sans-serif">
      <defs>
        <linearGradient id="pdfEvoGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${realizedColor}" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="${realizedColor}" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${areaPath}" fill="url(#pdfEvoGrad)"/>
      <path d="${buildPath('target')}" fill="none" stroke="${targetColor}" stroke-width="2" stroke-dasharray="6,4"/>
      <path d="${buildPath('realized')}" fill="none" stroke="${realizedColor}" stroke-width="3" stroke-linecap="round"/>
      ${buildDots('target', targetColor)}
      ${buildDots('realized', realizedColor)}
      ${xLabels}
      <line x1="${pad.l}" y1="${pad.t + cH}" x2="${W - pad.r}" y2="${pad.t + cH}" stroke="#e2e8f0" stroke-width="1"/>
      <line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${pad.t + cH}" stroke="#e2e8f0" stroke-width="1"/>
      <g transform="translate(${W / 2}, ${H - 0})">
        <rect x="-120" y="-38" width="240" height="24" rx="4" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>
        <line x1="-105" y1="-26" x2="-85" y2="-26" stroke="${targetColor}" stroke-width="2" stroke-dasharray="4,3"/>
        <text x="-80" y="-22" fill="#475569" font-size="11" font-family="system-ui">Objectif</text>
        <line x1="15" y1="-26" x2="35" y2="-26" stroke="${realizedColor}" stroke-width="3" stroke-linecap="round"/>
        <text x="40" y="-22" fill="#475569" font-size="11" font-family="system-ui">Réalisé</text>
      </g>
    </svg>`;
  };

  const buildBarChartSVG = () => {
    if (!evolutionData.length) return '';
    const W = 800, H = 320, pad = { t: 20, r: 40, b: 50, l: 60 };
    const cW = W - pad.l - pad.r, cH = H - pad.t - pad.b;
    const realizedColor = typeConfig?.realizedColor || '#10B981';
    const targetColor = typeConfig?.targetColor || '#8B5CF6';
    const maxVal = Math.max(...evolutionData.map(d => Math.max(d.target || 0, d.realized || 0)), 1);
    const niceMax = Math.ceil(maxVal * 1.15);
    const yTicks = 5;
    const barGroupW = cW / evolutionData.length;
    const barW = Math.min(barGroupW * 0.32, 40);
    const gap = Math.min(barGroupW * 0.06, 6);
    const yOf = (v) => pad.t + cH - (v / niceMax) * cH;
    const fmt = (v) => { if (v >= 1e6) return (v/1e6).toFixed(1)+'M'; if (v >= 1e3) return (v/1e3).toFixed(0)+'k'; return v.toString(); };

    let gridLines = '';
    for (let i = 0; i <= yTicks; i++) {
      const v = (niceMax / yTicks) * i;
      const y = yOf(v);
      gridLines += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="#F1F5F9" stroke-width="1"/>`;
      gridLines += `<text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" fill="#94a3b8" font-size="11" font-family="system-ui">${fmt(v)}</text>`;
    }

    let bars = '';
    let xLabels = '';
    evolutionData.forEach((d, i) => {
      const groupX = pad.l + i * barGroupW + barGroupW / 2;
      const bx = groupX - barW - gap / 2;
      const tx = groupX + gap / 2;
      const rh = ((d.realized || 0) / niceMax) * cH;
      const th = ((d.target || 0) / niceMax) * cH;
      bars += `<rect x="${bx}" y="${yOf(d.realized || 0)}" width="${barW}" height="${rh}" rx="4" fill="${realizedColor}" opacity="0.9"/>`;
      bars += `<rect x="${tx}" y="${yOf(d.target || 0)}" width="${barW}" height="${th}" rx="4" fill="${targetColor}" opacity="0.85"/>`;
      xLabels += `<text x="${groupX}" y="${H - 10}" text-anchor="middle" fill="#94a3b8" font-size="11" font-family="system-ui">${d.period}</text>`;
    });

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="font-family:system-ui,-apple-system,sans-serif">
      ${gridLines}
      ${bars}
      ${xLabels}
      <line x1="${pad.l}" y1="${pad.t + cH}" x2="${W - pad.r}" y2="${pad.t + cH}" stroke="#e2e8f0" stroke-width="1"/>
      <line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${pad.t + cH}" stroke="#e2e8f0" stroke-width="1"/>
      <g transform="translate(${W / 2}, ${H - 0})">
        <rect x="-120" y="-38" width="240" height="24" rx="4" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>
        <rect x="-105" y="-32" width="12" height="10" rx="2" fill="${realizedColor}"/>
        <text x="-88" y="-22" fill="#475569" font-size="11" font-family="system-ui">Réalisé</text>
        <rect x="15" y="-32" width="12" height="10" rx="2" fill="${targetColor}"/>
        <text x="32" y="-22" fill="#475569" font-size="11" font-family="system-ui">Objectif</text>
      </g>
    </svg>`;
  };

  const buildDonutSVG = () => {
    const size = 240, cx = size / 2, cy = size / 2, r = 90;
    const circumference = 2 * Math.PI * r;
    const realizedColor = typeConfig?.realizedColor || '#10B981';
    const pctVal = Math.min(progress, 100);

    return `<div style="display:flex;flex-direction:column;align-items:center;gap:20px;">
      <div style="position:relative;width:${size}px;height:${size}px;">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="transform:rotate(-90deg);font-family:system-ui,-apple-system,sans-serif;">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#f1f5f9" stroke-width="16"/>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${realizedColor}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${circumference}" stroke-dashoffset="${circumference * (1 - pctVal / 100)}"/>
        </svg>
        <div style="position:absolute;top:0;left:0;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(0deg);">
          <span style="font-size:48px;font-weight:800;color:#0f172a;line-height:1;font-family:system-ui,-apple-system,sans-serif;">${progress}%</span>
          <span style="font-size:14px;color:#64748b;margin-top:4px;font-family:system-ui,-apple-system,sans-serif;">réalisé</span>
        </div>
      </div>
      <div style="display:flex;gap:60px;">
        <div style="text-align:center;">
          <div style="font-size:28px;font-weight:700;color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">${formatObjectiveValue(objective.type, totalRealized)}</div>
          <div style="font-size:13px;color:#64748b;margin-top:4px;font-family:system-ui,-apple-system,sans-serif;">Réalisé</div>
        </div>
        <div style="text-align:center;">
          <div style="font-size:28px;font-weight:700;color:#0f172a;font-family:system-ui,-apple-system,sans-serif;">${formatObjectiveValue(objective.type, totalTarget)}</div>
          <div style="font-size:13px;color:#64748b;margin-top:4px;font-family:system-ui,-apple-system,sans-serif;">Objectif</div>
        </div>
      </div>
    </div>`;
  };

  const handleExportPDF = async () => {
    const printWindow = window.open('', '_blank');

    const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    const donutHtml = buildDonutSVG();
    const lineSvg = buildLineChartSVG();
    const barSvg = buildBarChartSVG();

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Évolution - ${objective.title}</title>
        <style>
          @page { size: A4 landscape; margin: 15mm; }
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #1e293b; background: #fff; padding: 20px; }
          
          .header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 16px; border-bottom: 3px solid #4f46e5; margin-bottom: 20px; }
          .header-left { display: flex; align-items: center; gap: 16px; }
          .logo { width: 48px; height: 48px; background: linear-gradient(135deg, #4f46e5, #7c3aed); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 800; font-size: 18px; }
          .header-title h1 { font-size: 20px; font-weight: 700; color: #0f172a; }
          .header-title p { font-size: 12px; color: #64748b; margin-top: 2px; }
          .header-right { text-align: right; font-size: 11px; color: #64748b; }
          .header-right .date { font-size: 13px; font-weight: 600; color: #334155; }
          
          .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
          .kpi-card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; background: #f8fafc; }
          .kpi-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; font-weight: 600; margin-bottom: 6px; }
          .kpi-value { font-size: 22px; font-weight: 800; color: #0f172a; }
          .kpi-sub { font-size: 11px; color: #94a3b8; margin-top: 4px; }
          .kpi-card.progress .kpi-value { color: #4f46e5; }
          .kpi-card.realized .kpi-value { color: #059669; }
          .kpi-card.target .kpi-value { color: #0f172a; }
          .kpi-card.remaining .kpi-value { color: #dc2626; }
          
          .progress-bar { height: 6px; background: #e2e8f0; border-radius: 3px; margin-top: 8px; overflow: hidden; }
          .progress-fill { height: 100%; background: #4f46e5; border-radius: 3px; }
          
          .charts-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px; }
          .chart-card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; background: #f8fafc; text-align: center; }
          .chart-card h3 { font-size: 12px; font-weight: 700; color: #334155; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0; }
          .chart-card svg { width: 100%; height: auto; max-height: 240px; }

          .chart-section { margin-bottom: 24px; }
          .chart-section h2 { font-size: 14px; font-weight: 700; color: #334155; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #e2e8f0; }
          
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th { background: #f1f5f9; color: #475569; font-weight: 700; text-transform: uppercase; font-size: 10px; letter-spacing: 0.05em; padding: 10px 12px; border: 1px solid #e2e8f0; text-align: right; }
          th:first-child { text-align: left; }
          td { padding: 9px 12px; border: 1px solid #e2e8f0; text-align: right; }
          td:first-child { text-align: left; font-weight: 600; color: #334155; }
          tr:nth-child(even) { background: #f8fafc; }
          tfoot td { font-weight: 700; background: #f1f5f9; border-top: 2px solid #cbd5e1; }
          
          .footer { margin-top: 20px; padding-top: 12px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 10px; color: #94a3b8; }
          
          @media print {
            body { padding: 0; }
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="header-left">
            <div class="logo">LC</div>
            <div class="header-title">
              <h1>${objective.title}</h1>
              <p>Évolution détaillée • ${typeConfig?.title || objective.type}</p>
            </div>
          </div>
          <div class="header-right">
            <div class="date">${today}</div>
            <div>Rapport généré par Luxpure CRM</div>
          </div>
        </div>
        
        <div class="kpi-grid">
          <div class="kpi-card progress">
            <div class="kpi-label">Progression</div>
            <div class="kpi-value">${progress}%</div>
            <div class="progress-bar"><div class="progress-fill" style="width:${Math.min(progress, 100)}%"></div></div>
          </div>
          <div class="kpi-card realized">
            <div class="kpi-label">Réalisé</div>
            <div class="kpi-value">${formatObjectiveValue(objective.type, totalRealized)}</div>
            <div class="kpi-sub">Total cumulé</div>
          </div>
          <div class="kpi-card target">
            <div class="kpi-label">Objectif</div>
            <div class="kpi-value">${formatObjectiveValue(objective.type, totalTarget)}</div>
            <div class="kpi-sub">Cible à atteindre</div>
          </div>
          <div class="kpi-card remaining">
            <div class="kpi-label">Reste à faire</div>
            <div class="kpi-value">${formatObjectiveValue(objective.type, remaining)}</div>
            <div class="kpi-sub">À réaliser</div>
          </div>
        </div>
        
        <div class="chart-section">
          <h2>Évolution dans le temps — Vue d'ensemble</h2>
          <div class="charts-grid">
            <div class="chart-card">
              <h3>Courbes (Lignes)</h3>
              ${lineSvg || '<p style="color:#94a3b8;padding:40px 0;">Aucune donnée</p>'}
            </div>
            <div class="chart-card">
              <h3>Barres comparatives</h3>
              ${barSvg || '<p style="color:#94a3b8;padding:40px 0;">Aucune donnée</p>'}
            </div>
            <div class="chart-card">
              <h3>Synthèse</h3>
              ${donutHtml}
            </div>
          </div>
        </div>
        
        <div class="chart-section">
          <h2>Détail par période</h2>
          <table>
              <thead>
                <tr>
                  <th style="text-align:left">Période</th>
                  <th>Objectif</th>
                  <th>Réalisé</th>
                  <th>Écart</th>
                  <th>Progression</th>
                </tr>
              </thead>
              <tbody>
                ${evolutionData.map(item => {
                  const diff = item.realized - item.target;
                  const pct = item.target > 0 ? Math.min(Math.round((item.realized / item.target) * 100), 100) : 0;
                  const overflow = item.overflow || 0;
                  return `<tr>
                    <td>${item.period}</td>
                    <td>${formatObjectiveValue(objective.type, item.target)}</td>
                    <td style="font-weight:700">${formatObjectiveValue(objective.type, item.realized)}${overflow > 0 ? ` <span style="color:#059669;font-size:9px;font-weight:800">+${formatObjectiveValue(objective.type, overflow)}</span>` : ''}</td>
                    <td style="color:${diff >= 0 ? '#059669' : '#dc2626'}">${diff >= 0 ? '+' : ''}${formatObjectiveValue(objective.type, diff)}</td>
                    <td>${pct}%${overflow > 0 ? ' ✓' : ''}</td>
                  </tr>`;
                }).join('')}
              </tbody>
              <tfoot>
                <tr>
                  <td>Total</td>
                  <td>${formatObjectiveValue(objective.type, evolutionData.reduce((s, d) => s + (d.target || 0), 0))}</td>
                  <td>${formatObjectiveValue(objective.type, evolutionData.reduce((s, d) => s + (d.realized || 0), 0))}</td>
                  <td style="color:${(evolutionData.reduce((s, d) => s + (d.realized || 0), 0) - evolutionData.reduce((s, d) => s + (d.target || 0), 0)) >= 0 ? '#059669' : '#dc2626'}">${(evolutionData.reduce((s, d) => s + (d.realized || 0), 0) - evolutionData.reduce((s, d) => s + (d.target || 0), 0)) >= 0 ? '+' : ''}${formatObjectiveValue(objective.type, evolutionData.reduce((s, d) => s + (d.realized || 0), 0) - evolutionData.reduce((s, d) => s + (d.target || 0), 0))}</td>
                  <td>${totalTarget > 0 ? Math.round((totalRealized / totalTarget) * 100) : 0}%</td>
                </tr>
              </tfoot>
            </table>
        </div>
        
        <div class="footer">
          <span>Luxpure CRM — Tableau de bord des objectifs</span>
          <span>Période : ${objective.start_date ? new Date(objective.start_date).toLocaleDateString('fr-FR') : '—'} → ${objective.end_date ? new Date(objective.end_date).toLocaleDateString('fr-FR') : '—'}</span>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => { printWindow.print(); }, 500);
  };

  const handleExportExcel = () => {
    if (!evolutionData.length) return;
    const wb = XLSX.utils.book_new();

    // Sheet 1: Résumé (KPIs)
    const resumeData = [
      ['LUXPURE CRM — RAPPORT D\'ÉVOLUTION'],
      [''],
      ['Objectif', objective.title],
      ['Type', typeConfig?.title || objective.type],
      ['Période', `${objective.start_date ? new Date(objective.start_date).toLocaleDateString('fr-FR') : '—'} → ${objective.end_date ? new Date(objective.end_date).toLocaleDateString('fr-FR') : '—'}`],
      ['Date de génération', new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })],
      [''],
      ['INDICATEURS CLÉS'],
      ['Progression', `${progress}%`],
      ['Réalisé', formatObjectiveValue(objective.type, totalRealized)],
      ['Objectif', formatObjectiveValue(objective.type, totalTarget)],
      ['Reste à faire', formatObjectiveValue(objective.type, remaining)],
      [''],
      ['STATISTIQUES PAR PÉRIODE'],
      ['Période', 'Objectif', 'Réalisé', 'Écart', 'Progression (%)'],
    ];

    evolutionData.forEach(item => {
      const diff = item.realized - item.target;
      const pct = item.target > 0 ? Math.round((item.realized / item.target) * 100) : 0;
      resumeData.push([
        item.period,
        item.target,
        item.realized,
        diff,
        pct
      ]);
    });

    resumeData.push(['Total', totalTarget, totalRealized, totalRealized - totalTarget, progress]);

    const wsResume = XLSX.utils.aoa_to_sheet(resumeData);

    // Column widths for Résumé
    wsResume['!cols'] = [
      { wch: 22 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 16 }
    ];

    // Merge header
    wsResume['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 4 } },
      { s: { r: 7, c: 0 }, e: { r: 7, c: 4 } },
      { s: { r: 13, c: 0 }, e: { r: 13, c: 4 } },
    ];

    XLSX.utils.book_append_sheet(wb, wsResume, 'Résumé');

    // Sheet 2: Données
    const dataRows = [
      ['Période', 'Objectif', 'Réalisé', 'Écart', 'Progression (%)'],
    ];

    evolutionData.forEach(item => {
      const diff = item.realized - item.target;
      const pct = item.target > 0 ? Math.round((item.realized / item.target) * 100) : 0;
      dataRows.push([item.period, item.target, item.realized, diff, pct]);
    });

    dataRows.push(['Total', totalTarget, totalRealized, totalRealized - totalTarget, progress]);

    const wsData = XLSX.utils.aoa_to_sheet(dataRows);
    wsData['!cols'] = [
      { wch: 20 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 16 }
    ];

    XLSX.utils.book_append_sheet(wb, wsData, 'Données');

    XLSX.writeFile(wb, `evolution-${objective.title || 'objectif'}.xlsx`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-200 dark:border-slate-700 border-t-indigo-600" />
      </div>
    );
  }

  if (!objective) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="text-center bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-8 max-w-md">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Objectif non trouvé</h1>
          <button onClick={() => navigate('/objectives')} className="mt-4 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors">
            Retour aux objectifs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 print:bg-white">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm dark:bg-slate-800/95 dark:border-slate-700/50 print:hidden">
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/objectives')} className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />
              <div>
                <h1 className="text-lg font-semibold text-slate-900 dark:text-white">{objective.title}</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">Évolution détaillée • {typeConfig?.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 print:hidden">
              <div className="flex gap-1 bg-slate-100 dark:bg-slate-700/50 rounded-lg p-0.5">
                {[
                  { key: 'day', label: 'Jour' },
                  { key: 'week', label: 'Semaine' },
                  { key: 'month', label: 'Mois' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setGranularity(key)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                      granularity === key
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />
              <button onClick={handleExportPDF} className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 flex items-center gap-1.5 transition-colors">
                <FileText className="w-4 h-4" />
                Export PDF
              </button>
              <button onClick={handleExportExcel} className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 flex items-center gap-1.5 transition-colors">
                <Table2 className="w-4 h-4" />
                Export Excel
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-6 py-6 space-y-6">
        {/* Stats Summary */}
        <div className="grid grid-cols-4 gap-4 print:grid-cols-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 dark:bg-slate-800/40 dark:border-slate-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">Progression</span>
              <TrendingUp className="w-4 h-4 text-indigo-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{progress}%</p>
            <div className="mt-2 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(progress, 100)}%`, backgroundColor: typeConfig?.realizedColor || '#10B981' }} />
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 dark:bg-slate-800/40 dark:border-slate-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">Réalisé</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-2xl font-bold text-emerald-600">{formatObjectiveValue(objective.type, totalRealized)}</p>
            <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">Total cumulé</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 dark:bg-slate-800/40 dark:border-slate-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">Objectif</span>
              <Target className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatObjectiveValue(objective.type, totalTarget)}</p>
            <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">Cible à atteindre</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 dark:bg-slate-800/40 dark:border-slate-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">Meilleure période</span>
              <Activity className="w-4 h-4 text-purple-500" />
            </div>
            <p className="text-2xl font-bold text-purple-600">{bestPeriod ? bestPeriod.period : '—'}</p>
            <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">{bestPeriod ? formatObjectiveValue(objective.type, bestPeriod.realized) : 'Aucune donnée'}</p>
          </div>
        </div>

        {/* Chart Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden dark:bg-slate-800/40 dark:border-slate-700/50">
          {/* Chart Header */}
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700/50 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Évolution dans le temps</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {objective.start_date && objective.end_date
                  ? `${new Date(objective.start_date).toLocaleDateString('fr-FR')} — ${new Date(objective.end_date).toLocaleDateString('fr-FR')}`
                  : 'Période non définie'}
                {' • '}{periodsCount} période{periodsCount !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex gap-1 bg-slate-100 dark:bg-slate-700/50 rounded-lg p-0.5 print:hidden">
              {[
                { key: 'line', label: 'Lignes', icon: LineChartIcon },
                { key: 'bar', label: 'Barres', icon: BarChart3 },
                { key: 'donut', label: 'Synthèse', icon: PieChart },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setChartType(key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                    chartType === key
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Chart Body */}
          <div className="p-6" style={{ minHeight: '600px' }}>
            {chartType === 'donut' ? (
              <div className="h-full flex items-center justify-center" style={{ minHeight: '560px' }}>
                <div className="flex flex-col items-center gap-8">
                  <div className="relative">
                    <svg className="w-64 h-64 -rotate-90" viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="50" fill="none" stroke="#f1f5f9" strokeWidth="14" />
                      <circle
                        cx="60" cy="60" r="50" fill="none"
                        stroke={typeConfig?.realizedColor || '#10B981'} strokeWidth="14" strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 50}
                        strokeDashoffset={2 * Math.PI * 50 * (1 - Math.min(progress / 100, 1))}
                        className="transition-all duration-700 ease-out"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-5xl font-extrabold text-slate-900 dark:text-white">{progress}%</span>
                      <span className="text-sm font-medium text-slate-400 mt-1">réalisé</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-slate-900 dark:text-white">{formatObjectiveValue(objective.type, totalRealized)}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Réalisé</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-slate-900 dark:text-white">{formatObjectiveValue(objective.type, totalTarget)}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Objectif</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : evolutionData.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-4" style={{ minHeight: '560px' }}>
                <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center">
                  <Activity className="w-10 h-10 text-slate-400" />
                </div>
                <p className="text-slate-500 dark:text-slate-400 font-medium">Aucune donnée d'évolution</p>
              </div>
            ) : chartType === 'line' ? (
              <ResponsiveContainer width="100%" height={560}>
                <LineChart data={evolutionData} margin={{ top: 20, right: 40, left: 20, bottom: 20 }}>
                  <defs>
                    <linearGradient id="evoGradRealized" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={typeConfig?.realizedColor || '#10B981'} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={typeConfig?.realizedColor || '#10B981'} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: '#64748B', fontWeight: 500 }} dy={10} minTickGap={30} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: '#64748B' }} dx={-8} tickFormatter={(v) => { if (v >= 1000000) return (v/1000000).toFixed(1)+'M'; if (v >= 1000) return (v/1000).toFixed(0)+'k'; return v; }} />
                  <Tooltip content={<CustomTooltip unit={typeConfig?.unit} />} cursor={{ stroke: '#CBD5E1', strokeWidth: 1 }} />
                  <Legend wrapperStyle={{ fontSize: 13 }} />
                  <Line type="monotone" dataKey="target" name="Objectif" stroke={typeConfig?.targetColor || '#8B5CF6'} strokeWidth={2} strokeDasharray="6 4" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="realized" name="Réalisé" stroke={typeConfig?.realizedColor || '#10B981'} strokeWidth={3} dot={{ r: 5, fill: typeConfig?.realizedColor || '#10B981', stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 7 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height={560}>
                <BarChart data={evolutionData} margin={{ top: 20, right: 40, left: 20, bottom: 20 }}>
                  <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: '#64748B' }} dy={10} minTickGap={30} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: '#64748B' }} dx={-8} tickFormatter={(v) => { if (v >= 1000000) return (v/1000000).toFixed(0)+'M'; if (v >= 1000) return (v/1000).toFixed(0)+'k'; return v; }} />
                  <Tooltip content={<CustomTooltip unit={typeConfig?.unit} />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                  <Legend wrapperStyle={{ fontSize: 13 }} iconType="circle" iconSize={10} />
                  <Bar dataKey="realized" name="Réalisé" fill={typeConfig?.realizedColor || '#10B981'} radius={[8, 8, 0, 0]} barSize={40} animationDuration={1200} />
                  <Bar dataKey="target" name="Objectif" fill={typeConfig?.targetColor || '#8B5CF6'} radius={[8, 8, 0, 0]} barSize={40} animationDuration={1200} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Detailed Stats Table */}
        {evolutionData.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden dark:bg-slate-800/40 dark:border-slate-700/50">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700/50">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Détail par période</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Période</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Objectif</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Réalisé</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Écart</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Progression</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {evolutionData.map((item, idx) => {
                    const diff = item.realized - item.target;
                    const pct = item.target > 0 ? Math.min(Math.round((item.realized / item.target) * 100), 100) : 0;
                    const overflow = item.overflow || 0;
                    return (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-6 py-3 text-sm font-medium text-slate-900 dark:text-white">{item.period}</td>
                        <td className="px-6 py-3 text-sm text-slate-600 dark:text-slate-300 text-right">{formatObjectiveValue(objective.type, item.target)}</td>
                        <td className="px-6 py-3 text-sm font-semibold text-slate-900 dark:text-white text-right">
                          <button
                            onClick={() => item.realized > 0 && handleOpenPeriodData(item)}
                            className={`inline-flex items-center gap-1 group ${item.realized > 0 ? 'cursor-pointer hover:text-blue-600 transition-colors' : 'cursor-default'}`}
                          >
                            {formatObjectiveValue(objective.type, item.realized)}
                            {overflow > 0 && (
                              <span className="ml-1 inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200">
                                +{formatObjectiveValue(objective.type, overflow)}
                              </span>
                            )}
                            {item.realized > 0 && (
                              <Eye className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                          </button>
                        </td>
                        <td className={`px-6 py-3 text-sm font-medium text-right ${diff >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                          {diff >= 0 ? '+' : ''}{formatObjectiveValue(objective.type, diff)}
                        </td>
                        <td className="px-6 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-20 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: pct >= 80 ? '#10B981' : pct >= 50 ? '#3B82F6' : pct >= 25 ? '#F59E0B' : '#F43F5E' }} />
                            </div>
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 w-10 text-right">
                              {pct}%
                              {overflow > 0 && <span className="text-emerald-600 ml-0.5">✓</span>}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 font-semibold">
                    <td className="px-6 py-3 text-sm text-slate-900 dark:text-white">Total</td>
                    <td className="px-6 py-3 text-sm text-slate-900 dark:text-white text-right">{formatObjectiveValue(objective.type, totalTarget)}</td>
                    <td className="px-6 py-3 text-sm text-slate-900 dark:text-white text-right">{formatObjectiveValue(objective.type, totalRealized)}</td>
                    <td className={`px-6 py-3 text-sm text-right ${(totalRealized - totalTarget) >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {(totalRealized - totalTarget) >= 0 ? '+' : ''}{formatObjectiveValue(objective.type, totalRealized - totalTarget)}
                    </td>
                    <td className="px-6 py-3 text-sm text-right">{progress}%</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Period Data Modal */}
      {periodModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setPeriodModal({ open: false, period: null, startDate: null, endDate: null })} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-[95vw] max-w-4xl max-h-[80vh] flex flex-col overflow-hidden dark:bg-slate-800">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: typeConfig?.bgColor }}>
                  {typeConfig?.icon && <typeConfig.icon className="h-5 w-5" style={{ color: typeConfig?.textColor }} />}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {periodModal.period}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {periodCount} enregistrement{periodCount !== 1 ? 's' : ''}
                    {periodModal.startDate && periodModal.endDate && (
                      <> · {new Date(periodModal.startDate).toLocaleDateString('fr-FR')} — {new Date(periodModal.endDate).toLocaleDateString('fr-FR')}</>
                    )}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPeriodModal({ open: false, period: null, startDate: null, endDate: null })}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {periodLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="w-10 h-10 border-3 border-slate-200 dark:border-slate-600 rounded-full mb-4">
                    <div className="w-10 h-10 border-3 border-blue-500 rounded-full border-t-transparent animate-spin" />
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Chargement...</p>
                </div>
              ) : periodRecords.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center mb-3">
                    <Activity className="h-7 w-7 text-slate-400" />
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 font-medium">Aucune donnée pour cette période</p>
                </div>
              ) : (objective?.type === 'calls' || objective?.type === 'meetings') ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700">
                        <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Date</th>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Lead / Client</th>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Commercial</th>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Statut</th>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Durée</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                      {periodRecords.map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="px-4 py-2.5 text-sm text-slate-900 dark:text-white">
                            {new Date(item.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                            <br />
                            <span className="text-xs text-slate-400">
                              {new Date(item.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </td>
                          <td className="px-4 py-2.5">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">{item.lead_name}</p>
                            {item.client_name !== '—' && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">{item.client_name}</p>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300">{item.commercial}</td>
                          <td className="px-4 py-2.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                              item.status === 'completed' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:ring-emerald-800'
                              : item.status === 'pending' ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:ring-amber-800'
                              : 'bg-slate-100 text-slate-500 ring-1 ring-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:ring-slate-600'
                            }`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300">
                            {item.duration != null ? `${item.duration} min` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (objective?.type === 'leads' || objective?.type === 'revenue') ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700">
                        <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Date</th>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Lead / Client</th>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Commercial</th>
                        {objective?.type === 'revenue' && (
                          <th className="text-right px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Valeur</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                      {periodRecords.map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="px-4 py-2.5 text-sm text-slate-900 dark:text-white">
                            {new Date(item.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="px-4 py-2.5">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">{item.lead_name}</p>
                            {item.client_name !== '—' && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">{item.client_name}</p>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300">{item.commercial}</td>
                          {objective?.type === 'revenue' && (
                            <td className="px-4 py-2.5 text-sm font-semibold text-emerald-600 text-right">
                              {item.value != null ? `${Number(item.value).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD` : '—'}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700">
                        <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Date</th>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Lead / Client</th>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Commercial</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                      {periodRecords.map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="px-4 py-2.5 text-sm text-slate-900 dark:text-white">
                            {new Date(item.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="px-4 py-2.5">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">{item.lead_name}</p>
                            {item.client_name !== '—' && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">{item.client_name}</p>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300">{item.commercial}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {periodCount} enregistrement{periodCount !== 1 ? 's' : ''} • {periodModal.period}
              </p>
              <button
                onClick={() => setPeriodModal({ open: false, period: null, startDate: null, endDate: null })}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium rounded-lg transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
