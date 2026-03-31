import { useState, useEffect, useCallback } from 'react';
import { productApi } from '../services/api';

export const useInventoryData = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Dynamic metrics
    const [overview, setOverview] = useState({
        totalProducts: 0,
        totalStockValue: 0,
        highRiskItems: 0,
        healthScore: 100,
    });
    
    const [alerts, setAlerts] = useState([]);

    const fetchInventory = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await productApi.getProducts();
            const data = Array.isArray(res.data) ? res.data : [];
            setProducts(data);
            
            // Calculate Overview metrics
            const totalProducts = data.length;
            let totalStockValue = 0;
            let highRiskItems = 0;
            let healthyItems = 0;
            const liveAlerts = [];
            
            data.forEach(product => {
                const stock = product.current_stock ?? 0;
                const cost = product.cost_price ?? 0;
                const reorder = product.reorder_level ?? 20;
                
                totalStockValue += stock * cost;
                
                if (stock <= 0) {
                    highRiskItems++;
                    liveAlerts.push({
                        id: product.id + '-stockout',
                        message: `${product.name} is OUT OF STOCK. Immediate restock required.`,
                        type: 'critical',
                        time: 'Just now', // Mock time for UI
                        product: product
                    });
                } else if (stock <= reorder * 0.5) {
                    highRiskItems++;
                    liveAlerts.push({
                        id: product.id + '-critical',
                        message: `${product.name} stock is critically low (${stock} remaining).`,
                        type: 'critical',
                        time: 'Recently',
                        product: product
                    });
                } else if (stock <= reorder) {
                    // It's low stock but not high risk
                    liveAlerts.push({
                        id: product.id + '-warning',
                        message: `${product.name} reached reorder level (${stock} remaining).`,
                        type: 'warning',
                        time: 'Recently',
                        product: product
                    });
                } else {
                    healthyItems++;
                }
            });

            const healthScore = totalProducts > 0 
                ? Math.round((healthyItems / totalProducts) * 100) 
                : 100;

            setOverview({
                totalProducts,
                totalStockValue,
                highRiskItems,
                healthScore,
            });
            
            setAlerts(liveAlerts);

        } catch (err) {
            console.error("Failed to fetch inventory:", err);
            setError(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchInventory();
    }, [fetchInventory]);

    return { products, overview, alerts, loading, error, refetch: fetchInventory };
};
