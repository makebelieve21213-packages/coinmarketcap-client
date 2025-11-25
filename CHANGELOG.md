# Changelog

Все значимые изменения в этом проекте будут документироваться в этом файле.

Формат основан на [Keep a Changelog](https://keepachangelog.com/ru/1.0.0/),
и этот проект придерживается [Semantic Versioning](https://semver.org/lang/ru/).

## [1.0.0] - 2025-11-25

### Добавлено
- Базовая функциональность CoinMarketCap API клиента для NestJS
- NestJS модуль `CoinMarketCapModule` с поддержкой `forRootAsync`
- Сервис `CoinMarketCapService` для работы с CoinMarketCap API
- Поддержка всех основных методов CoinMarketCap API:
  - `getCryptocurrencyListings()` - получение списка криптовалют с фильтрацией и сортировкой
  - `getCryptocurrencyInfo()` - получение метаданных о криптовалютах
  - `getCryptocurrencyQuotes()` - получение актуальных котировок криптовалют
  - `getCryptocurrencyMap()` - получение карты криптовалют
  - `getGlobalMetrics()` - получение глобальных метрик рынка
  - `getExchangeInfo()` - получение информации о биржах
  - `getExchangeQuotes()` - получение котировок бирж
- Автоматическая трансформация данных из snake_case в camelCase
- Поддержка API ключа для Basic и HODL API (обязательно)
- Конфигурируемые таймауты и базовый URL
- Полная типизация TypeScript с экспортируемыми типами
- 100% покрытие тестами
- Обработка ошибок с детальным логированием
- Интеграция с `@makebelieve21213-packages/logger`

### Документация
- Подробный README с примерами использования
- llms.txt для контекста ИИ агентов
- Инструкции по развертыванию в Docker
- Руководство по внесению вклада (CONTRIBUTING.md)
