import { HttpException, HttpStatus } from "@nestjs/common";
import CoinMarketCapError from "src/errors/coinmarketcap-client.error";

describe("CoinMarketCapError", () => {
	describe("constructor", () => {
		it("должен создать ошибку с сообщением", () => {
			const error = new CoinMarketCapError("Test error");

			expect(error).toBeInstanceOf(CoinMarketCapError);
			expect(error).toBeInstanceOf(Error);
			expect(error.message).toBe("Test error");
			expect(error.getStatus()).toBe(HttpStatus.BAD_REQUEST);
			expect(error.name).toBe("CoinMarketCapError");
		});

		it("должен создать ошибку с кастомным статусом", () => {
			const error = new CoinMarketCapError("Not found", HttpStatus.NOT_FOUND);

			expect(error.message).toBe("Not found");
			expect(error.getStatus()).toBe(HttpStatus.NOT_FOUND);
		});

		it("должен создать ошибку с errorCode", () => {
			const error = new CoinMarketCapError("API error", HttpStatus.BAD_REQUEST, 1001);

			expect(error.message).toBe("API error");
			expect(error.getStatus()).toBe(HttpStatus.BAD_REQUEST);
			expect(error.errorCode).toBe(1001);
		});

		it("должен создать ошибку с дефолтным статусом BAD_REQUEST", () => {
			const error = new CoinMarketCapError("Error message");

			expect(error.getStatus()).toBe(HttpStatus.BAD_REQUEST);
		});
	});

	describe("fromError", () => {
		it("должен вернуть тот же экземпляр если передан CoinMarketCapError", () => {
			const originalError = new CoinMarketCapError("Original error", HttpStatus.BAD_REQUEST, 1001);
			const result = CoinMarketCapError.fromError(originalError);

			expect(result).toBe(originalError);
			expect(result.message).toBe("Original error");
			expect(result.getStatus()).toBe(HttpStatus.BAD_REQUEST);
			expect(result.errorCode).toBe(1001);
		});

		it("должен преобразовать HttpException в CoinMarketCapError", () => {
			const httpException = new HttpException("HTTP error", HttpStatus.NOT_FOUND);
			const result = CoinMarketCapError.fromError(httpException);

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("HTTP error");
			expect(result.getStatus()).toBe(HttpStatus.NOT_FOUND);
		});

		it("должен использовать defaultMessage для HttpException без сообщения", () => {
			const httpException = new HttpException("", HttpStatus.NOT_FOUND);
			const result = CoinMarketCapError.fromError(httpException, "Default message");

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("Default message");
			expect(result.getStatus()).toBe(HttpStatus.NOT_FOUND);
		});

		it("должен использовать дефолтное сообщение для HttpException без сообщения и defaultMessage", () => {
			const httpException = new HttpException("", HttpStatus.NOT_FOUND);
			const result = CoinMarketCapError.fromError(httpException);

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("CoinMarketCap API error");
			expect(result.getStatus()).toBe(HttpStatus.NOT_FOUND);
		});

		it("должен преобразовать Error в CoinMarketCapError", () => {
			const error = new Error("Standard error");
			const result = CoinMarketCapError.fromError(error);

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("Standard error");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен использовать defaultMessage для Error без сообщения", () => {
			const error = new Error("");
			const result = CoinMarketCapError.fromError(error, "Default message");

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("Default message");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен использовать дефолтное сообщение для Error без сообщения и defaultMessage", () => {
			const error = new Error("");
			const result = CoinMarketCapError.fromError(error);

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("CoinMarketCap API error");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен преобразовать unknown (строка) в CoinMarketCapError", () => {
			const unknownError = "String error";
			const result = CoinMarketCapError.fromError(unknownError);

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("String error");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен преобразовать unknown (число) в CoinMarketCapError", () => {
			const unknownError = 123;
			const result = CoinMarketCapError.fromError(unknownError);

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("123");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен преобразовать unknown (null) в CoinMarketCapError", () => {
			const unknownError = null;
			const result = CoinMarketCapError.fromError(unknownError);

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("null");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен преобразовать unknown (undefined) в CoinMarketCapError", () => {
			const unknownError = undefined;
			const result = CoinMarketCapError.fromError(unknownError);

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("undefined");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен использовать defaultMessage для unknown", () => {
			const unknownError = null;
			const result = CoinMarketCapError.fromError(unknownError, "Custom default message");

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("Custom default message");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен использовать defaultMessage для unknown (строка) вместо String(error)", () => {
			const unknownError = "String error";
			const result = CoinMarketCapError.fromError(unknownError, "Custom default message");

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("Custom default message");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен использовать defaultMessage для unknown (число) вместо String(error)", () => {
			const unknownError = 123;
			const result = CoinMarketCapError.fromError(unknownError, "Custom default message");

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("Custom default message");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен использовать defaultMessage для unknown (объект) вместо String(error)", () => {
			const unknownError = { code: 500, message: "Server error" };
			const result = CoinMarketCapError.fromError(unknownError, "Custom default message");

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("Custom default message");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен использовать defaultMessage для unknown (undefined) вместо дефолтного сообщения", () => {
			const unknownError = undefined;
			const result = CoinMarketCapError.fromError(unknownError, "Custom default message");

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("Custom default message");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен преобразовать объект в CoinMarketCapError", () => {
			const unknownError = { code: 500, message: "Server error" };
			const result = CoinMarketCapError.fromError(unknownError);

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("[object Object]");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен обработать Error с пустым сообщением и использовать defaultMessage", () => {
			const error = new Error();
			const result = CoinMarketCapError.fromError(error, "Custom message");

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("Custom message");
		});

		it("должен использовать дефолтное сообщение когда String(error) возвращает пустую строку", () => {
			const emptyStringError = "";
			const result = CoinMarketCapError.fromError(emptyStringError);

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("CoinMarketCap API error");
			expect(result.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
		});

		it("должен сохранить errorCode при преобразовании", () => {
			const error = new Error("Test error");
			const result = CoinMarketCapError.fromError(error, undefined, 1001);

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("Test error");
			expect(result.errorCode).toBe(1001);
		});

		it("должен сохранить errorCode при преобразовании HttpException", () => {
			const httpException = new HttpException("HTTP error", HttpStatus.NOT_FOUND);
			const result = CoinMarketCapError.fromError(httpException, undefined, 2001);

			expect(result).toBeInstanceOf(CoinMarketCapError);
			expect(result.message).toBe("HTTP error");
			expect(result.getStatus()).toBe(HttpStatus.NOT_FOUND);
			expect(result.errorCode).toBe(2001);
		});
	});
});
