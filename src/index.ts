export { default as CoinMarketCapModule } from "src/main/coinmarketcap-client.module";
export { default as CoinMarketCapService } from "src/main/coinmarketcap-client.service";
export { default as CoinMarketCapError } from "src/errors/coinmarketcap-client.error";

export type {
	CoinMarketCapModuleOptions,
	CoinMarketCapModuleAsyncOptions,
} from "src/types/module-options.interface";
export type * from "src/types/api-types";
