import { HttpStatus } from "@nestjs/common";

import CoinMarketCapError from "../errors/coinmarketcap-client.error";

import type { LoggerService } from "@makebelieve21213-packages/logger";
import type { CoinMarketCapModuleOptions } from "src/types/module-options.interface";

// Абстрактный класс для работы с CoinMarketCap API
export default abstract class CoreService {
	protected readonly baseUrl: string;
	protected readonly timeout: number;
	protected readonly apiKey: string;

	constructor(
		protected readonly options: CoinMarketCapModuleOptions,
		protected readonly logger: LoggerService
	) {
		this.baseUrl = this.options.baseUrl || "https://pro-api.coinmarketcap.com/v1";
		this.timeout = this.options.timeout || 30000;
		this.apiKey = this.options.apiKey;
	}

	// Выполняет HTTP запрос к CoinMarketCap API с обработкой ошибок и таймаутом
	protected async makeRequest<T>(endpoint: string, params?: Record<string, unknown>): Promise<T> {
		const url = new URL(`${this.baseUrl}${endpoint}`);

		if (params) {
			Object.entries(params).forEach(([key, value]) => {
				if (value !== undefined && value !== null) {
					url.searchParams.append(key, String(value));
				}
			});
		}

		const controller = new AbortController();
		const timeoutId = setTimeout(() => controller.abort(), this.timeout);

		try {
			const response = await fetch(url.toString(), {
				method: "GET",
				headers: {
					"Content-Type": "application/json",
					"X-CMC_PRO_API_KEY": this.apiKey,
				},
				signal: controller.signal,
			});

			clearTimeout(timeoutId);

			const responseData = (await response.json()) as {
				data?: T;
				status?: { error_code?: number; error_message?: string };
			};

			// Проверяем статус ответа перед обработкой данных
			if (responseData.status?.error_code && responseData.status.error_code !== 0) {
				const errorMessage =
					responseData.status?.error_message || `CoinMarketCap API error: ${response.status}`;

				this.logger.error(`CoinMarketCap API error: ${errorMessage}`);
				throw new CoinMarketCapError(
					errorMessage,
					response.status >= HttpStatus.INTERNAL_SERVER_ERROR
						? HttpStatus.BAD_GATEWAY
						: HttpStatus.BAD_REQUEST,
					responseData.status.error_code
				);
			}

			if (!response.ok) {
				const errorMessage =
					responseData.status?.error_message || `CoinMarketCap API error: ${response.status}`;

				this.logger.error(`CoinMarketCap API HTTP error: ${errorMessage}`);
				throw new CoinMarketCapError(
					errorMessage,
					response.status >= HttpStatus.INTERNAL_SERVER_ERROR
						? HttpStatus.BAD_GATEWAY
						: HttpStatus.BAD_REQUEST
				);
			}

			if (!responseData.data) {
				this.logger.warn(
					`CoinMarketCap API response has no data field. Full response: ${JSON.stringify(responseData).substring(0, 500)}`
				);
				throw new CoinMarketCapError("CoinMarketCap API returned empty data", HttpStatus.BAD_GATEWAY);
			}

			return responseData.data;
		} catch (error: Error | unknown) {
			clearTimeout(timeoutId);

			if (error instanceof CoinMarketCapError) {
				throw error;
			}

			if (error instanceof Error && error.name === "AbortError") {
				throw new CoinMarketCapError("Request timeout", HttpStatus.REQUEST_TIMEOUT);
			}

			this.logger.error(
				`CoinMarketCap API request failed: ${error instanceof Error ? error.message : String(error)}`
			);

			throw new CoinMarketCapError(
				"Failed to fetch data from CoinMarketCap API",
				HttpStatus.BAD_GATEWAY
			);
		}
	}
}
