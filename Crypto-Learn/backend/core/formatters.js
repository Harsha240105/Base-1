function formatCurrency(value) {
    if (typeof value !== 'number' || Number.isNaN(value)) return 'N/A';
    return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function describeChange(change, label, name, startPrice, endPrice, changeLabel) {
    if (change <= -10) {
        return `Severe ${label} decline: ${name} slid from ${startPrice} to ${endPrice}, losing ${changeLabel}%.`;
    }
    if (change < -2) {
        return `Healthy correction: ${name} fell from ${startPrice} to ${endPrice} (${changeLabel}%), likely due to profit-taking.`;
    }
    if (change <= 2) {
        return `${label} consolidation: ${name} stayed between ${startPrice} and ${endPrice}, barely moving (${changeLabel}%).`;
    }
    if (change <= 10) {
        return `Gradual growth: ${name} went from ${startPrice} to ${endPrice}, gaining ${changeLabel}% as demand edged higher.`;
    }
    return `Strong upward momentum: ${name} surged from ${startPrice} to ${endPrice}, rallying ${changeLabel}% in ${label}.`;
}

function formatTimeframeResponse(name, symbol, label, history) {
    const prices = Array.isArray(history?.prices) ? history.prices : [];
    if (!prices.length) return 'API did not return data.';
    const firstPrice = prices[0][1];
    const latestPrice = prices.at(-1)[1];
    if (typeof firstPrice !== 'number' || typeof latestPrice !== 'number' || firstPrice === 0) {
        return 'API did not return data.';
    }
    const change = ((latestPrice - firstPrice) / firstPrice) * 100;
    const changeLabel = change.toFixed(2);
    const startPrice = formatCurrency(firstPrice);
    const endPrice = formatCurrency(latestPrice);
    const insight = describeChange(change, label, name, startPrice, endPrice, changeLabel);
    const symbolLabel = symbol ? symbol.toUpperCase() : '';
    return `
        <strong class="text-white text-lg">${name} (${symbolLabel}) — ${label} Motion</strong><br>
        <div class="mt-2 space-y-1">
            <div>Start: <span class="font-mono text-white font-bold">${startPrice}</span></div>
            <div>End: <span class="font-mono text-white font-bold">${endPrice}</span></div>
            <div>Change: <span class="text-white font-bold">${changeLabel}%</span></div>
        </div>
        <div class="mt-3 text-sm text-white/80 leading-relaxed">
            ${insight}
        </div>
    `;
}

function sanitizeDescription(text) {
    if (!text) return '';
    const stripped = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const sentences = stripped.split('. ');
    return sentences.slice(0, 2).join('. ') + (stripped.includes('.') ? '.' : '');
}

function formatProfileResponse(profile) {
    const name = profile.name || 'Unknown';
    const symbol = profile.symbol ? profile.symbol.toUpperCase() : '';
    const desc = sanitizeDescription(profile.description?.en || '');
    const genesis = profile.genesis_date ? new Date(profile.genesis_date).getFullYear() : 'N/A';
    const category = Array.isArray(profile.categories) && profile.categories.length ? profile.categories[0] : 'General';
    const rank = profile.market_cap_rank || 'N/A';
    const price = profile.market_data?.current_price?.usd ? formatCurrency(profile.market_data.current_price.usd) : 'N/A';
    const ath = profile.market_data?.ath?.usd ? formatCurrency(profile.market_data.ath.usd) : 'N/A';
    const athDate = profile.market_data?.ath_date?.usd ? new Date(profile.market_data.ath_date.usd).toLocaleDateString() : 'N/A';
    const marketCap = profile.market_data?.market_cap?.usd ? formatCurrency(profile.market_data.market_cap.usd) : 'N/A';
    const volume = profile.market_data?.total_volume?.usd ? formatCurrency(profile.market_data.total_volume.usd) : 'N/A';
    return `
        <strong class="text-white text-lg">${name} (${symbol}) — Overview</strong><br>
        <div class="mt-2 text-sm text-white/80 leading-relaxed">
            ${desc || 'No description available.'}
        </div>
        <div class="mt-3 grid grid-cols-2 gap-3 text-xs text-white/60">
            <div>Launch: ${genesis}</div>
            <div>Category: ${category}</div>
            <div>Rank: ${rank}</div>
            <div>Price: ${price}</div>
            <div>Market Cap: ${marketCap}</div>
            <div>24h Volume: ${volume}</div>
            <div>All-Time High: ${ath}</div>
            <div>ATH Date: ${athDate}</div>
        </div>
    `;
}

function formatTrendingExplanation(coin, marketData, trendingEntry) {
    const change = typeof marketData?.usd_24h_change === 'number' ? marketData.usd_24h_change : null;
    const changeLabel = change !== null ? `${change.toFixed(2)}%` : 'N/A';
    const symbolLabel = coin.symbol ? coin.symbol.toUpperCase() : '';
    if (trendingEntry) {
        const rank = trendingEntry.item?.market_cap_rank || 'N/A';
        const score = trendingEntry.item?.score ?? 'N/A';
        return `
            <strong class="text-white text-lg">${coin.name} (${symbolLabel}) — Trending Insight</strong><br>
            <div class="mt-2 text-sm text-white/80 leading-relaxed">
                Ranked #${rank} on CoinGecko's trending list with a score of ${score}. The 24h change is ${changeLabel}, signaling ${change >= 0 ? 'buy-side interest' : 'consolidation'} around the asset.
            </div>
        `;
    }
    return `
        <strong class="text-white text-lg">${coin.name} (${symbolLabel}) — Market Pulse</strong><br>
        <div class="mt-2 text-sm text-white/80 leading-relaxed">
            It's not currently on the trending list, but the 24h change is ${changeLabel}, so the price movement is ${change >= 0 ? 'supportive' : 'showing pressure'} for now.
        </div>
    `;
}

function formatTrendingList(trendingCoins) {
    if (!Array.isArray(trendingCoins) || trendingCoins.length === 0) {
        return 'API did not return data.';
    }
    let html = `<strong class="text-white border-b border-white/20 pb-1 mb-2 block">Trending Searches</strong>`;
    trendingCoins.slice(0, 3).forEach(entry => {
        const coin = entry.item;
        html += `
            <div class="mb-2 last:mb-0 flex items-center gap-2">
                <img src="${coin.thumb}" class="w-4 h-4 rounded-full">
                <span>${coin.name} (${coin.symbol})</span>
                <span class="text-xs text-white/50 ml-auto">#${coin.market_cap_rank || 'N/A'}</span>
            </div>
        `;
    });
    return html;
}

function formatResponse(name, symbol, data) {
    const price = (typeof data?.usd === 'number') ? `$${data.usd.toLocaleString()}` : 'N/A';
    const change = (typeof data?.usd_24h_change === 'number') ? `${data.usd_24h_change.toFixed(2)}%` : 'N/A';
    const marketCap = data?.usd_market_cap ? `$${Math.floor(data.usd_market_cap).toLocaleString()}` : 'N/A';
    const trend = (typeof data?.usd_24h_change === 'number' && data.usd_24h_change >= 0) ? '📈' : '📉';
    const colorClass = (typeof data?.usd_24h_change === 'number' && data.usd_24h_change >= 0) ? 'text-green-400' : 'text-red-400';
    return `
        <strong class="text-white text-lg">${name} (${symbol})</strong><br>
        <div class="mt-2 space-y-1">
            <div>Price: <span class="font-mono text-white font-bold">${price}</span> <span class="${colorClass}">${trend}</span></div>
            <div>24h Change: <span class="${colorClass}">${change}</span></div>
            <div class="text-white/70 text-xs mt-2">Market Cap: ${marketCap}</div>
        </div>
    `;
}

function formatAnalysisResponse(name, symbol, data) {
    const change = data?.usd_24h_change || 0;
    const colorClass = change >= 0 ? 'text-green-400' : 'text-red-400';
    const trendIcon = change >= 0 ? '🚀' : '📉';
    let insight = '';
    let investorOutlook = '';
    if (change <= -10) {
        insight = `<strong>Heavy Correction:</strong> ${name} has dropped significantly. This suggests panic selling or a broader macro pullback.`;
        investorOutlook = 'Risk-off sentiment is dominant. Wait for stabilized support before committing fresh capital.';
    } else if (change < 0) {
        insight = `<strong>Profit Taking:</strong> The dip looks like routine volatility rather than a structural bear shift.`;
        investorOutlook = 'Seasoned investors often use these moments to average in at reduced levels.';
    } else if (change < 5) {
        insight = `<strong>Consolidation:</strong> ${name} is holding gains and may be building pressure for another breakout.`;
        investorOutlook = 'Smart money is watching for a breakout, so patience is key right now.';
    } else {
        insight = `<strong>Bullish Momentum:</strong> ${name} is seeing strong buying pressure. Social volume and demand are lifting the price.`;
        investorOutlook = 'Momentum traders are likely piling in; expect retail follow-through if volume holds.';
    }
    return `
        <div class="border-l-2 ${change >= 0 ? 'border-green-500' : 'border-red-500'} pl-3 mb-2">
            <strong class="text-lg text-white">${name} Analysis</strong> ${trendIcon}
        </div>
        <div class="text-sm text-white/80 mb-3 leading-relaxed">
            ${insight}
        </div>
        <div class="bg-white/5 p-3 rounded-lg mb-2">
            <div class="text-xs text-white/50 uppercase tracking-widest mb-1">Market Psychology</div>
            <div class="text-sm text-gray-300 italic">"${investorOutlook}"</div>
        </div>
        <div class="grid grid-cols-2 gap-2 text-xs text-white/60 mt-3 border-t border-white/10 pt-2">
            <div>Current: <span class="text-white">${formatCurrency(data?.usd ?? 0)}</span></div>
            <div>24h: <span class="${colorClass}">${change.toFixed(2)}%</span></div>
        </div>
    `;
}

export {
    formatCurrency,
    describeChange,
    formatTimeframeResponse,
    formatProfileResponse,
    formatTrendingExplanation,
    formatTrendingList,
    formatResponse,
    formatAnalysisResponse
};