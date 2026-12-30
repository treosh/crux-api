const maxRetries = 10
const maxRetryTimeout = 60 * 1000 // 60s

/**
 * @typedef {{ key: string, fetch?: Fetch }} CreateOptions
 * @typedef {(url: string, init: { method: string, body: string }) => Promise<{ status: number, json: () => Promise<any> }>} Fetch
 * @typedef {{ url?: string, origin?: string, formFactor?: FormFactor, metrics?: (MetricName | (string & {}))[] }} QueryRecordOptions
 * @typedef {QueryRecordOptions & { collectionPeriodCount?: number }} QueryHistoryRecordOptions
 * @typedef {'ALL_FORM_FACTORS' | 'PHONE' | 'DESKTOP' | 'TABLET'} FormFactor
 * @typedef {keyof SuccessResponse['record']['metrics']} MetricName
 * @typedef {{ percentiles: { p75: number } }} PercentileValue
 * @typedef {{ percentiles: { p75: string } }} PercentileStringValue
 * @typedef {{ histogram: { start: number, end?: number, density: number }[], percentiles: { p75: number } }} MetricValue
 * @typedef {{ histogram: { start: string, end?: string, density: number }[], percentiles: { p75: string } }} MetricStringValue
 * @typedef {{ fractions: { desktop: number, phone: number, tablet: number } }} FormFactorFractionValue
 * @typedef {{ fractions: { navigate: number, navigate_cache: number, back_forward: number, back_forward_cache: number, reload: number, restore: number, prerender: number } }} NavigationTypesFractionValue
 * @typedef {{ fractions: NavigationTypesFractionValue['fractions'] & { soft_navigate: number } }} SoftNavigationTypesFractionValue
 * @typedef {{ fractions: { image: number, text: number } }} ResourceTypesFractionValue
 * @typedef {{ year: number, month: number, day: number }} MetricDate
 * @typedef {{ firstDate: MetricDate, lastDate: MetricDate }} CollectionPeriod
 * @typedef {{ error: { code: number, message: string, status: string } }} ErrorResponse
 * @typedef {{
 *    record: {
 *      key: {
 *        url?: string,
 *        origin?: string,
 *        formFactor?: FormFactor
 *      },
 *      metrics: {
 *        first_contentful_paint?: MetricValue,
 *        largest_contentful_paint?: MetricValue,
 *        cumulative_layout_shift?: MetricStringValue,
 *        interaction_to_next_paint?: MetricValue,
 *        experimental_time_to_first_byte?: MetricValue,
 *        round_trip_time?: MetricValue,
 *        form_factors?: FormFactorFractionValue,
 *        navigation_types?: NavigationTypesFractionValue,
 *        largest_contentful_paint_resource_type?: ResourceTypesFractionValue,
 *        largest_contentful_paint_image_time_to_first_byte?: PercentileValue,
 *        largest_contentful_paint_image_resource_load_delay?: PercentileValue,
 *        largest_contentful_paint_image_resource_load_duration?: PercentileValue,
 *        largest_contentful_paint_image_element_render_delay?: PercentileValue,
 *        experimental_first_contentful_paint_with_softnavs?: MetricValue,
 *        experimental_largest_contentful_paint_with_softnavs?: MetricValue,
 *        experimental_cumulative_layout_shift_with_softnavs?: MetricStringValue,
 *        experimental_interaction_to_next_paint_with_softnavs?: MetricValue,
 *        experimental_navigation_types_with_softnavs?: SoftNavigationTypesFractionValue,
 *        experimental_ad_count?: PercentileStringValue,
 *        experimental_ad_density?: PercentileValue,
 *        experimental_ad_cpu?: PercentileValue,
 *        experimental_ad_kilobytes?: PercentileValue,
 *      },
 *      collectionPeriod: CollectionPeriod
 *    },
 *    urlNormalizationDetails?: {
 *      originalUrl: string,
 *      normalizedUrl: string
 *    },
 * }} SuccessResponse
 *
 * @typedef {number | 'NaN'} DensityValue
 * @typedef {{ fractions: DensityValue[] }} Fractions
 * @typedef {{ percentilesTimeseries: { p75s: (number | null)[] } }} HistoryPercentile
 * @typedef {{ percentilesTimeseries: { p75s: (string | null)[] } }} HistoryStringPercentile
 * @typedef {HistoryPercentile & { histogramTimeseries: { start: number, end?: number, densities: DensityValue[] }[] }} HistoryValue
 * @typedef {HistoryStringPercentile & { histogramTimeseries: { start: string, end?: string, densities: DensityValue[] }[] }} HistoryStringValue
 * @typedef {{ desktop: Fractions, phone: Fractions, tablet: Fractions }} FormFactorsFractionTimeseries
 * @typedef {{ navigate: Fractions, navigate_cache: Fractions, back_forward: Fractions, back_forward_cache: Fractions, reload: Fractions, restore: Fractions, prerender: Fractions }} NavigationTypesFractionTimeseries
 * @typedef {NavigationTypesFractionTimeseries & { soft_navigate: Fractions }} SoftNavigationTypesFractionTimeseries
 * @typedef {{ image: Fractions, text: Fractions }} ResourceTypesFractionTimeseries
 * @typedef {{
 *    record: {
 *      key: {
 *        url?: string,
 *        origin?: string,
 *        formFactor?: FormFactor
 *      },
 *      metrics: {
 *        first_contentful_paint?: HistoryValue,
 *        largest_contentful_paint?: HistoryValue,
 *        cumulative_layout_shift?: HistoryStringValue,
 *        interaction_to_next_paint?: HistoryValue,
 *        experimental_time_to_first_byte?: HistoryValue,
 *        round_trip_time?: HistoryValue,
 *        form_factors?: { fractionTimeseries: FormFactorsFractionTimeseries },
 *        navigation_types?: { fractionTimeseries: NavigationTypesFractionTimeseries },
 *        largest_contentful_paint_resource_type?: { fractionTimeseries: ResourceTypesFractionTimeseries },
 *        largest_contentful_paint_image_time_to_first_byte?: HistoryPercentile,
 *        largest_contentful_paint_image_resource_load_delay?: HistoryPercentile,
 *        largest_contentful_paint_image_resource_load_duration?: HistoryPercentile,
 *        largest_contentful_paint_image_element_render_delay?: HistoryPercentile,
 *        experimental_first_contentful_paint_with_softnavs?: HistoryValue,
 *        experimental_largest_contentful_paint_with_softnavs?: HistoryValue,
 *        experimental_cumulative_layout_shift_with_softnavs?: HistoryStringValue,
 *        experimental_interaction_to_next_paint_with_softnavs?: HistoryValue,
 *        experimental_navigation_types_with_softnavs?: { fractionTimeseries: SoftNavigationTypesFractionTimeseries },
 *        experimental_ad_count?: HistoryStringPercentile,
 *        experimental_ad_density?: HistoryPercentile,
 *        experimental_ad_cpu?: HistoryPercentile,
 *        experimental_ad_kilobytes?: HistoryPercentile,
 *      },
 *      collectionPeriods: CollectionPeriod[]
 *    },
 *    urlNormalizationDetails?: {
 *      originalUrl: string,
 *      normalizedUrl: string
 *    },
 * }} HistoryResponse
 */

