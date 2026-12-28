# Changelog

## [1.1.3](https://github.com/simpel/bibi/compare/@bibi/analytics-v1.1.2...@bibi/analytics-v1.1.3) (2026-12-28)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/config bumped to 1.6.1
    * @bibi/logger bumped to 0.2.8

## [1.1.2](https://github.com/simpel/bibi/compare/@bibi/analytics-v1.1.1...@bibi/analytics-v1.1.2) (2026-12-27)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/config bumped to 1.6.0
    * @bibi/logger bumped to 0.2.7

## [1.1.1](https://github.com/simpel/bibi/compare/@bibi/analytics-v1.1.0...@bibi/analytics-v1.1.1) (2026-12-27)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/config bumped to 1.5.0
    * @bibi/logger bumped to 0.2.6

## [1.1.0](https://github.com/simpel/bibi/compare/@bibi/analytics-v1.0.1...@bibi/analytics-v1.1.0) (2026-12-19)


### Features

* Umami page views in the browser behind an opt-in cookie consent banner ([#553](https://github.com/simpel/bibi/issues/553)) ([37cb4c7](https://github.com/simpel/bibi/commit/37cb4c78b927708c1619728e5e8a539314dbdfac))

## [1.0.1](https://github.com/simpel/bibi/compare/@bibi/analytics-v1.0.0...@bibi/analytics-v1.0.1) (2026-12-14)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/config bumped to 1.4.0
    * @bibi/logger bumped to 0.2.5

## 1.0.0 (2026-12-14)


### Features

* an analytics package with a Umami adapter and UMAMI_ORIGIN and UMAMI_WEBSITE_ID in config ([b5dcd2a](https://github.com/simpel/bibi/commit/b5dcd2a8535bfc0376cd574d16ff864ddb80ab03))
* self-hosted Umami with server-side product events ([#540](https://github.com/simpel/bibi/issues/540)) ([fdf60c1](https://github.com/simpel/bibi/commit/fdf60c14ef5f785c769d8977b821c69fd076e5c6))


### Bug Fixes

* the Umami adapter sends a browser User-Agent, since Umami drops the docs' example as a bot, and logs when it does ([0b468e3](https://github.com/simpel/bibi/commit/0b468e37e338b4f1beb258a8295a77e33167bd6a))


### Reverts

* take the Umami analytics out of main until it has its own PR ([31db6c8](https://github.com/simpel/bibi/commit/31db6c83b0d528e95932b6cdcd404063986b4f0c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/config bumped to 1.3.0
    * @bibi/logger bumped to 0.2.4
