export type CreateOptions = {
    key: string;
    fetch?: Fetch;
};
export type Fetch = (url: string, init: {
    method: string;
    body: string;
}) => Promise<{
    status: number;
    json: () => Promise<any>;
}>;
export type QueryRecordOptions = {
    url?: string;
    origin?: string;
    formFactor?: FormFactor;
    metrics?: (MetricName | (string & {}))[];
};
export type QueryHistoryRecordOptions = QueryRecordOptions & {
    collectionPeriodCount?: number;
};
export type FormFactor = 'ALL_FORM_FACTORS' | 'PHONE' | 'DESKTOP' | 'TABLET';
export type MetricName = keyof SuccessResponse['record']['metrics'];
export type PercentileValue = {
    percentiles: {
        p75: number;
    };
};
export type PercentileStringValue = {
    percentiles: {
        p75: string;
    };
};
export type MetricValue = {
    histogram: {
        start: number;
        end?: number;
        density: number;
    }[];
    percentiles: {
        p75: number;
    };
};
export type MetricStringValue = {
    histogram: {
        start: string;
        end?: string;
        density: number;
    }[];
    percentiles: {
        p75: string;
    };
};
export type FormFactorFractionValue = {
    fractions: {
        desktop: number;
        phone: number;
        tablet: number;
    };
};
export type NavigationTypesFractionValue = {
    fractions: {
        navigate: number;
        navigate_cache: number;
        back_forward: number;
        back_forward_cache: number;
        reload: number;
        restore: number;
        prerender: number;
    };
};
export type SoftNavigationTypesFractionValue = {
    fractions: NavigationTypesFractionValue['fractions'] & {
        soft_navigate: number;
    };
};
export type ResourceTypesFractionValue = {
    fractions: {
        image: number;
        text: number;
    };
};
export type MetricDate = {
    year: number;
    month: number;
    day: number;
};
export type CollectionPeriod = {
    firstDate: MetricDate;
    lastDate: MetricDate;
};
export type ErrorResponse = {
    error: {
        code: number;
        message: string;
        status: string;
    };
};
export type SuccessResponse = {
    record: {
        key: {
            url?: string;
            origin?: string;
            formFactor?: FormFactor;
        };
        metrics: {
            first_contentful_paint?: MetricValue;
            largest_contentful_paint?: MetricValue;
            cumulative_layout_shift?: MetricStringValue;
            interaction_to_next_paint?: MetricValue;
            experimental_time_to_first_byte?: MetricValue;
            round_trip_time?: MetricValue;
            form_factors?: FormFactorFractionValue;
            navigation_types?: NavigationTypesFractionValue;
            largest_contentful_paint_resource_type?: ResourceTypesFractionValue;
            largest_contentful_paint_image_time_to_first_byte?: PercentileValue;
            largest_contentful_paint_image_resource_load_delay?: PercentileValue;
            largest_contentful_paint_image_resource_load_duration?: PercentileValue;
            largest_contentful_paint_image_element_render_delay?: PercentileValue;
            experimental_first_contentful_paint_with_softnavs?: MetricValue;
            experimental_largest_contentful_paint_with_softnavs?: MetricValue;
            experimental_cumulative_layout_shift_with_softnavs?: MetricStringValue;
            experimental_interaction_to_next_paint_with_softnavs?: MetricValue;
            experimental_navigation_types_with_softnavs?: SoftNavigationTypesFractionValue;
            experimental_ad_count?: PercentileStringValue;
            experimental_ad_density?: PercentileValue;
            experimental_ad_cpu?: PercentileValue;
            experimental_ad_kilobytes?: PercentileValue;
        };
        collectionPeriod: CollectionPeriod;
    };
    urlNormalizationDetails?: {
        originalUrl: string;
        normalizedUrl: string;
    };
};
export type DensityValue = number | 'NaN';
export type Fractions = {
    fractions: DensityValue[];
};
export type HistoryPercentile = {
    percentilesTimeseries: {
        p75s: (number | null)[];
    };
};
export type HistoryStringPercentile = {
    percentilesTimeseries: {
        p75s: (string | null)[];
    };
};
export type HistoryValue = HistoryPercentile & {
    histogramTimeseries: {
        start: number;
        end?: number;
        densities: DensityValue[];
    }[];
};
export type HistoryStringValue = HistoryStringPercentile & {
    histogramTimeseries: {
        start: string;
        end?: string;
        densities: DensityValue[];
    }[];
};
export type FormFactorsFractionTimeseries = {
    desktop: Fractions;
    phone: Fractions;
    tablet: Fractions;
};
export type NavigationTypesFractionTimeseries = {
    navigate: Fractions;
    navigate_cache: Fractions;
    back_forward: Fractions;
    back_forward_cache: Fractions;
    reload: Fractions;
    restore: Fractions;
    prerender: Fractions;
};
export type SoftNavigationTypesFractionTimeseries = NavigationTypesFractionTimeseries & {
    soft_navigate: Fractions;
};
export type ResourceTypesFractionTimeseries = {
    image: Fractions;
    text: Fractions;
};
export type HistoryResponse = {
    record: {
        key: {
            url?: string;
            origin?: string;
            formFactor?: FormFactor;
        };
        metrics: {
            first_contentful_paint?: HistoryValue;
            largest_contentful_paint?: HistoryValue;
            cumulative_layout_shift?: HistoryStringValue;
            interaction_to_next_paint?: HistoryValue;
            experimental_time_to_first_byte?: HistoryValue;
            round_trip_time?: HistoryValue;
            form_factors?: {
                fractionTimeseries: FormFactorsFractionTimeseries;
            };
            navigation_types?: {
                fractionTimeseries: NavigationTypesFractionTimeseries;
            };
            largest_contentful_paint_resource_type?: {
                fractionTimeseries: ResourceTypesFractionTimeseries;
            };
            largest_contentful_paint_image_time_to_first_byte?: HistoryPercentile;
            largest_contentful_paint_image_resource_load_delay?: HistoryPercentile;
            largest_contentful_paint_image_resource_load_duration?: HistoryPercentile;
            largest_contentful_paint_image_element_render_delay?: HistoryPercentile;
            experimental_first_contentful_paint_with_softnavs?: HistoryValue;
            experimental_largest_contentful_paint_with_softnavs?: HistoryValue;
            experimental_cumulative_layout_shift_with_softnavs?: HistoryStringValue;
            experimental_interaction_to_next_paint_with_softnavs?: HistoryValue;
            experimental_navigation_types_with_softnavs?: {
                fractionTimeseries: SoftNavigationTypesFractionTimeseries;
            };
            experimental_ad_count?: HistoryStringPercentile;
            experimental_ad_density?: HistoryPercentile;
            experimental_ad_cpu?: HistoryPercentile;
            experimental_ad_kilobytes?: HistoryPercentile;
        };
        collectionPeriods: CollectionPeriod[];
    };
    urlNormalizationDetails?: {
        originalUrl: string;
        normalizedUrl: string;
    };
};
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
export declare function createQueryRecord(createOptions: CreateOptions): (queryOptions: QueryRecordOptions) => Promise<SuccessResponse | null>;
/** @param {CreateOptions} createOptions @return {(queryOptions: QueryHistoryRecordOptions) => Promise<HistoryResponse | null>} */
export declare function createQueryHistoryRecord(createOptions: CreateOptions): (queryOptions: QueryHistoryRecordOptions) => Promise<HistoryResponse | null>;
/**
 * Normalizes a URL to match `record.key.url` in the CrUX API.
 *
 * @param {string} url
 */
export declare function normalizeUrl(url: string): string;
/**
 * Waits for a random time, from 1ms to `maxRetryTimeout`, and tries again.
 * The random logic is based on: https://stackoverflow.com/a/29246176
 *
 * @param {number} retryCounter
 * @param {function} request
 */
export declare function retryAfterTimeout(retryCounter: number, request: Function): Promise<any>;
