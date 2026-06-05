import { useEffect, useState } from 'react';
import api from '../services/api';

export function useAuth() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    let mounted = true;
    api.get('/me')
      .then((res) => { if (mounted) setUser(res.data); })
      .catch(() => { if (mounted) setUser(null); });
    return () => { mounted = false; };
  }, []);
  return { user };
}

export default useAuth;
