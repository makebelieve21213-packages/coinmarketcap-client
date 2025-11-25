import type { InjectionToken, ModuleMetadata, OptionalFactoryDependency } from "@nestjs/common";

// Опции конфигурации для CoinMarketCap Client модуля
export interface CoinMarketCapModuleOptions {
	// API ключ CoinMarketCap (обязательно)
	apiKey: string;
	// Базовый URL API (по умолчанию https://pro-api.coinmarketcap.com/v1)
	baseUrl?: string;
	// Таймаут запросов в миллисекундах (по умолчанию 30000)
	timeout?: number;
}

// Тип для функции фабрики с динамическими аргументами
type CoinMarketCapModuleOptionsFactory<T extends unknown[] = []> = (
	...args: T
) => Promise<CoinMarketCapModuleOptions> | CoinMarketCapModuleOptions;

// Асинхронные опции для динамической конфигурации модуля через useFactory
export interface CoinMarketCapModuleAsyncOptions<T extends unknown[] = []>
	extends Pick<ModuleMetadata, "imports"> {
	useFactory: CoinMarketCapModuleOptionsFactory<T>;
	inject?: (InjectionToken | OptionalFactoryDependency)[];
}
