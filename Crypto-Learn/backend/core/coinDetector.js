import { fetchSearchResults } from '../api/search.js';

const KNOWN_SYMBOLS = new Set([
    'btc','eth','bnb','usdt','usdc','ada','sol','xrp','doge','matic','dot','trx','ltc','link','uni','avax','shib','xmr','doge','leo','atom','mana','sand','enj','chz','aave','ftm','near','stx','theta','fil','eos','crv','zec','dash','ves','sui','bch','neo','kcs','zrx','hbar','chz','steth','okb','veth','axs','sand','1inch','glmr','gala','dydx','alg','ton','gmx','ftt','srm','ksm','lrc'
]);
const STOP_WORDS = new Set(["why","is","give","about","tell","me","please","how","dow","down","why","fee","feom","give","why","do","the","why","i","in","my","from","loss","losses","lost","feom","3","months","3m","3mo","month","months","history","why","price","coin"]);

function tokenizeQuery(value) {
    return Array.from(new Set((value.match(/[a-z0-9]+/g) || []).map(t => t.toLowerCase())));
}

function buildSearchPhrase(tokens) {
    const filtered = tokens.filter(token => !STOP_WORDS.has(token));
    return filtered.join(' ') || tokens.join(' ');
}

function levenshteinDistance(a, b) {
    const matrix = [];
    const aLen = a.length;
    const bLen = b.length;
    for (let i = 0; i <= aLen; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= bLen; j++) {
        matrix[0][j] = j;
    }
    for (let i = 1; i <= aLen; i++) {
        for (let j = 1; j <= bLen; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j - 1] + cost
            );
        }
    }
    return matrix[aLen][bLen];
}

function scoreMatch(coin, normalizedQuery, tokens, explicitSymbol) {
    if (!coin || !coin.name) return 0;
    const name = coin.name.toLowerCase();
    const symbol = (coin.symbol || '').toLowerCase();
    let score = 0;
    if (name === normalizedQuery) score += 200;
    if (symbol === normalizedQuery) score += 180;
    if (explicitSymbol && symbol === explicitSymbol) score += 160;
    if (tokens.includes(symbol)) score += 130;
    if (tokens.includes(name)) score += 120;
    if (name.includes(normalizedQuery) && normalizedQuery.length > 1) score += 100;
    if (symbol.includes(normalizedQuery) && normalizedQuery.length > 0) score += 90;
    const distance = levenshteinDistance(normalizedQuery, name);
    const maxLen = Math.max(normalizedQuery.length, name.length, 1);
    const similarity = Math.max(0, ((maxLen - distance) / maxLen) * 70);
    score += similarity;
    return score;
}

function findSymbolCandidate(tokens) {
    return tokens.find(token => KNOWN_SYMBOLS.has(token));
}

export async function searchCoin(query) {
    if (!query) return null;
    const normalized = query.toLowerCase().trim();
    const tokens = tokenizeQuery(normalized);
    const explicitSymbol = findSymbolCandidate(tokens);
    const searchPhrase = buildSearchPhrase(tokens) || normalized;
    let coins = await fetchSearchResults(searchPhrase);
    if (coins === null && explicitSymbol) {
        coins = await fetchSearchResults(explicitSymbol);
    }
    if (!Array.isArray(coins) || coins.length === 0) {
        return null;
    }
    let bestMatch = null;
    let highestScore = 0;
    for (const coin of coins) {
        const score = scoreMatch(coin, normalized, tokens, explicitSymbol);
        if (score > highestScore) {
            highestScore = score;
            bestMatch = coin;
        }
    }
    if (!bestMatch && explicitSymbol) {
        bestMatch = coins.find(item => (item.symbol || '').toLowerCase() === explicitSymbol);
    }
    return bestMatch || coins[0];
}
