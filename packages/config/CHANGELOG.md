# Changelog

## [1.6.1](https://github.com/simpel/bibi/compare/@bibi/config-v1.6.0...@bibi/config-v1.6.1) (2026-12-28)


### Bug Fixes

* send replies to sign-in, invitation and billing mails to SUPPORT_EMAIL ([97ff796](https://github.com/simpel/bibi/commit/97ff79642f258b731c1dde03c068ddf13be64b81))

## [1.6.0](https://github.com/simpel/bibi/compare/@bibi/config-v1.5.0...@bibi/config-v1.6.0) (2026-12-27)


### Features

* one address, www.heybibi.se; drop app host redirects ([#571](https://github.com/simpel/bibi/issues/571)) ([13da455](https://github.com/simpel/bibi/commit/13da45515e695b04cca01805e8eba314913768e7))

## [1.5.0](https://github.com/simpel/bibi/compare/@bibi/config-v1.4.0...@bibi/config-v1.5.0) (2026-12-27)


### Features

* AI calls go directly to OpenAI instead of the Vercel AI Gateway ([#567](https://github.com/simpel/bibi/issues/567)) ([f8007cb](https://github.com/simpel/bibi/commit/f8007cb03f2d4d622b274f8460949473725988b2))

## [1.4.0](https://github.com/simpel/bibi/compare/@bibi/config-v1.3.0...@bibi/config-v1.4.0) (2026-12-14)


### Features

* serve the app on heybibi.se and redirect app.heybibi.se ([#550](https://github.com/simpel/bibi/issues/550)) ([5952fda](https://github.com/simpel/bibi/commit/5952fda6cfcf8e792c7067df98b0cbe4579e0b97))

## [1.3.0](https://github.com/simpel/bibi/compare/@bibi/config-v1.2.0...@bibi/config-v1.3.0) (2026-12-14)


### Features

* self-hosted Umami with server-side product events ([#540](https://github.com/simpel/bibi/issues/540)) ([fdf60c1](https://github.com/simpel/bibi/commit/fdf60c14ef5f785c769d8977b821c69fd076e5c6))

## [1.2.0](https://github.com/simpel/bibi/compare/@bibi/config-v1.1.2...@bibi/config-v1.2.0) (2026-11-29)


### Features

* an analytics package with a Umami adapter and UMAMI_ORIGIN and UMAMI_WEBSITE_ID in config ([b5dcd2a](https://github.com/simpel/bibi/commit/b5dcd2a8535bfc0376cd574d16ff864ddb80ab03))
* execute emits allowlisted product events to analytics (orders, payments, reservations, guest page views) ([c8eed6f](https://github.com/simpel/bibi/commit/c8eed6f660531ae1c1359989cba523e011b27b71))


### Reverts

* take the Umami analytics out of main until it has its own PR ([31db6c8](https://github.com/simpel/bibi/commit/31db6c83b0d528e95932b6cdcd404063986b4f0c))

## [1.1.2](https://github.com/simpel/bibi/compare/@bibi/config-v1.1.1...@bibi/config-v1.1.2) (2026-11-29)


### Bug Fixes

* CI runs tests in four shards, each on its own runner and Postgres ([5870634](https://github.com/simpel/bibi/commit/5870634d758b55b85f2362240b8a0c9716bf3b78))

## [1.1.1](https://github.com/simpel/bibi/compare/@bibi/config-v1.1.0...@bibi/config-v1.1.1) (2026-11-28)


### Bug Fixes

* CI runs two test workers per package, so the heavy database tests finish in time ([f5d29fe](https://github.com/simpel/bibi/commit/f5d29feaeb5f5c30c8f5bcf28f815fb50204d227))

## [1.1.0](https://github.com/simpel/bibi/compare/@bibi/config-v1.0.0...@bibi/config-v1.1.0) (2026-11-27)


### Features

* guests book, change and cancel tables on the restaurant's own page, and staff switch table booking on from the room ([c64a86c](https://github.com/simpel/bibi/commit/c64a86c7f840e75c0e86665368346456ccdbf6d8))

## [1.0.0](https://github.com/simpel/bibi/compare/@bibi/config-v0.4.0...@bibi/config-v1.0.0) (2026-11-15)


### ⚠ BREAKING CHANGES

* environments with Stripe or Fortnox credentials must set their hosts (values in .exampleenv); Swish needs SWISH_API_BASE_URL.
* env URLs are named by use: *_ORIGIN, *_BASE_URL, *_URL as written

### Bug Fixes

* Visma eEkonomi is named Spiris and its hosts come only from env ([87caa43](https://github.com/simpel/bibi/commit/87caa4337d9eed9c269fc2fc1c76ded14259b6d9))


### Code Refactoring

* env URLs are named by use: *_ORIGIN, *_BASE_URL, *_URL as written ([fbe4bc3](https://github.com/simpel/bibi/commit/fbe4bc3da34e4a086596117490a929ffb606a06f))
* provider hosts come only from env ([04217ec](https://github.com/simpel/bibi/commit/04217ec38875dfe08b1db28ff0bb54c5409d0a3b))

## [0.4.0](https://github.com/simpel/bibi/compare/@bibi/config-v0.3.0...@bibi/config-v0.4.0) (2026-11-11)


### Features

* payment providers as ports, with Swish, Visma and the full payment lifecycle ([#512](https://github.com/simpel/bibi/issues/512)) ([29b57e4](https://github.com/simpel/bibi/commit/29b57e49511134b6003365096ca64e747259ea42))

## [0.3.0](https://github.com/simpel/bibi/compare/@bibi/config-v0.2.0...@bibi/config-v0.3.0) (2026-11-06)


### Features

* public /support help centre and /developers, replacing /docs ([81936c0](https://github.com/simpel/bibi/commit/81936c02ffd771c5944c5a5e348233017d453796))

## [0.2.0](https://github.com/simpel/bibi/compare/@bibi/config-v0.1.0...@bibi/config-v0.2.0) (2026-11-05)


### Features

* Connect an organization to Fortnox ([476dc85](https://github.com/simpel/bibi/commit/476dc85226f59bae46c953784b6b902354350735))
* Serve the public site on heybibi.se and the app on app.heybibi.se ([e69deb7](https://github.com/simpel/bibi/commit/e69deb7318e3d0c07e944e6b4c49176329a6dc66)), closes [#489](https://github.com/simpel/bibi/issues/489)
* show wordmark on auth pages and dev switcher on empty database ([#421](https://github.com/simpel/bibi/issues/421)) ([93a29ca](https://github.com/simpel/bibi/commit/93a29ca51e5798b6ae7cb9e088382153c4db7c83))
* welcome flow without AI, org-scoped URLs and member profiles ([#419](https://github.com/simpel/bibi/issues/419)) ([c9db0e7](https://github.com/simpel/bibi/commit/c9db0e792b0d68a5cdb855280d2989b662d58bfd))


### Performance Improvements

* fast page loads (ADR 0097) ([291d945](https://github.com/simpel/bibi/commit/291d9459c9fb798e2eea115802c6b86f125020a8))

## Changelog

Generated by release-please from Conventional Commits (ADR 0060). Do not edit by hand.
