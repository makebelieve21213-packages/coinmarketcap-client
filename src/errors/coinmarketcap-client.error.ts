import { HttpException, HttpStatus } from "@nestjs/common";

// Ошибка для работы с CoinMarketCap API
export default class CoinMarketCapError extends HttpException {
	constructor(
		readonly message: string,
		protected readonly statusCode: HttpStatus = HttpStatus.BAD_REQUEST,
		readonly errorCode?: number
	) {
		super(message, statusCode);
		this.name = "CoinMarketCapError";
	}

	// Преобразует ошибку из Error, HttpException или unknown в CoinMarketCapError
	static fromError(
		error: Error | HttpException | unknown,
		defaultMessage?: string,
		errorCode?: number
	): CoinMarketCapError {
		if (error instanceof CoinMarketCapError) {
			return error;
		}

		if (error instanceof HttpException) {
			return new CoinMarketCapError(
				error.message || defaultMessage || "CoinMarketCap API error",
				error.getStatus(),
				errorCode
			);
		}

		if (error instanceof Error) {
			return new CoinMarketCapError(
				error.message || defaultMessage || "CoinMarketCap API error",
				HttpStatus.BAD_GATEWAY,
				errorCode
			);
		}

		return new CoinMarketCapError(
			defaultMessage || String(error) || "CoinMarketCap API error",
			HttpStatus.BAD_GATEWAY,
			errorCode
		);
	}
}