/** @param {CreateOptions} createOptions @return {(queryOptions: QueryRecordOptions) => Promise<SuccessResponse | null>} */
export function createQueryRecord(createOptions) {
  return createQueryCruxApi({ ...createOptions, api: 'record' })
}

/** @param {CreateOptions} createOptions @return {(queryOptions: QueryHistoryRecordOptions) => Promise<HistoryResponse | null>} */
export function createQueryHistoryRecord(createOptions) {
  return createQueryCruxApi({ ...createOptions, api: 'history' })
}

/**
 * Fetches the CrUX API and handles its errors.
 * Inspired by: https://github.com/GoogleChrome/CrUX/blob/master/js/crux-api-util.js
 *
 * @param {CreateOptions & { api: 'history' | 'record' }} createOptions
 */

function createQueryCruxApi(createOptions) {
  const key = createOptions.key
  const fetch = createOptions.fetch || globalThis.fetch
  const apiMethod = createOptions.api === 'history' ? 'queryHistoryRecord' : 'queryRecord'
  return queryCruxApi

  /**
   * @param {QueryRecordOptions | QueryHistoryRecordOptions} queryOptions
   * @return {Promise<any | null>}
   */

  async function queryCruxApi(queryOptions, retryCounter = 1) {
    const apiEndpoint = `https://chromeuxreport.googleapis.com/v1/records:${apiMethod}?key=${key}`
    const res = await fetch(apiEndpoint, { method: 'POST', body: JSON.stringify(queryOptions) })
    if (res.status >= 500) throw new Error(`Invalid CrUX API status: ${res.status}`)

    const json = await res.json()
    if (json && json.error) {
      const { error } = /** @type {ErrorResponse} */ (json)
      if (error.code === 404) return null
      if (error.code === 429) return retryAfterTimeout(retryCounter, () => queryCruxApi(queryOptions, retryCounter + 1))
      throw new Error(key ? JSON.stringify(error) : noKeyMessage(queryOptions))
    }
    if (!json || (json && !json.record.key)) throw new Error(`Invalid response: ${JSON.stringify(json)}`)
    return json
  }
}

/**
 * Google refuses a request without a key, unless your own `fetch` adds one. The error says where to create a key, and where
 * to see the numbers without it.
 *
 * @param {QueryRecordOptions} queryOptions
 */

function noKeyMessage({ url, origin }) {
  const site = (url || origin || '').replace(/^https?:\/+|[?#].*/g, '')
  return `The CrUX API key is missing. Create one for free: https://developer.chrome.com/docs/crux/api#crux_api_key
See the numbers for ${site} without a key: https://treo.sh/sitespeed/${site}`
}

/**
 * Normalizes a URL to match `record.key.url` in the CrUX API.
 *
 * @param {string} url
 */

export function normalizeUrl(url) {
  const u = new URL(url)
  return u.origin + u.pathname
}

/**
 * Waits for a random time, from 1ms to `maxRetryTimeout`, and tries again.
 * The random logic is based on: https://stackoverflow.com/a/29246176
 *
 * @param {number} retryCounter
 * @param {function} request
 */

export async function retryAfterTimeout(retryCounter, request) {
  if (retryCounter <= maxRetries) {
    const timeout = Math.floor(Math.random() * maxRetryTimeout) + 1
    await new Promise((resolve) => setTimeout(resolve, timeout))
    return request()
  } else {
    throw new Error('Max retries reached')
  }
}
