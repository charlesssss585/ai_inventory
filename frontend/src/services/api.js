import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000',
    headers: {
        'Content-Type': 'application/json',
    },
});

export const dashboardApi = {
    getOverview: async () => {
        try {
            const res = await api.get('/dashboard/overview');
            return res.data;
        } catch (error) {
            console.error("Error fetching overview", error);
            throw error;
        }
    },

    getRecentAlerts: async () => {
        return [
            { id: 1, message: "Widget A stock is critically low (2 remaining)", type: "critical", time: "10 mins ago" },
            { id: 2, message: "Server Rack B reached reorder level", type: "warning", time: "1 hour ago" }
        ];
    }
};

export const productApi = {
    // Added trailing slashes to match FastAPI requirements
    getProducts: () => api.get('/products/'),
    getProduct: (id) => api.get(`/products/${id}/`),
    createProduct: (data) => api.post('/products/', data),
    updateProduct: (id, data) => api.put(`/products/${id}/`, data),
    deleteProduct: (id) => api.delete(`/products/${id}/`),
};

// Updated from mockSalesApi to real API calls to match your new backend
export const salesApi = {
    sellProduct: (id, amount) => api.post(`/products/sell/${id}?amount=${amount}`),
    restockProduct: (id, amount) => api.post(`/products/restock/${id}?amount=${amount}`),
};

// ML Prediction API — proxied through FastAPI to Flask
export const predictApi = {
    /**
     * Get a sales quantity prediction from the ML model.
     * @param {Object} data - e.g. { product_id: 245, day: 4, month: 3, discount: 0.05, season: "Summer", day_of_week: "Tuesday" }
     */
    getPrediction: async (data) => {
        const res = await api.post('/predict', data);
        return res.data;
    },

    /** Check if the ML service is reachable */
    checkHealth: async () => {
        const res = await api.get('/predict/health');
        return res.data;
    },
};

export const reportsApi = {
    getAnalytics: async () => {
        const res = await api.get('/reports/analytics');
        return res.data;
    }
};

export default api;
