import { detectIntent } from './intentDetection.js';
import { searchCoin } from './coinDetector.js';
import { fetchCoinProfile } from '../api/profile.js';
import { fetchCoinData } from '../api/price.js';
import { fetchMarketChart } from '../api/history.js';
import { fetchTrendingList } from '../api/trending.js';
import {
    formatTimeframeResponse,
    formatProfileResponse,
    formatTrendingExplanation,
    formatResponse,
    formatAnalysisResponse,
    formatTrendingList
} from './formatters.js';

export async function processAI(query) {
    if (!query) return '';
    const intent = detectIntent(query);

    if (intent.isGreeting) {
        return 'Hi! How can I help you with cryptocurrency today? Ask about prices, specific coins, or market trends.';
    }

    if (intent.shouldRejectCasual) {
        return 'I cannot fetch that because it is not related to cryptocurrency.';
    }

    if (intent.whyTrendingIntent) {
        const coin = await searchCoin(query);
        if (!coin) {
            return "I couldn’t find that coin. Please check the spelling.";
        }
        const trendingCoins = await fetchTrendingList();
        if (!Array.isArray(trendingCoins)) {
            return 'API did not return data.';
        }
        const trendingEntry = trendingCoins.find(item => {
            const itemId = item?.item?.id;
            const itemSymbol = (item?.item?.symbol || '').toLowerCase();
            return itemId === coin.id || itemSymbol === (coin.symbol || '').toLowerCase();
        });
        const marketData = await fetchCoinData(coin.id);
        if (!marketData) return 'API did not return data.';
        return formatTrendingExplanation(coin, marketData, trendingEntry);
    }

    if (intent.trendingListIntent) {
        const trendingCoins = await fetchTrendingList();
        if (!Array.isArray(trendingCoins)) {
            return 'API did not return data.';
        }
        return formatTrendingList(trendingCoins);
    }

    const coin = await searchCoin(query);
    if (!coin) {
        return "I couldn’t find that coin. Please check the spelling.";
    }

    if (intent.profileIntent) {
        const profile = await fetchCoinProfile(coin.id);
        if (!profile) return 'API did not return data.';
        return formatProfileResponse(profile);
    }

    if (intent.timeframe) {
        const history = await fetchMarketChart(coin.id, intent.timeframe.days);
        if (!history || !history.prices?.length) {
            return `I couldn’t fetch ${intent.timeframe.label} data for that coin.`;
        }
        return formatTimeframeResponse(coin.name, coin.symbol, intent.timeframe.label, history);
    }

    const marketData = await fetchCoinData(coin.id);
    if (!marketData) return 'API did not return data.';

    if (intent.isWhyQuestion || intent.isLossQuestion || intent.priceMovementIntent) {
        return formatAnalysisResponse(coin.name, coin.symbol, marketData);
    }

    return formatResponse(coin.name, coin.symbol, marketData);
}
