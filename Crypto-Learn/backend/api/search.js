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

export async function fetchSearchResults(query) {
    if (!query || !query.trim()) return [];
    const { baseUrl } = getApiConfig();
    try {
        const url = `${baseUrl}/search?query=${encodeURIComponent(query)}`;
        const response = await fetch(url, { headers: getHeaders() });
        if (!response.ok) return null;
        const data = await response.json();
        return Array.isArray(data?.coins) ? data.coins : [];
    } catch (error) {
        console.error('fetchSearchResults error', error);
        return null;
    }
}
