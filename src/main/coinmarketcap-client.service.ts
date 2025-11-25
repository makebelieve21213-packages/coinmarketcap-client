import { LoggerService } from "@makebelieve21213-packages/logger";
import { Injectable, Inject, HttpStatus } from "@nestjs/common";
import CoreService from "src/core/core.service";
import CoinMarketCapError from "src/errors/coinmarketcap-client.error";
import { COINMARKETCAP_CLIENT_OPTIONS } from "src/utils/injection-keys";
import transformRawAsset from "src/utils/transform-raw-asset";

import type {
	CMCAsset,
	CMCAssetRaw,
	CMCCoinInfo,
	CMCGlobalMetrics,
	CMCDominance,
} from "src/types/api-types";
import type { CoinMarketCapModuleOptions } from "src/types/module-options.interface";

// Сервис для работы с CoinMarketCap API
@Injectable()
export default class CoinMarketCapService extends CoreService {
	constructor(
		@Inject(COINMARKETCAP_CLIENT_OPTIONS)
		protected readonly options: CoinMarketCapModuleOptions,
		protected readonly logger: LoggerService
	) {
		super(options, logger);
		this.logger.setContext(CoinMarketCapService.name);
	}

	// Получает список топ криптовалютных активов с ограничением по количеству
	async getTopAssets(limit = 100): Promise<CMCAsset[]> {
		// Запрашиваем сырые данные от API (в snake_case)
		const rawResponse = await this.makeRequest<CMCAssetRaw[]>("/cryptocurrency/listings/latest", {
			start: 1,
			limit,
			convert: "USD",
		});
		if (!Array.isArray(rawResponse)) {
			this.logger.warn(
				`CoinMarketCap getTopAssets: Expected array, got ${typeof rawResponse}. Response: ${JSON.stringify(rawResponse).substring(0, 500)}`
			);
			return [];
		}

		// Преобразуем сырые данные в наш формат (camelCase)
		return rawResponse.map((raw) => transformRawAsset(raw));
	}

	// Получает детальную информацию о криптовалюте по её символу
	async getCoinInfo(symbol: string): Promise<CMCCoinInfo> {
		const response = await this.makeRequest<Record<string, CMCCoinInfo>>("/cryptocurrency/info", {
			symbol: symbol.toUpperCase(),
		});

		// В copilot проекте response уже является объектом с данными
		if (!response || typeof response !== "object") {
			throw new CoinMarketCapError(`Coin not found: ${symbol}`, HttpStatus.NOT_FOUND);
		}

		const coinData = Object.values(response);

		if (!coinData.length) {
			throw new CoinMarketCapError(`Coin not found: ${symbol}`, HttpStatus.NOT_FOUND);
		}

		return coinData[0];
	}

	// Получает глобальные метрики криптовалютного рынка включая общую капитализацию и доминацию
	getGlobalMetrics(): Promise<CMCGlobalMetrics> {
		return this.makeRequest<CMCGlobalMetrics>("/global-metrics/quotes/latest", {
			convert: "USD",
		});
	}

	// Получает данные о доминации BTC и ETH на рынке криптовалют
	getDominance(): Promise<CMCDominance> {
		// Получает данные о доминации BTC и ETH на рынке криптовалют
		return this.makeRequest<CMCDominance>("/global-metrics/quotes/latest", {
			convert: "USD",
		});
	}
}
