import axios from 'axios';

const api = axios.create({ baseURL: '/api', headers: { Accept: 'application/json' } });

api.interceptors.request.use((cfg) => {
    const token = localStorage.getItem('token');
    if (token) cfg.headers.Authorization = `Bearer ${token}`;
    return cfg;
});

api.interceptors.response.use(
    (r) => r,
    (err) => {
        const isAuthCall = /\/(login|register)$/.test(err.config?.url || '');
        if (err.response?.status === 401 && !isAuthCall) {
            localStorage.removeItem('token');
            window.dispatchEvent(new Event('auth:expired'));
        }
        return Promise.reject(err);
    }
);

export const errorMessage = (err) => err.response?.data?.message || err.message || 'Something went wrong.';
export const fieldErrors = (err) => err.response?.data?.errors || {};

export const fmtDate = (iso) =>
    iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';

export async function downloadReport(id) {
    const res = await api.get(`/scans/${id}/report`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xray-report-${id}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

export default api;
