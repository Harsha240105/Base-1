const FALLBACK_KEY = 'CG-oeacZESd629W4NHFyvqfKdx6';

function getApiConfig() {
    const env = window.ENV || {};
    return {
        key: env.API_KEY || FALLBACK_KEY,
        baseUrl: env.COINGECKO_BASE_URL || 'https://api.coingecko.com/api/v3'
    };
}

function getHeaders() {
    return {
        'X-API-KEY': getApiConfig().key,
        'Accept': 'application/json'
    };
}

export async function fetchMarketChart(coinId, days) {
    if (!coinId) return null;
    const { baseUrl } = getApiConfig();
    try {
        const url = `${baseUrl}/coins/${coinId}/market_chart?vs_currency=usd&days=${encodeURIComponent(days)}`;
        const response = await fetch(url, { headers: getHeaders() });
        if (!response.ok) return null;
        return response.json();
    } catch (error) {
        console.error('fetchMarketChart error', error);
        return null;
    }
}
