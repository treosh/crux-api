# crux-api

> A tiny [CrUX API](https://developer.chrome.com/docs/crux/api) client that supports the record and history APIs, error handling, and types for every metric.

**Motivation**: The [CrUX API](https://developer.chrome.com/docs/crux/api) is a fantastic way to get real-user data without installing any script.
While using it in [Treo](https://treo.sh), we ran into a few complex cases: API errors, rate limits, missing data, URL normalization, and types. We built `crux-api` to make them easy.

Each CrUX API query covers one site or page, and the history goes back 40 weekly periods at most. To compare competitors, study whole markets, or get any site's data since 2021, see the [Treo Site Speed API](https://treo.sh/sitespeed).

**Features**:

- Tiny: 600 bytes, no dependencies;
- Supports both the [record](https://developer.chrome.com/docs/crux/api) and [history](https://developer.chrome.com/docs/crux/history-api) APIs;
- TypeScript types for the options, the responses, and [all 22 metrics](#metrics);
- Isomorphic: works in browsers and in Node.js 18 or newer;
- Returns `null` for `404 (chrome ux report data not found)`;
- Retries automatically when it hits the rate limit, `429 (RESOURCE_EXHAUSTED)`, or when Google is unavailable, `503 (UNAVAILABLE)`;
- Includes a helper that normalizes a URL the way the CrUX API does.

## Usage

Install:

```bash
npm install crux-api
```

Create [a free API key](https://developer.chrome.com/docs/crux/api#crux_api_key) in the Google Cloud Console. To look up a site without one, see [No API key?](#no-api-key)

**Fetch the last 28 days of a URL**:

```js
import { createQueryRecord } from 'crux-api'

const queryRecord = createQueryRecord({ key: process.env.CRUX_API_KEY })
const record = await queryRecord({ url: 'https://github.com/marketplace?type=actions', formFactor: 'DESKTOP' })

console.log(record?.record.metrics.largest_contentful_paint?.percentiles.p75) // 1378
```

The result is `null` or an object with [the response body](https://developer.chrome.com/docs/crux/api#response_body) of the CrUX API:

```json
{
  "record": {
    "key": { "formFactor": "DESKTOP", "url": "https://github.com/marketplace" },
    "metrics": {
      "largest_contentful_paint": {
        "histogram": [
          { "start": 0, "end": 2500, "density": 0.9291 },
          { "start": 2500, "end": 4000, "density": 0.0424 },
          { "start": 4000, "density": 0.0284 }
        ],
        "percentiles": { "p75": 1378 }
      },
      "cumulative_layout_shift": {
        "histogram": [
          { "start": "0.00", "end": "0.10", "density": 0.982 },
          { "start": "0.10", "end": "0.25", "density": 0.0058 },
          { "start": "0.25", "density": 0.0122 }
        ],
        "percentiles": { "p75": "0.01" }
      },
      "largest_contentful_paint_resource_type": { "fractions": { "image": 0.4795, "text": 0.5205 } },
      "largest_contentful_paint_image_time_to_first_byte": { "percentiles": { "p75": 812 } },
      ...
    },
    "collectionPeriod": {
      "firstDate": { "year": 2026, "month": 11, "day": 30 },
      "lastDate": { "year": 2026, "month": 12, "day": 27 }
    }
  },
  "urlNormalizationDetails": {
    "originalUrl": "https://github.com/marketplace?type=actions",
    "normalizedUrl": "https://github.com/marketplace"
  }
}
```

**Fetch the history of an origin**:

```js
import { createQueryHistoryRecord } from 'crux-api'

const queryHistoryRecord = createQueryHistoryRecord({ key: process.env.CRUX_API_KEY })
const history = await queryHistoryRecord({ origin: 'https://github.com', collectionPeriodCount: 40 })

console.log(history?.record.collectionPeriods.length) // 40
```

The result is `null` or an object with [the response body](https://developer.chrome.com/docs/crux/history-api#response_body) of the CrUX History API: periods of 28 days, one per week, the oldest first.

```json
{
  "record": {
    "key": { "origin": "https://github.com" },
    "metrics": {
      "cumulative_layout_shift": {
        "histogramTimeseries": [
          { "start": "0.00", "end": "0.10", "densities": [0.8507, 0.8513, ...] },
          { "start": "0.10", "end": "0.25", "densities": [0.095, 0.094, ...] },
          { "start": "0.25", "densities": [0.0543, 0.0547, ...] }
        ],
        "percentilesTimeseries": { "p75s": ["0.05", "0.05", ...] }
      },
      "largest_contentful_paint_resource_type": {
        "fractionTimeseries": {
          "image": { "fractions": [0.1281, 0.1278, ...] },
          "text": { "fractions": [0.8719, 0.8722, ...] }
        }
      },
      ...
    },
    "collectionPeriods": [
      {
        "firstDate": { "year": 2026, "month": 3, "day": 1 },
        "lastDate": { "year": 2026, "month": 3, "day": 28 }
      },
      ...
    ]
  }
}
```

A period without data has `"NaN"` in `densities` and `fractions`, and `null` in `p75s`.

## No API key?

A key is free, but a person has to create it. Until then, [Treo Site Speed](https://treo.sh/sitespeed) shows the numbers for any site in the Chrome UX Report: as a report in a browser, and as plain text for `curl` and AI agents.

```bash
curl https://treo.sh/sitespeed/github.com
```

```
# github.com: Core Web Vitals of real Chrome users, November 2026

| device | Core Web Vitals | LCP, ms | INP, ms | CLS | TTFB, ms | share of its loads, % |
|---|---|---|---|---|---|---|
| phone | fail: INP | 2272 | 227 | 0.066 | 1168 | 19 |
| desktop | pass | 1693 | 63 | 0 | 1138 | 81 |
| all | pass | 1782 | 75 | 0 | 1144 | 100 |
...
```

The rest of the text covers the last 13 months and up to 20 countries. For a single page over the last 28 days, add its path: `https://treo.sh/sitespeed/github.com/features`. The number of plain-text requests per day is limited.

Without a key, `crux-api` throws an error that includes the Treo Site Speed address for the site or page you asked for.

To get the numbers in code without a Google Cloud project, use the [Treo Site Speed API](https://treo.sh/key): its free key needs only a Google or GitHub account. It also compares competitors and covers whole markets.

## API

### createQueryRecord(createOptions)

Returns a `queryRecord` function.

- _createOptions.key_ (**required**) - a CrUX API key, [create one for free](https://developer.chrome.com/docs/crux/api#crux_api_key);
- _createOptions.fetch_ (optional, default: `globalThis.fetch`) - your own `fetch`, for example, with a proxy or a cache.

#### queryRecord(queryOptions)

Queries the CrUX API with [these options](https://developer.chrome.com/docs/crux/api#request_body):

- _queryOptions.url_ or _queryOptions.origin_ (**required**) - the page or the site to look up;
- _queryOptions.formFactor_ (optional, default: all form factors together) - `PHONE`, `DESKTOP`, or `TABLET`;
- _queryOptions.metrics_ (optional, default: all metrics) - an array of [metric names](#metrics) to return.

Returns a promise of [the response](https://developer.chrome.com/docs/crux/api#response_body), or of `null` when there is no data.

### createQueryHistoryRecord(createOptions)

Takes the same options and returns a `queryHistoryRecord` function.

#### queryHistoryRecord(queryOptions)

Queries the CrUX History API with the options of `queryRecord` and [one more](https://developer.chrome.com/docs/crux/history-api#request_body):

- _queryOptions.collectionPeriodCount_ (optional, default: 25) - the number of weekly periods to return, from 1 to 40.

Returns a promise of [the response](https://developer.chrome.com/docs/crux/history-api#response_body), or of `null` when there is no data.

### normalizeUrl(url)

Normalizes a URL to match `record.key.url` in the CrUX API: the URL's `origin` and `pathname`, without search parameters or a hash.

```js
import { normalizeUrl } from 'crux-api'

console.log(normalizeUrl('https://github.com/marketplace?type=actions')) // https://github.com/marketplace
console.log(normalizeUrl('https://github.com')) // https://github.com/
```

### Metrics

Every metric is optional in the types: Google returns only those it has enough data for. Import the types by name: `import type { SuccessResponse, HistoryResponse, MetricName } from 'crux-api'`.

- Histogram and p75, in ms: `largest_contentful_paint`, `interaction_to_next_paint`, `first_contentful_paint`, `experimental_time_to_first_byte`, `round_trip_time`;
- Histogram and p75, as strings like `"0.01"`: `cumulative_layout_shift`;
- p75 only, in ms, the parts of an image LCP: `largest_contentful_paint_image_time_to_first_byte`, `largest_contentful_paint_image_resource_load_delay`, `largest_contentful_paint_image_resource_load_duration`, `largest_contentful_paint_image_element_render_delay`;
- Fractions: `largest_contentful_paint_resource_type`, `navigation_types`, and, when no `formFactor` is given, `form_factors`;
- With [soft navigations](https://developer.chrome.com/docs/crux/methodology/metrics#experimental-soft-nav-metrics), in the same format as their counterparts above: `experimental_largest_contentful_paint_with_softnavs`, `experimental_interaction_to_next_paint_with_softnavs`, `experimental_cumulative_layout_shift_with_softnavs`, `experimental_first_contentful_paint_with_softnavs`, `experimental_navigation_types_with_softnavs`;
- p75 only, for sites with ads: `experimental_ad_count` (a string like `"0.38"`), `experimental_ad_density` (%), `experimental_ad_cpu` (ms), `experimental_ad_kilobytes`.

### CrUX API responses

The CrUX API allows [150 queries per minute](https://developer.chrome.com/docs/crux/api#rate_limits) per Google Cloud project, for both APIs together.

| Response                 | What `crux-api` does                                                    |
| ------------------------ | ----------------------------------------------------------------------- |
| `200`                    | returns the response                                                    |
| `400 INVALID_ARGUMENT`   | throws                                                                  |
| `403 PERMISSION_DENIED`  | throws                                                                  |
| `404 NOT_FOUND`          | returns `null`                                                          |
| `429 RESOURCE_EXHAUSTED` | waits up to a minute and tries again, 20 times at most, and then throws |
| `503 UNAVAILABLE`        | does the same, 5 times at most                                          |
| other `5xx`              | throws                                                                  |

If the quota stays exhausted, a query takes about 9 minutes to throw.

Google's messages for a `400` include `API key not valid. Please pass a valid API key.`, `invalid metric(s): ["first_input_delay"]`, `invalid url: "github.com"`, and `invalid collection_period_count: 41`.

A thrown error has the response's status in `code`. For a `400`, `403`, or `429`, it also has Google's name for the error in `status`, like `INVALID_ARGUMENT`, and its message is Google's `error` object as a JSON string. Without a key, the message says [where to get one](#no-api-key).

If you know of other responses, please [submit an issue](https://github.com/treosh/crux-api/issues).

## Credits

[**Treo Site Speed API**](https://treo.sh/sitespeed)<br>
The real speed of 18 million websites, from Google's data: any site since 2021, its competitors and whole markets.

[![](https://github.com/treosh/crux-api/actions/workflows/main.yml/badge.svg)](https://github.com/treosh/crux-api/actions/workflows/main.yml)
[![](https://img.shields.io/npm/v/crux-api.svg)](https://npmjs.org/package/crux-api)
[![](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
