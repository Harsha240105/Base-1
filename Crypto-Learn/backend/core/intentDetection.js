const GREETING_WORDS = ['hi', 'hello', 'hey', 'greetings'];
const CRYPTO_CONTEXT_PATTERN = /\b(coin|crypto|cryptoasset|price|market|token|tokenomics|btc|eth|sol|xrp|trending|gainer|loser|why|how)\b/i;
const PROFILE_PATTERN = /\b(tell me about|what is|explain|about|history|who is|describe|introduct(?:ion)?|profile)\b/i;
const TRENDING_LIST_PATTERN = /\b(trending|hot coins|popular|top searches|buzz|hype|pumped)\b/i;
const WHY_TRENDING_PATTERN = /\bwhy\b.*\b(trending|pumping|hype|hot)\b|\bwhy trending\b|\bwhy is\b.*\btrending\b/i;
const LOSS_PATTERN = /\bwhy (?:is )?(?:it )?(?:down|losing|loss|gone down|dip|dipped|dump|dumps?)\b/i;
const PRICE_TREND_PATTERN = /\b(up|down|growing|diving|pumping|dumping|moving|surging|slumping)\b/i;
const CASUAL_REJECT = ['weather', 'president', 'recipe', 'movie', 'joke', 'who are you', 'who you', 'time', 'date'];

function detectTimeframe(value) {
    const normalized = value.toLowerCase();
    if (/(3 months|three months|past 90 days|last 90 days|90 days|90d|quarter|3mo)/i.test(normalized)) {
        return { days: 90, label: '90 days' };
    }
    if (/(30 days|30d|1 month|one month|month)/i.test(normalized)) {
        return { days: 30, label: '30 days' };
    }
    if (/(7d|7 days|week|weekly|last week)/i.test(normalized)) {
        return { days: 7, label: '7 days' };
    }
    if (/(24h|today|day|daily|last day)/i.test(normalized)) {
        return { days: 1, label: '24 hours' };
    }
    return null;
}

export function detectIntent(value) {
    const normalized = (value || '').toLowerCase().trim();
    const timeframe = detectTimeframe(value);
    const tokens = Array.from(new Set((normalized.match(/[a-z0-9]+/g) || [])));

    const isGreeting = GREETING_WORDS.some(word => normalized === word || normalized.startsWith(`${word} `));
    const isCryptoContext = CRYPTO_CONTEXT_PATTERN.test(normalized);
    const shouldRejectCasual = CASUAL_REJECT.some(word => normalized.includes(word)) && !isCryptoContext;
    const profileIntent = PROFILE_PATTERN.test(normalized);
    const trendingListIntent = TRENDING_LIST_PATTERN.test(normalized);
    const whyTrendingIntent = WHY_TRENDING_PATTERN.test(normalized);
    const isLossQuestion = LOSS_PATTERN.test(normalized);
    const priceMovementIntent = PRICE_TREND_PATTERN.test(normalized);
    const isWhyQuestion = /\bwhy\b|\breason\b|\bhappening\b/.test(normalized);

    return {
        normalized,
        tokens,
        isGreeting,
        shouldRejectCasual,
        isCryptoContext,
        timeframe,
        profileIntent,
        trendingListIntent,
        whyTrendingIntent,
        isLossQuestion,
        priceMovementIntent,
        isWhyQuestion
    };
}
