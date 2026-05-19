import { useState, useEffect, useCallback } from 'react';
import { getActivities, createActivity, updateActivityStatus, deleteActivity } from '../services/activityService';

export const useActivities = (initialFilter = 'all') => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState(initialFilter);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getActivities(filter);
      setActivities(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const addActivity = async (data) => {
    try {
      const newActivity = await createActivity(data);
      await fetchActivities();
      return newActivity;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const completeActivity = async (id) => {
    try {
      await updateActivityStatus(id, 'completed');
      await fetchActivities();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const removeActivity = async (id) => {
    try {
      await deleteActivity(id);
      await fetchActivities();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return {
    activities,
    loading,
    error,
    filter,
    setFilter,
    addActivity,
    completeActivity,
    removeActivity,
    refresh: fetchActivities,
  };
};