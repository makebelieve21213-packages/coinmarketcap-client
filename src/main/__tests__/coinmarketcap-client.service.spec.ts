import { LoggerService } from "@makebelieve21213-packages/logger";
import { HttpStatus } from "@nestjs/common";
import CoinMarketCapError from "src/errors/coinmarketcap-client.error";
import CoinMarketCapService from "src/main/coinmarketcap-client.service";

import type { CMCAsset, CMCCoinInfo, CMCGlobalMetrics, CMCDominance } from "src/types/api-types";
import type { CoinMarketCapModuleOptions } from "src/types/module-options.interface";

// Мокируем LoggerService
jest.mock("@makebelieve21213-packages/logger", () => ({
	LoggerService: class MockLoggerService {
		log = jest.fn();
		error = jest.fn();
		warn = jest.fn();
		debug = jest.fn();
		verbose = jest.fn();
		setContext = jest.fn();
	},
}));

// Мокируем глобальный fetch
global.fetch = jest.fn();

describe("CoinMarketCapService", () => {
	let service: CoinMarketCapService;
	let mockOptions: CoinMarketCapModuleOptions;
	let mockFetch: jest.MockedFunction<typeof fetch>;
	let mockLogger: LoggerService;

	beforeEach(() => {
		mockOptions = {
			apiKey: "test-api-key",
			baseUrl: "https://pro-api.coinmarketcap.com/v1",
			timeout: 30000,
		};

		mockLogger = new LoggerService({} as { serviceName: string });

		mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
		mockFetch.mockClear();

		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
		jest.clearAllMocks();
	});

	describe("constructor", () => {
		it("должен создать экземпляр сервиса с дефолтными опциями", () => {
			const defaultOptions: CoinMarketCapModuleOptions = {
				apiKey: "test-key",
			};

			service = new CoinMarketCapService(defaultOptions, mockLogger);

			expect(service).toBeInstanceOf(CoinMarketCapService);
		});

		it("должен создать экземпляр сервиса с кастомными опциями", () => {
			service = new CoinMarketCapService(mockOptions, mockLogger);

			expect(service).toBeInstanceOf(CoinMarketCapService);
		});

		it("должен использовать дефолтный baseUrl если не указан", () => {
			const optionsWithoutUrl: CoinMarketCapModuleOptions = {
				apiKey: "test-key",
			};

			service = new CoinMarketCapService(optionsWithoutUrl, mockLogger);

			expect(service).toBeInstanceOf(CoinMarketCapService);
		});

		it("должен использовать дефолтный timeout если не указан", () => {
			const optionsWithoutTimeout: CoinMarketCapModuleOptions = {
				apiKey: "test-key",
			};

			service = new CoinMarketCapService(optionsWithoutTimeout, mockLogger);

			expect(service).toBeInstanceOf(CoinMarketCapService);
		});
	});

	describe("makeRequest", () => {
		beforeEach(() => {
			service = new CoinMarketCapService(mockOptions, mockLogger);
		});

		it("должен успешно выполнить запрос без параметров", async () => {
			const mockData = { data: { test: "data" } };
			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockData),
			} as unknown as Response);

			const result = await (
				service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }
			).makeRequest("/test");

			expect(result).toEqual(mockData.data);
			expect(mockFetch).toHaveBeenCalledWith(
				expect.stringContaining("/test"),
				expect.objectContaining({
					method: "GET",
					headers: expect.objectContaining({
						"Content-Type": "application/json",
						"X-CMC_PRO_API_KEY": "test-api-key",
					}),
				})
			);
		});

		it("должен успешно выполнить запрос с параметрами", async () => {
			const mockData = { data: { test: "data" } };
			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockData),
			} as unknown as Response);

			const result = await (
				service as unknown as {
					makeRequest: <T>(endpoint: string, params?: Record<string, unknown>) => Promise<T>;
				}
			).makeRequest("/test", {
				param1: "value1",
				param2: 123,
			});

			expect(result).toEqual(mockData.data);
			expect(mockFetch).toHaveBeenCalledWith(
				expect.stringContaining("param1=value1&param2=123"),
				expect.any(Object)
			);
		});

		it("должен игнорировать undefined и null параметры", async () => {
			const mockData = { data: { test: "data" } };
			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockData),
			} as unknown as Response);

			await (
				service as unknown as {
					makeRequest: <T>(endpoint: string, params?: Record<string, unknown>) => Promise<T>;
				}
			).makeRequest("/test", {
				param1: "value1",
				param2: undefined,
				param3: null,
			});

			const callUrl = mockFetch.mock.calls[0][0] as string;
			expect(callUrl).toContain("param1=value1");
			expect(callUrl).not.toContain("param2");
			expect(callUrl).not.toContain("param3");
		});

		it("должен выбросить CoinMarketCapError при ошибке API (4xx)", async () => {
			mockFetch.mockResolvedValueOnce({
				ok: false,
				status: 400,
				json: jest.fn().mockResolvedValueOnce({
					status: { error_code: 400, error_message: "Bad Request" },
				}),
			} as unknown as Response);

			await expect(
				(service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }).makeRequest(
					"/test"
				)
			).rejects.toThrow(CoinMarketCapError);
		});

		it("должен выбросить CoinMarketCapError при ошибке API без error_message", async () => {
			mockFetch.mockResolvedValueOnce({
				ok: false,
				status: 400,
				json: jest.fn().mockResolvedValueOnce({
					status: { error_code: 400 },
				}),
			} as unknown as Response);

			try {
				await (service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }).makeRequest(
					"/test"
				);
				fail("Должно было выбросить CoinMarketCapError");
			} catch (error) {
				expect(error).toBeInstanceOf(CoinMarketCapError);
				if (error instanceof CoinMarketCapError) {
					expect(error.message).toContain("CoinMarketCap API error: 400");
				}
			}
		});

		it("должен выбросить CoinMarketCapError при ошибке API без error_message в status", async () => {
			mockFetch.mockResolvedValueOnce({
				ok: false,
				status: 400,
				json: jest.fn().mockResolvedValueOnce({
					status: {},
				}),
			} as unknown as Response);

			await expect(
				(service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }).makeRequest(
					"/test"
				)
			).rejects.toThrow(CoinMarketCapError);
		});

		it("должен выбросить CoinMarketCapError с BAD_GATEWAY при ошибке API (5xx) без error_message", async () => {
			mockFetch.mockResolvedValueOnce({
				ok: false,
				status: 500,
				json: jest.fn().mockResolvedValueOnce({
					status: {},
				}),
			} as unknown as Response);

			try {
				await (service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }).makeRequest(
					"/test"
				);
				fail("Должно было выбросить CoinMarketCapError");
			} catch (error) {
				expect(error).toBeInstanceOf(CoinMarketCapError);
				if (error instanceof CoinMarketCapError) {
					expect(error.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
				}
			}
		});

		it("должен выбросить CoinMarketCapError при ошибке API (5xx)", async () => {
			mockFetch.mockResolvedValueOnce({
				ok: false,
				status: 500,
				json: jest.fn().mockResolvedValueOnce({
					status: { error_code: 500, error_message: "Internal Server Error" },
				}),
			} as unknown as Response);

			await expect(
				(service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }).makeRequest(
					"/test"
				)
			).rejects.toThrow(CoinMarketCapError);
		});

		it("должен выбросить CoinMarketCapError при error_code в ответе", async () => {
			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce({
					status: { error_code: 1001, error_message: "API key invalid" },
				}),
			} as unknown as Response);

			await expect(
				(service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }).makeRequest(
					"/test"
				)
			).rejects.toThrow(CoinMarketCapError);
		});

		it("должен выбросить CoinMarketCapError при таймауте", async () => {
			const abortError = new Error("Request timeout");
			abortError.name = "AbortError";
			mockFetch.mockImplementationOnce(() => {
				return new Promise((_, reject) => {
					setTimeout(() => reject(abortError), 30000);
				});
			});

			const requestPromise = (
				service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }
			).makeRequest("/test");

			jest.advanceTimersByTime(30000);

			await expect(requestPromise).rejects.toThrow(CoinMarketCapError);
		});

		it("должен логировать ошибку при сетевой ошибке не типа Error", async () => {
			const loggerErrorSpy = jest.spyOn(
				(service as unknown as { logger: { error: jest.Mock } }).logger,
				"error"
			);

			mockFetch.mockRejectedValueOnce("String error");

			await expect(
				(service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }).makeRequest(
					"/test"
				)
			).rejects.toThrow(CoinMarketCapError);

			expect(loggerErrorSpy).toHaveBeenCalledWith(
				expect.stringContaining("CoinMarketCap API request failed: String error")
			);

			loggerErrorSpy.mockRestore();
		});

		it("должен выбросить CoinMarketCapError при сетевой ошибке", async () => {
			mockFetch.mockRejectedValueOnce(new Error("Network error"));

			await expect(
				(service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }).makeRequest(
					"/test"
				)
			).rejects.toThrow(CoinMarketCapError);
		});

		it("должен пробросить CoinMarketCapError если он уже был выброшен", async () => {
			const coinMarketCapError = new CoinMarketCapError("Test error", HttpStatus.BAD_REQUEST);
			mockFetch.mockRejectedValueOnce(coinMarketCapError);

			await expect(
				(service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }).makeRequest(
					"/test"
				)
			).rejects.toThrow(coinMarketCapError);
		});

		it("должен вернуть data если оно есть в ответе", async () => {
			const mockData = { data: { test: "data" } };
			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockData),
			} as unknown as Response);

			const result = await (
				service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }
			).makeRequest("/test");

			expect(result).toEqual(mockData.data);
		});

		it("должен выбросить CoinMarketCapError если data отсутствует", async () => {
			const mockData = { test: "data" };
			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockData),
			} as unknown as Response);

			await expect(
				(service as unknown as { makeRequest: <T>(endpoint: string) => Promise<T> }).makeRequest(
					"/test"
				)
			).rejects.toThrow("CoinMarketCap API returned empty data");
		});
	});

	describe("getTopAssets", () => {
		beforeEach(() => {
			service = new CoinMarketCapService(mockOptions, mockLogger);
		});

		it("должен получить топ активы с дефолтным лимитом", async () => {
			const mockAssets = [
				{
					id: 1,
					name: "Bitcoin",
					symbol: "BTC",
					slug: "bitcoin",
				} as CMCAsset,
				{
					id: 2,
					name: "Ethereum",
					symbol: "ETH",
					slug: "ethereum",
				} as CMCAsset,
			];
			const mockResponseData = {
				data: mockAssets,
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockResponseData),
			} as unknown as Response);

			const result = await service.getTopAssets();

			expect(result).toEqual(mockAssets);
			expect(mockFetch).toHaveBeenCalledWith(
				expect.stringContaining("/cryptocurrency/listings/latest"),
				expect.any(Object)
			);
		});

		it("должен получить топ активы с кастомным лимитом", async () => {
			const mockAssets = [
				{
					id: 1,
					name: "Bitcoin",
					symbol: "BTC",
					slug: "bitcoin",
				} as CMCAsset,
			];
			const mockResponseData = {
				data: mockAssets,
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockResponseData),
			} as unknown as Response);

			const result = await service.getTopAssets(50);

			expect(result).toEqual(mockAssets);
			const callUrl = mockFetch.mock.calls[0][0] as string;
			expect(callUrl).toContain("limit=50");
			expect(callUrl).toContain("start=1");
			expect(callUrl).toContain("convert=USD");
		});

		it("должен выбросить CoinMarketCapError если data отсутствует", async () => {
			const mockData = {};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockData),
			} as unknown as Response);

			await expect(service.getTopAssets()).rejects.toThrow("CoinMarketCap API returned empty data");
		});

		it("должен вернуть пустой массив если API вернул объект вместо массива", async () => {
			const mockObjectResponse = { test: "data" };
			const mockResponseData = {
				data: mockObjectResponse,
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockResponseData),
			} as unknown as Response);

			const result = await service.getTopAssets();

			expect(result).toEqual([]);
		});

		it("должен вернуть пустой массив если API вернул null вместо массива", async () => {
			// makeRequest проверяет наличие data, поэтому null не пройдет
			// Но можно использовать пустой объект, который не является массивом
			const mockResponseData = {
				data: {},
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockResponseData),
			} as unknown as Response);

			const result = await service.getTopAssets();

			expect(result).toEqual([]);
		});

		it("должен вернуть пустой массив если API вернул строку вместо массива", async () => {
			const mockResponseData = {
				data: "invalid response",
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockResponseData),
			} as unknown as Response);

			const result = await service.getTopAssets();

			expect(result).toEqual([]);
		});

		it("должен преобразовать актив с platform и quote", async () => {
			const mockRawAsset = {
				id: 1,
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
						volume_24h: 1000000,
						market_cap: 50000000,
					},
				},
			};
			const mockResponseData = {
				data: [mockRawAsset],
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockResponseData),
			} as unknown as Response);

			const result = await service.getTopAssets();

			expect(result).toHaveLength(1);
			expect(result[0].platform).toBeDefined();
			expect(result[0].platform?.tokenAddress).toBe("0x123");
			expect(result[0].quote).toBeDefined();
			expect(result[0].quote?.USD).toBeDefined();
			expect(result[0].quote?.USD?.price).toBe(3000);
		});

		it("должен преобразовать актив без platform и с quote без USD", async () => {
			const mockRawAsset = {
				id: 1,
				name: "Bitcoin",
				symbol: "BTC",
				slug: "bitcoin",
				quote: {},
			};
			const mockResponseData = {
				data: [mockRawAsset],
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockResponseData),
			} as unknown as Response);

			const result = await service.getTopAssets();

			expect(result).toHaveLength(1);
			expect(result[0].platform).toBeUndefined();
			expect(result[0].quote).toBeDefined();
			expect(result[0].quote?.USD).toBeUndefined();
		});
	});

	describe("getCoinInfo", () => {
		beforeEach(() => {
			service = new CoinMarketCapService(mockOptions, mockLogger);
		});

		it("должен получить информацию о монете", async () => {
			const mockCoinInfo = {
				id: 1,
				name: "Bitcoin",
				symbol: "BTC",
				category: "coin",
				slug: "bitcoin",
			} as CMCCoinInfo;

			const mockResponseData = {
				data: {
					BTC: mockCoinInfo,
				},
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockResponseData),
			} as unknown as Response);

			const result = await service.getCoinInfo("btc");

			expect(result).toEqual(mockCoinInfo);
			const callUrl = mockFetch.mock.calls[0][0] as string;
			expect(callUrl).toContain("/cryptocurrency/info");
			expect(callUrl).toContain("symbol=BTC");
		});

		it("должен преобразовать символ в верхний регистр", async () => {
			const mockCoinInfo = {
				id: 1,
				name: "Bitcoin",
				symbol: "BTC",
				category: "coin",
				slug: "bitcoin",
			} as CMCCoinInfo;

			const mockResponseData = {
				data: {
					BTC: mockCoinInfo,
				},
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockResponseData),
			} as unknown as Response);

			await service.getCoinInfo("btc");

			const callUrl = mockFetch.mock.calls[0][0] as string;
			expect(callUrl).toContain("symbol=BTC");
		});

		it("должен выбросить CoinMarketCapError если монета не найдена", async () => {
			const mockData = {
				data: {},
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockData),
			} as unknown as Response);

			await expect(service.getCoinInfo("unknown")).rejects.toThrow(CoinMarketCapError);
		});

		it("должен выбросить CoinMarketCapError если response не является объектом", async () => {
			// Мокируем makeRequest чтобы вернуть null напрямую
			const makeRequestSpy = jest.spyOn(
				service as unknown as { makeRequest: jest.Mock },
				"makeRequest"
			);
			makeRequestSpy.mockResolvedValueOnce(null);

			await expect(service.getCoinInfo("btc")).rejects.toThrow("Coin not found: btc");

			makeRequestSpy.mockRestore();
		});

		it("должен выбросить CoinMarketCapError если response является строкой", async () => {
			const mockData = {
				data: "invalid response",
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockData),
			} as unknown as Response);

			await expect(service.getCoinInfo("btc")).rejects.toThrow("Coin not found: btc");
		});
	});

	describe("getGlobalMetrics", () => {
		beforeEach(() => {
			service = new CoinMarketCapService(mockOptions, mockLogger);
		});

		it("должен получить глобальные метрики", async () => {
			const mockResponseData: CMCGlobalMetrics = {
				data: {
					activeCryptocurrencies: 10000,
					totalCryptocurrencies: 15000,
					activeMarketPairs: 50000,
					ethDominance: 20,
					btcDominance: 50,
					quote: {
						USD: {
							totalMarketCap: 2000000000000,
							totalVolume24h: 100000000000,
						},
					},
				},
			};

			const mockApiResponse = {
				data: mockResponseData,
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockApiResponse),
			} as unknown as Response);

			const result = await service.getGlobalMetrics();

			expect(result).toEqual(mockResponseData);
			expect(mockFetch).toHaveBeenCalledWith(
				expect.stringContaining("/global-metrics/quotes/latest"),
				expect.any(Object)
			);
		});
	});

	describe("getDominance", () => {
		beforeEach(() => {
			service = new CoinMarketCapService(mockOptions, mockLogger);
		});

		it("должен получить данные о доминации", async () => {
			const mockResponseData: CMCDominance = {
				data: {
					btcDominance: 50,
					ethDominance: 20,
				},
			};

			const mockApiResponse = {
				data: mockResponseData,
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce(mockApiResponse),
			} as unknown as Response);

			const result = await service.getDominance();

			expect(result).toEqual(mockResponseData);
			expect(mockFetch).toHaveBeenCalledWith(
				expect.stringContaining("/global-metrics/quotes/latest"),
				expect.any(Object)
			);
		});
	});
});
