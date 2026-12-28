# Changelog

## [3.0.4](https://github.com/simpel/bibi/compare/@bibi/worker-v3.0.3...@bibi/worker-v3.0.4) (2026-12-28)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.6.3
    * @bibi/config bumped to 1.6.1
    * @bibi/core bumped to 8.1.2
    * @bibi/db bumped to 6.1.2
    * @bibi/logger bumped to 0.2.8
    * @bibi/mail bumped to 2.0.3

## [3.0.3](https://github.com/simpel/bibi/compare/@bibi/worker-v3.0.2...@bibi/worker-v3.0.3) (2026-12-27)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.6.2
    * @bibi/config bumped to 1.6.0
    * @bibi/core bumped to 8.1.1
    * @bibi/db bumped to 6.1.1
    * @bibi/logger bumped to 0.2.7
    * @bibi/mail bumped to 2.0.2

## [3.0.2](https://github.com/simpel/bibi/compare/@bibi/worker-v3.0.1...@bibi/worker-v3.0.2) (2026-12-27)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.6.1
    * @bibi/config bumped to 1.5.0
    * @bibi/core bumped to 8.1.0
    * @bibi/db bumped to 6.1.0
    * @bibi/logger bumped to 0.2.6
    * @bibi/mail bumped to 2.0.1

## [3.0.1](https://github.com/simpel/bibi/compare/@bibi/worker-v3.0.0...@bibi/worker-v3.0.1) (2026-12-27)


### Bug Fixes

