import { LoggerService } from "@makebelieve21213-packages/logger";
import { Module } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import CoinMarketCapModule from "src/main/coinmarketcap-client.module";
import CoinMarketCapService from "src/main/coinmarketcap-client.service";
import { COINMARKETCAP_CLIENT_OPTIONS } from "src/utils/injection-keys";

import type {
	CoinMarketCapModuleOptions,
	CoinMarketCapModuleAsyncOptions,
} from "src/types/module-options.interface";

// Мокируем LoggerService
const mockLoggerService = {
	log: jest.fn(),
	error: jest.fn(),
	warn: jest.fn(),
	debug: jest.fn(),
	verbose: jest.fn(),
	setContext: jest.fn(),
};

jest.mock("@makebelieve21213-packages/logger", () => ({
	LoggerService: jest.fn().mockImplementation(() => mockLoggerService),
}));

// Тестовый модуль для предоставления LoggerService
@Module({
	providers: [
		{
			provide: LoggerService,
			useValue: mockLoggerService,
		},
	],
	exports: [LoggerService],
})
class TestLoggerModule {}

describe("CoinMarketCapModule", () => {
	describe("forRootAsync", () => {
		it("должен создать модуль с синхронной фабрикой", async () => {
			const options: CoinMarketCapModuleOptions = {
				apiKey: "test-api-key",
				baseUrl: "https://pro-api.coinmarketcap.com/v1",
				timeout: 30000,
			};

			const module = await Test.createTestingModule({
				imports: [
					TestLoggerModule,
					CoinMarketCapModule.forRootAsync({
						imports: [TestLoggerModule],
						useFactory: () => options,
					}),
				],
			}).compile();

			const service = module.get<CoinMarketCapService>(CoinMarketCapService);
			const optionsToken = module.get<CoinMarketCapModuleOptions>(COINMARKETCAP_CLIENT_OPTIONS);

			expect(service).toBeInstanceOf(CoinMarketCapService);
			expect(optionsToken).toEqual(options);
		});

		it("должен создать модуль с асинхронной фабрикой", async () => {
			const options: CoinMarketCapModuleOptions = {
				apiKey: "test-api-key",
			};

			const module = await Test.createTestingModule({
				imports: [
					TestLoggerModule,
					CoinMarketCapModule.forRootAsync({
						imports: [TestLoggerModule],
						useFactory: async () => {
							await new Promise((resolve) => setTimeout(resolve, 10));
							return options;
						},
					}),
				],
			}).compile();

			const service = module.get<CoinMarketCapService>(CoinMarketCapService);

			expect(service).toBeInstanceOf(CoinMarketCapService);
		});

		it("должен создать модуль с inject зависимостями", async () => {
			const options: CoinMarketCapModuleOptions = {
				apiKey: "test-api-key",
			};

			// Создаем отдельный модуль с провайдером для тестирования inject
			@Module({
				providers: [
					{
						provide: "TEST_CONFIG_TOKEN",
						useValue: options,
					},
				],
				exports: ["TEST_CONFIG_TOKEN"],
			})
			class TestConfigModule {}

			const module = await Test.createTestingModule({
				imports: [
					TestLoggerModule,
					TestConfigModule,
					CoinMarketCapModule.forRootAsync({
						imports: [TestLoggerModule, TestConfigModule],
						useFactory: (injectedOptions: CoinMarketCapModuleOptions) => injectedOptions,
						inject: ["TEST_CONFIG_TOKEN"],
					}),
				],
			}).compile();

			const service = module.get<CoinMarketCapService>(CoinMarketCapService);

			expect(service).toBeInstanceOf(CoinMarketCapService);
		});

		it("должен создать модуль с imports", async () => {
			const options: CoinMarketCapModuleOptions = {
				apiKey: "test-api-key",
			};

			const TestModule = class TestModule {};

			const module = await Test.createTestingModule({
				imports: [
					TestLoggerModule,
					CoinMarketCapModule.forRootAsync({
						imports: [TestLoggerModule, TestModule],
						useFactory: () => options,
					}),
				],
			}).compile();

			const service = module.get<CoinMarketCapService>(CoinMarketCapService);

			expect(service).toBeInstanceOf(CoinMarketCapService);
		});

		it("должен экспортировать CoinMarketCapService", async () => {
			const options: CoinMarketCapModuleOptions = {
				apiKey: "test-api-key",
			};

			const module = await Test.createTestingModule({
				imports: [
					TestLoggerModule,
					CoinMarketCapModule.forRootAsync({
						imports: [TestLoggerModule],
						useFactory: () => options,
					}),
				],
			}).compile();

			const service = module.get<CoinMarketCapService>(CoinMarketCapService);

			expect(service).toBeDefined();
		});

		it("должен создать модуль без inject если не указан", async () => {
			const options: CoinMarketCapModuleOptions = {
				apiKey: "test-api-key",
			};

			const module = await Test.createTestingModule({
				imports: [
					TestLoggerModule,
					CoinMarketCapModule.forRootAsync({
						imports: [TestLoggerModule],
						useFactory: () => options,
					}),
				],
			}).compile();

			const service = module.get<CoinMarketCapService>(CoinMarketCapService);

			expect(service).toBeInstanceOf(CoinMarketCapService);
		});

		it("должен создать модуль без imports если не указан", () => {
			const options: CoinMarketCapModuleOptions = {
				apiKey: "test-api-key",
			};

			// Вызываем forRootAsync без указания imports в опциях (undefined)
			const dynamicModule = CoinMarketCapModule.forRootAsync({
				useFactory: () => options,
				// imports не указан, поэтому должен использоваться пустой массив (строка 38: options.imports || [])
			} as CoinMarketCapModuleAsyncOptions);

			// Проверяем, что imports установлен в пустой массив (строка 38)
			expect(dynamicModule.imports).toEqual([]);
			expect(dynamicModule.module).toBe(CoinMarketCapModule);
			expect(dynamicModule.providers).toBeDefined();
			expect(dynamicModule.exports).toEqual([CoinMarketCapService]);
		});
	});
});
