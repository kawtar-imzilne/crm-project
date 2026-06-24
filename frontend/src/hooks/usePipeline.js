// frontend/src/hooks/usePipeline.js
import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export const usePipeline = (startDate, endDate) => {
    const [stages, setStages] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // جلب الـ pipeline كامل (المراحل و الـ leads)
    const fetchPipeline = useCallback(async () => {
        try {
            setLoading(true);
            const params = {};
            if (startDate) params.start_date = startDate;
            if (endDate) params.end_date = endDate;
            
            console.log('📊 Fetching pipeline with params:', params);
            
            const response = await api.get('/pipeline', { params });
            console.log('✅ Pipeline response:', response.data);
            
            // التأكد من الشكل الصحيح للبيانات
            if (response.data.success && response.data.data.stages) {
                setStages(response.data.data.stages);
            } else if (response.data.stages) {
                setStages(response.data.stages);
            } else {
                setStages([]);
                console.warn('Structure de données inattendue:', response.data);
            }
            
            setError(null);
        } catch (err) {
            console.error('❌ Pipeline error:', err);
            setError(err.response?.data?.message || err.message);
            setStages([]);
        } finally {
            setLoading(false);
        }
    }, [startDate, endDate]);

    // جلب الإحصائيات
    const fetchStats = useCallback(async () => {
        try {
            const params = {};
            if (startDate) params.start_date = startDate;
            if (endDate) params.end_date = endDate;
            
            const response = await api.get('/pipeline/stats', { params });
            console.log('📊 Stats response:', response.data);
            
            if (response.data.success && response.data.data) {
                setStats(response.data.data);
            } else if (response.data.data) {
                setStats(response.data.data);
            } else {
                setStats(response.data);
            }
        } catch (err) {
            console.error('❌ Stats error:', err);
            setStats(null);
        }
    }, [startDate, endDate]);

    // تحريك lead من مرحلة لمرحلة
    const moveLead = async (leadId, targetStageId, targetStageName, reason = '') => {
        try {
            console.log(`🔄 Moving lead ${leadId} to stage ${targetStageId} (${targetStageName})`);
            
            const body = {
                stage_id: targetStageId,
                description: reason
                    ? `Déplacé vers ${targetStageName} - Raison: ${reason}`
                    : `Déplacé vers ${targetStageName}`
            };
            if (reason) {
                body.lost_reason = reason;
            }

            const response = await api.put(`/pipeline/leads/${leadId}/move`, body);
            
            console.log('✅ Move response:', response.data);
            
            // تحديث البيانات بعد التحرك
            await fetchPipeline();
            await fetchStats();

            window.dispatchEvent(new CustomEvent('leadUpdated', {
                detail: {
                    leadId,
                    status: targetStageName === 'Converti' ? 'converted' : 'updated'
                }
            }));
            
            return true;
        } catch (err) {
            console.error('❌ Move lead error:', err);
            return false;
        }
    };

    // تحديث يدوي
    const refetch = useCallback(() => {
        fetchPipeline();
        fetchStats();
    }, [fetchPipeline, fetchStats]);

    // جلب البيانات عند تحميل الصفحة أو تغيير التواريخ
    useEffect(() => {
        fetchPipeline();
        fetchStats();
    }, [fetchPipeline, fetchStats]);

    return {
        stages,      // قائمة المراحل مع الـ leads ديال كل مرحلة
        stats,       // الإحصائيات (total, conversion_rate, lost, etc.)
        loading,     // حالة التحميل
        error,       // الخطأ إن وجد
        moveLead,    // دالة لتحريك lead
        refetch      // دالة لتحديث البيانات
    };
};