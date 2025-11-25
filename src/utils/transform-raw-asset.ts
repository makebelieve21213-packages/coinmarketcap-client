import type { CMCAsset, CMCAssetRaw } from "src/types/api-types";

// Преобразует сырые данные от API (snake_case) в наш формат (camelCase)
export default function transformRawAsset(raw: CMCAssetRaw): CMCAsset {
	return {
		id: raw.id,
		name: raw.name,
		symbol: raw.symbol,
		slug: raw.slug,
		cmcRank: raw.cmc_rank,
		numMarketPairs: raw.num_market_pairs,
		circulatingSupply: raw.circulating_supply,
		totalSupply: raw.total_supply,
		maxSupply: raw.max_supply,
		infiniteSupply: raw.infinite_supply,
		lastUpdated: raw.last_updated,
		dateAdded: raw.date_added,
		tags: raw.tags,
		platform: raw.platform
			? {
					id: raw.platform.id,
					name: raw.platform.name,
					symbol: raw.platform.symbol,
					slug: raw.platform.slug,
					tokenAddress: raw.platform.token_address,
				}
			: undefined,
		quote: raw.quote
			? {
					USD: raw.quote.USD
						? {
								price: raw.quote.USD.price,
								volume24h: raw.quote.USD.volume_24h,
								volumeChange24h: raw.quote.USD.volume_change_24h,
								percentChange1h: raw.quote.USD.percent_change_1h,
								percentChange24h: raw.quote.USD.percent_change_24h,
								percentChange7d: raw.quote.USD.percent_change_7d,
								percentChange30d: raw.quote.USD.percent_change_30d,
								percentChange60d: raw.quote.USD.percent_change_60d,
								percentChange90d: raw.quote.USD.percent_change_90d,
								marketCap: raw.quote.USD.market_cap,
								marketCapDominance: raw.quote.USD.market_cap_dominance,
								fullyDilutedMarketCap: raw.quote.USD.fully_diluted_market_cap,
								tvl: raw.quote.USD.tvl,
								lastUpdated: raw.quote.USD.last_updated,
							}
						: undefined,
				}
			: undefined,
	};
}
