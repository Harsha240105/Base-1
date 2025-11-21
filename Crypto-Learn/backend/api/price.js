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

export async function fetchCoinData(coinId) {
    if (!coinId) return null;
    const { baseUrl } = getApiConfig();
    try {
        const url = `${baseUrl}/simple/price?ids=${encodeURIComponent(coinId)}&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true`;
        const response = await fetch(url, { headers: getHeaders() });
        if (!response.ok) return null;
        const data = await response.json();
        if (data && data[coinId]) {
            return {
                usd: data[coinId].usd,
                usd_24h_change: data[coinId].usd_24h_change || data[coinId].usd_24h_change_in_currency || null,
                usd_market_cap: data[coinId].usd_market_cap || null
            };
        }
        return null;
    } catch (error) {
        console.error('fetchCoinData error', error);
        return null;
    }
}
