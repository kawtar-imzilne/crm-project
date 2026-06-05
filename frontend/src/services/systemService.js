export async function getSystemInfo(params = {}) {
  const qs = new URLSearchParams(params).toString();
  const url = '/api/system-info' + (qs ? `?${qs}` : '');
  const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
  if (!res.ok) throw new Error(`Network error: ${res.status}`);
  return res.json();
}

export default { getSystemInfo };