* worker loads again in production; backup image 952 MB → 308 MB ([#563](https://github.com/simpel/bibi/issues/563)) ([4ad08d0](https://github.com/simpel/bibi/commit/4ad08d05e43243ee7e26058ecea23ce5e2b08f84))

## [3.0.0](https://github.com/simpel/bibi/compare/@bibi/worker-v2.2.9...@bibi/worker-v3.0.0) (2026-12-20)


### ⚠ BREAKING CHANGES

* InboundChannel no longer has WEB_FORM or SMS, and ReservationState no longer has PENDING_PAYMENT (GraphQL, REST, MCP enums).

### Features

* architecture docs, run-sheet export, ledger-only money, shared approval tokens ([#552](https://github.com/simpel/bibi/issues/552)) ([e137747](https://github.com/simpel/bibi/commit/e137747349d3f8ea0c8370ccaaab90dd5592b2a2))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.6.0
    * @bibi/core bumped to 8.0.0
    * @bibi/db bumped to 6.0.0
    * @bibi/mail bumped to 2.0.0

## [2.2.9](https://github.com/simpel/bibi/compare/@bibi/worker-v2.2.8...@bibi/worker-v2.2.9) (2026-12-19)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.5.2
    * @bibi/core bumped to 7.3.2
    * @bibi/mail bumped to 1.2.9

## [2.2.8](https://github.com/simpel/bibi/compare/@bibi/worker-v2.2.7...@bibi/worker-v2.2.8) (2026-12-14)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.5.1
    * @bibi/config bumped to 1.4.0
    * @bibi/core bumped to 7.3.1
    * @bibi/db bumped to 5.1.2
    * @bibi/logger bumped to 0.2.5
    * @bibi/mail bumped to 1.2.8

## [2.2.7](https://github.com/simpel/bibi/compare/@bibi/worker-v2.2.6...@bibi/worker-v2.2.7) (2026-12-14)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.5.0
    * @bibi/config bumped to 1.3.0
    * @bibi/core bumped to 7.3.0
    * @bibi/db bumped to 5.1.1
    * @bibi/logger bumped to 0.2.4
    * @bibi/mail bumped to 1.2.7

## [2.2.6](https://github.com/simpel/bibi/compare/@bibi/worker-v2.2.5...@bibi/worker-v2.2.6) (2026-12-14)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.4.2
    * @bibi/mail bumped to 1.2.6

## [2.2.5](https://github.com/simpel/bibi/compare/@bibi/worker-v2.2.4...@bibi/worker-v2.2.5) (2026-12-14)


### Bug Fixes

* worker declares nodemailer and next-intl so its image can load them ([71a0380](https://github.com/simpel/bibi/commit/71a0380ca071d3ec9bd52da68382442d77262018))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.4.1
    * @bibi/core bumped to 7.2.2
    * @bibi/mail bumped to 1.2.5

## [2.2.4](https://github.com/simpel/bibi/compare/@bibi/worker-v2.2.3...@bibi/worker-v2.2.4) (2026-11-30)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.4.0
    * @bibi/core bumped to 7.2.1
    * @bibi/mail bumped to 1.2.4

## [2.2.3](https://github.com/simpel/bibi/compare/@bibi/worker-v2.2.2...@bibi/worker-v2.2.3) (2026-11-29)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.3.0
    * @bibi/config bumped to 1.2.0
    * @bibi/core bumped to 7.2.0
    * @bibi/db bumped to 5.1.0
    * @bibi/logger bumped to 0.2.3
    * @bibi/mail bumped to 1.2.3

## [2.2.2](https://github.com/simpel/bibi/compare/@bibi/worker-v2.2.1...@bibi/worker-v2.2.2) (2026-11-29)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.2.2
    * @bibi/core bumped to 7.1.0
    * @bibi/mail bumped to 1.2.2

## [2.2.1](https://github.com/simpel/bibi/compare/@bibi/worker-v2.2.0...@bibi/worker-v2.2.1) (2026-11-29)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.2.1
    * @bibi/config bumped to 1.1.2
    * @bibi/core bumped to 7.0.1
    * @bibi/db bumped to 5.0.1
    * @bibi/logger bumped to 0.2.2
    * @bibi/mail bumped to 1.2.1

## [2.2.0](https://github.com/simpel/bibi/compare/@bibi/worker-v2.1.0...@bibi/worker-v2.2.0) (2026-11-28)


### Features

* customers accept, ask for changes or decline a quote by link, and the brand moves to the organization ([85f5007](https://github.com/simpel/bibi/commit/85f50072f75cf1e7ddd7a9b4bc3df083a69d60ff))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.2.0
    * @bibi/config bumped to 1.1.1
    * @bibi/core bumped to 7.0.0
    * @bibi/db bumped to 5.0.0
    * @bibi/logger bumped to 0.2.1
    * @bibi/mail bumped to 1.2.0

## [2.1.0](https://github.com/simpel/bibi/compare/@bibi/worker-v2.0.0...@bibi/worker-v2.1.0) (2026-11-27)


### Features

* archived records are restored, deleted for good and purged after a retention period ([e8fa178](https://github.com/simpel/bibi/commit/e8fa178ee30efb0ee1f235a070b8c0e7fcb30a26))
* board cues, hours check, help hints and follow controls ([dec5f73](https://github.com/simpel/bibi/commit/dec5f733332cdff5918d02193312a3dd20440065))
* restaurants take table reservations from staff, the assistant and guests, and the start page tells that story ([4314d17](https://github.com/simpel/bibi/commit/4314d175751b1fd30d2492ca73c609aaeeda9a84))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.1.0
    * @bibi/config bumped to 1.1.0
    * @bibi/core bumped to 6.0.0
    * @bibi/db bumped to 4.0.0
    * @bibi/logger bumped to 0.2.0
    * @bibi/mail bumped to 1.1.0

## [2.0.0](https://github.com/simpel/bibi/compare/@bibi/worker-v1.0.1...@bibi/worker-v2.0.0) (2026-11-15)


### ⚠ BREAKING CHANGES

* environments with Stripe or Fortnox credentials must set their hosts (values in .exampleenv); Swish needs SWISH_API_BASE_URL.

### Features

* the worker provisions the assistant's OAuth client on start ([02b63fc](https://github.com/simpel/bibi/commit/02b63fc1c528c569dcd2fd2331ecff5d7ef402dd))


### Code Refactoring

* provider hosts come only from env ([04217ec](https://github.com/simpel/bibi/commit/04217ec38875dfe08b1db28ff0bb54c5409d0a3b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/auth bumped to 1.0.0
    * @bibi/config bumped to 1.0.0
    * @bibi/core bumped to 5.0.0
    * @bibi/db bumped to 3.1.0
    * @bibi/logger bumped to 0.1.4

## [1.0.1](https://github.com/simpel/bibi/compare/@bibi/worker-v1.0.0...@bibi/worker-v1.0.1) (2026-11-12)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/core bumped to 4.0.0
    * @bibi/db bumped to 3.0.0

## [1.0.0](https://github.com/simpel/bibi/compare/@bibi/worker-v0.2.5...@bibi/worker-v1.0.0) (2026-11-12)


### ⚠ BREAKING CHANGES

* accountingExport.* and paying a quote (quoteId) are removed from REST, GraphQL and MCP, and money operations need a connected accounting system.

### Features

* Bibi numbers nothing, deposits mirror payments booked in the ledger, and unanswered credits are retried ([318826f](https://github.com/simpel/bibi/commit/318826f2be3d48afa8bb54ef8ee587a2e11b0755))
* money needs a connected Fortnox or Visma; quote payments, Stripe Invoicing and the SIE export go ([6c6586e](https://github.com/simpel/bibi/commit/6c6586e127b2be5bb8324985961098a1a46a56bf))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/core bumped to 3.0.0
    * @bibi/db bumped to 2.1.0

## [0.2.5](https://github.com/simpel/bibi/compare/@bibi/worker-v0.2.4...@bibi/worker-v0.2.5) (2026-11-11)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/config bumped to 0.4.0
    * @bibi/core bumped to 2.0.0
    * @bibi/db bumped to 2.0.0
    * @bibi/logger bumped to 0.1.3

## [0.2.4](https://github.com/simpel/bibi/compare/@bibi/worker-v0.2.3...@bibi/worker-v0.2.4) (2026-11-09)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/core bumped to 1.3.0

## [0.2.3](https://github.com/simpel/bibi/compare/@bibi/worker-v0.2.2...@bibi/worker-v0.2.3) (2026-11-07)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/core bumped to 1.2.0
    * @bibi/db bumped to 1.1.0

## [0.2.2](https://github.com/simpel/bibi/compare/@bibi/worker-v0.2.1...@bibi/worker-v0.2.2) (2026-11-06)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/core bumped to 1.1.0

## [0.2.1](https://github.com/simpel/bibi/compare/@bibi/worker-v0.2.0...@bibi/worker-v0.2.1) (2026-11-06)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/config bumped to 0.3.0
    * @bibi/core bumped to 1.0.1
    * @bibi/db bumped to 1.0.1
    * @bibi/logger bumped to 0.1.2

## [0.2.0](https://github.com/simpel/bibi/compare/@bibi/worker-v0.1.0...@bibi/worker-v0.2.0) (2026-11-05)


### Features

* choose the time zone when creating an organization ([5a99c2d](https://github.com/simpel/bibi/commit/5a99c2d5aece8ac7c23a41d10b3f76fc2121e696)), closes [#427](https://github.com/simpel/bibi/issues/427)
* Connect an organization to Fortnox ([476dc85](https://github.com/simpel/bibi/commit/476dc85226f59bae46c953784b6b902354350735))
* Contact required, booking notes and package guest ranges ([b7eec2f](https://github.com/simpel/bibi/commit/b7eec2f27e2ad4094a7ce101e70d0b8a9bcd4bda))
* Invoices raised in the venue's Fortnox, with payments pushed back over Fortnox's stream ([90f831a](https://github.com/simpel/bibi/commit/90f831ad10dfd4156225f3687058ba8cf3105ec5))
* time zone on organization and venue with one resolver ([#424](https://github.com/simpel/bibi/issues/424)) ([ab03dea](https://github.com/simpel/bibi/commit/ab03deaab95bcc975ac9ce166b9114d5cccd1069))
* time zone on organization and venue with one resolver ([#475](https://github.com/simpel/bibi/issues/475)) ([ab03dea](https://github.com/simpel/bibi/commit/ab03deaab95bcc975ac9ce166b9114d5cccd1069)), closes [#424](https://github.com/simpel/bibi/issues/424)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @bibi/config bumped to 0.2.0
    * @bibi/core bumped to 1.0.0
    * @bibi/db bumped to 1.0.0
    * @bibi/logger bumped to 0.1.1

## Changelog

Generated by release-please from Conventional Commits (ADR 0060). Do not edit by hand.
