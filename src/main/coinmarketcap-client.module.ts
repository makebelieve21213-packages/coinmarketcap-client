import { LoggerService } from "@makebelieve21213-packages/logger";
import { Module, Global, DynamicModule, Provider } from "@nestjs/common";
import CoinMarketCapService from "src/main/coinmarketcap-client.service";
import {
	CoinMarketCapModuleOptions,
	CoinMarketCapModuleAsyncOptions,
} from "src/types/module-options.interface";
import { COINMARKETCAP_CLIENT_OPTIONS } from "src/utils/injection-keys";

// Глобальный модуль для CoinMarketCap API клиента
@Global()
@Module({})
export default class CoinMarketCapModule {
	// Регистрация модуля с динамическими опциями через useFactory
	static forRootAsync<T extends unknown[]>(
		options: CoinMarketCapModuleAsyncOptions<T>
	): DynamicModule {
		const providers: Provider[] = [
			{
				provide: COINMARKETCAP_CLIENT_OPTIONS,
				useFactory: options.useFactory,
				inject: options.inject || [],
			},
			{
				provide: CoinMarketCapService,
				useFactory: (
					moduleOptions: CoinMarketCapModuleOptions,
					logger: LoggerService
				): CoinMarketCapService => {
					return new CoinMarketCapService(moduleOptions, logger);
				},
				inject: [COINMARKETCAP_CLIENT_OPTIONS, LoggerService],
			},
		];

		return {
			module: CoinMarketCapModule,
			imports: options.imports || [],
			providers,
			exports: [CoinMarketCapService],
		};
	}
}
