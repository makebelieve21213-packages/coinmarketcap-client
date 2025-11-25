import transformRawAsset from "src/utils/transform-raw-asset";

import type { CMCAssetRaw, CMCAsset } from "src/types/api-types";

describe("transformRawAsset", () => {
	it("должен преобразовать базовый актив", () => {
		const rawAsset: CMCAssetRaw = {
			id: 1,
			name: "Bitcoin",
			symbol: "BTC",
			slug: "bitcoin",
			cmc_rank: 1,
			num_market_pairs: 10000,
			circulating_supply: 19000000,
			total_supply: 21000000,
			max_supply: 21000000,
			infinite_supply: false,
			last_updated: "2024-01-01T00:00:00.000Z",
			date_added: "2013-04-28T00:00:00.000Z",
			tags: ["mineable", "pow"],
		};

		const result = transformRawAsset(rawAsset);

		expect(result).toEqual({
			id: 1,
			name: "Bitcoin",
			symbol: "BTC",
			slug: "bitcoin",
			cmcRank: 1,
			numMarketPairs: 10000,
			circulatingSupply: 19000000,
			totalSupply: 21000000,
			maxSupply: 21000000,
			infiniteSupply: false,
			lastUpdated: "2024-01-01T00:00:00.000Z",
			dateAdded: "2013-04-28T00:00:00.000Z",
			tags: ["mineable", "pow"],
			platform: undefined,
			quote: undefined,
		} as CMCAsset);
	});

	it("должен преобразовать актив с platform", () => {
		const rawAsset: CMCAssetRaw = {
			id: 1027,
			name: "Ethereum",
			symbol: "ETH",
			slug: "ethereum",
			platform: {
				id: 1027,
				name: "Ethereum",
				symbol: "ETH",
				slug: "ethereum",
				token_address: "0x123",
			},
		};

		const result = transformRawAsset(rawAsset);

		expect(result.platform).toEqual({
			id: 1027,
			name: "Ethereum",
			symbol: "ETH",
			slug: "ethereum",
			tokenAddress: "0x123",
		});
	});

	it("должен преобразовать актив с quote USD", () => {
		const rawAsset: CMCAssetRaw = {
			id: 1,
			name: "Bitcoin",
			symbol: "BTC",
			slug: "bitcoin",
			quote: {
				USD: {
					price: 50000,
					volume_24h: 1000000000,
					volume_change_24h: 5.5,
					percent_change_1h: 0.5,
					percent_change_24h: 2.5,
					percent_change_7d: 10.5,
					percent_change_30d: 20.5,
					percent_change_60d: 30.5,
					percent_change_90d: 40.5,
					market_cap: 1000000000000,
					market_cap_dominance: 50.5,
					fully_diluted_market_cap: 1050000000000,
					tvl: 10000000000,
					last_updated: "2024-01-01T00:00:00.000Z",
				},
			},
		};

		const result = transformRawAsset(rawAsset);

		expect(result.quote?.USD).toEqual({
			price: 50000,
			volume24h: 1000000000,
			volumeChange24h: 5.5,
			percentChange1h: 0.5,
			percentChange24h: 2.5,
			percentChange7d: 10.5,
			percentChange30d: 20.5,
			percentChange60d: 30.5,
			percentChange90d: 40.5,
			marketCap: 1000000000000,
			marketCapDominance: 50.5,
			fullyDilutedMarketCap: 1050000000000,
			tvl: 10000000000,
			lastUpdated: "2024-01-01T00:00:00.000Z",
		});
	});

	it("должен преобразовать актив с platform и quote", () => {
		const rawAsset: CMCAssetRaw = {
			id: 1027,
			name: "Ethereum",
			symbol: "ETH",
			slug: "ethereum",
			platform: {
				id: 1027,
				name: "Ethereum",
				symbol: "ETH",
				slug: "ethereum",
				token_address: "0x123",
			},
			quote: {
				USD: {
					price: 3000,
					volume_24h: 500000000,
					market_cap: 400000000000,
				},
			},
		};

		const result = transformRawAsset(rawAsset);

		expect(result.platform).toBeDefined();
		expect(result.platform?.tokenAddress).toBe("0x123");
		expect(result.quote).toBeDefined();
		expect(result.quote?.USD).toBeDefined();
		expect(result.quote?.USD?.price).toBe(3000);
	});

	it("должен обработать актив без platform", () => {
		const rawAsset: CMCAssetRaw = {
			id: 1,
			name: "Bitcoin",
			symbol: "BTC",
			slug: "bitcoin",
		};

		const result = transformRawAsset(rawAsset);

		expect(result.platform).toBeUndefined();
	});

	it("должен обработать актив без quote", () => {
		const rawAsset: CMCAssetRaw = {
			id: 1,
			name: "Bitcoin",
			symbol: "BTC",
			slug: "bitcoin",
		};

		const result = transformRawAsset(rawAsset);

		expect(result.quote).toBeUndefined();
	});

	it("должен обработать актив с quote без USD", () => {
		const rawAsset: CMCAssetRaw = {
			id: 1,
			name: "Bitcoin",
			symbol: "BTC",
			slug: "bitcoin",
			quote: {},
		};

		const result = transformRawAsset(rawAsset);

		expect(result.quote).toBeDefined();
		expect(result.quote?.USD).toBeUndefined();
	});
});
