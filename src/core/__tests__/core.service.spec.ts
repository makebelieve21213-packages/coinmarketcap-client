import { LoggerService } from "@makebelieve21213-packages/logger";
import { HttpStatus } from "@nestjs/common";
import CoreService from "src/core/core.service";
import CoinMarketCapError from "src/errors/coinmarketcap-client.error";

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

// Создаем тестовый класс, наследующийся от CoreService
class TestCoreService extends CoreService {
	constructor(options: CoinMarketCapModuleOptions, logger: LoggerService) {
		super(options, logger);
	}
}

describe("CoreService", () => {
	let service: TestCoreService;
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

			service = new TestCoreService(defaultOptions, mockLogger);

			expect(service).toBeInstanceOf(CoreService);
		});

		it("должен создать экземпляр сервиса с кастомными опциями", () => {
			service = new TestCoreService(mockOptions, mockLogger);

			expect(service).toBeInstanceOf(CoreService);
		});
	});

	describe("makeRequest", () => {
		beforeEach(() => {
			service = new TestCoreService(mockOptions, mockLogger);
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

		it("должен выбросить CoinMarketCapError при error_code в ответе", async () => {
			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: jest.fn().mockResolvedValueOnce({
					status: { error_code: 1001, error_message: "API key invalid" },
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
					expect(error.errorCode).toBe(1001);
				}
			}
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
});
