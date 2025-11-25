// Типы для CoinMarketCap API запросов и ответов

export interface CMCAssetRaw {
	id: number;
	name: string;
	symbol: string;
	slug: string;
	cmc_rank?: number;
	num_market_pairs?: number;
	circulating_supply?: number;
	total_supply?: number;
	max_supply?: number;
	infinite_supply?: boolean;
	last_updated?: string;
	date_added?: string;
	tags?: string[];
	platform?: {
		id?: number;
		name?: string;
		symbol?: string;
		slug?: string;
		token_address?: string;
	};
	quote?: {
		USD?: {
			price?: number;
			volume_24h?: number;
			volume_change_24h?: number;
			percent_change_1h?: number;
			percent_change_24h?: number;
			percent_change_7d?: number;
			percent_change_30d?: number;
			percent_change_60d?: number;
			percent_change_90d?: number;
			market_cap?: number;
			market_cap_dominance?: number;
			fully_diluted_market_cap?: number;
			tvl?: number;
			last_updated?: string;
		};
	};
}

export interface CMCAsset {
	id: number;
	name: string;
	symbol: string;
	slug: string;
	cmcRank?: number;
	numMarketPairs?: number;
	circulatingSupply?: number;
	totalSupply?: number;
	maxSupply?: number;
	infiniteSupply?: boolean;
	lastUpdated?: string;
	dateAdded?: string;
	tags?: string[];
	platform?: {
		id?: number;
		name?: string;
		symbol?: string;
		slug?: string;
		tokenAddress?: string;
	};
	quote?: {
		USD?: {
			price?: number;
			volume24h?: number;
			volumeChange24h?: number;
			percentChange1h?: number;
			percentChange24h?: number;
			percentChange7d?: number;
			percentChange30d?: number;
			percentChange60d?: number;
			percentChange90d?: number;
			marketCap?: number;
			marketCapDominance?: number;
			fullyDilutedMarketCap?: number;
			tvl?: number;
			lastUpdated?: string;
		};
	};
}

export interface CMCCoinInfo {
	id: number;
	name: string;
	symbol: string;
	category: string;
	slug: string;
	description?: string;
	website?: string[];
	explorers?: string[];
	technicalDoc?: string[];
	twitter?: string[];
	reddit?: string[];
	messageBoard?: string[];
	announcement?: string[];
	chat?: string[];
	sourceCode?: string[];
	logo?: string;
	subreddit?: string;
	tagNames?: string[];
	tagGroups?: string[];
	dateAdded?: string;
	twitterUsername?: string;
	isHidden?: number;
	dateLaunched?: string;
	contractAddress?: string[];
	selfReportedCirculatingSupply?: number;
	selfReportedTags?: string[];
	selfReportedMarketCap?: number;
	platform?: {
		id?: number;
		name?: string;
		symbol?: string;
		slug?: string;
		tokenAddress?: string;
	};
	urls?: {
		website?: string[];
		technicalDoc?: string[];
		twitter?: string[];
		reddit?: string[];
		messageBoard?: string[];
		announcement?: string[];
		chat?: string[];
		explorer?: string[];
		sourceCode?: string[];
	};
	logo2?: string;
	notice?: string;
	tags?: Array<{
		slug?: string;
		name?: string;
		category?: string;
	}>;
}

export interface CMCGlobalMetrics {
	data: {
		activeCryptocurrencies?: number;
		totalCryptocurrencies?: number;
		activeMarketPairs?: number;
		activeExchanges?: number;
		totalExchanges?: number;
		ethDominance?: number;
		btcDominance?: number;
		ethDominanceYesterday?: number;
		btcDominanceYesterday?: number;
		ethDominance24hPercentageChange?: number;
		btcDominance24hPercentageChange?: number;
		defiVolume24h?: number;
		defiVolume24hReported?: number;
		defiMarketCap?: number;
		defi24hPercentageChange?: number;
		stablecoinVolume24h?: number;
		stablecoinVolume24hReported?: number;
		stablecoinMarketCap?: number;
		stablecoin24hPercentageChange?: number;
		derivativesVolume24h?: number;
		derivativesVolume24hReported?: number;
		derivatives24hPercentageChange?: number;
		quote?: {
			USD?: {
				totalMarketCap?: number;
				totalVolume24h?: number;
				totalVolume24hReported?: number;
				altcoinVolume24h?: number;
				altcoinVolume24hReported?: number;
				altcoinMarketCap?: number;
				defiVolume24h?: number;
				defiVolume24hReported?: number;
				defi24hPercentageChange?: number;
				defiMarketCap?: number;
				stablecoinVolume24h?: number;
				stablecoinVolume24hReported?: number;
				stablecoinMarketCap?: number;
				derivativesVolume24h?: number;
				derivativesVolume24hReported?: number;
				totalMarketCapYesterday?: number;
				totalVolume24hYesterday?: number;
				totalMarketCapYesterDayPercentageChange?: number;
				totalVolume24hYesterDayPercentageChange?: number;
				lastUpdated?: string;
			};
		};
	};
}

export interface CMCDominance {
	data: {
		btcDominance?: number;
		ethDominance?: number;
		btcDominanceYesterday?: number;
		ethDominanceYesterday?: number;
		btcDominance24hPercentageChange?: number;
		ethDominance24hPercentageChange?: number;
		defiVolume24h?: number;
		defiVolume24hReported?: number;
		defiMarketCap?: number;
		defi24hPercentageChange?: number;
		stablecoinVolume24h?: number;
		stablecoinVolume24hReported?: number;
		stablecoinMarketCap?: number;
		stablecoin24hPercentageChange?: number;
		derivativesVolume24h?: number;
		derivativesVolume24hReported?: number;
		derivatives24hPercentageChange?: number;
		lastUpdated?: string;
	};
}
