/**
 * Utility functions for Filter Presets
 * Handles dynamic calculation of top regions and segments
 */

import type { ComparisonData, DataRecord, FilterState } from './types'

const DEFAULT_SEGMENT_TYPE = 'By Technology'

/** Build advancedSegments array for store/chart sync */
export function buildAdvancedSegments(
  segmentType: string,
  segments: string[]
): Array<{ type: string; segment: string; id: string }> {
  return segments.map((segment) => ({
    type: segmentType,
    segment,
    id: `${segmentType}::${segment}`,
  }))
}

/** Prefer By Technology; fall back to first segment type in data */
export function getDefaultSegmentType(data: ComparisonData | null): string {
  if (!data?.dimensions?.segments) return DEFAULT_SEGMENT_TYPE
  const types = Object.keys(data.dimensions.segments)
  if (types.includes(DEFAULT_SEGMENT_TYPE)) return DEFAULT_SEGMENT_TYPE
  return types[0] || DEFAULT_SEGMENT_TYPE
}

export function getRegionList(data: ComparisonData | null): string[] {
  if (!data?.dimensions?.geographies?.regions) return []
  return [...data.dimensions.geographies.regions]
}

/** Leaf geographies (countries and sub-regions), excluding macro-regions and Global */
export function getLeafGeographyList(data: ComparisonData | null): string[] {
  if (!data?.dimensions?.geographies) return []
  const regions = new Set(getRegionList(data))
  const global = new Set(data.dimensions.geographies.global || ['Global'])
  return (data.dimensions.geographies.all_geographies || []).filter(
    (g) => !regions.has(g) && !global.has(g)
  )
}

/**
 * Sum market value per geography using parent-level aggregated records only
 * (avoids double-counting across segment types and sub-segments)
 */
function getGeographyValueTotals(
  data: ComparisonData | null,
  year: number,
  geographyList: string[],
  segmentType: string
): Map<string, number> {
  const totals = new Map<string, number>()
  if (!data) return totals

  const records = data.data.value.geography_segment_matrix

  geographyList.forEach((geography) => {
    const level2Records = records.filter(
      (r: DataRecord) =>
        r.geography === geography &&
        r.segment_type === segmentType &&
        r.aggregation_level === 2
    )

    let geoTotal = level2Records
      .filter((r) => r.is_aggregated === true)
      .reduce((sum, r) => sum + (r.time_series[year] || 0), 0)

    // Fallback: sum level-2 records once per segment name
    if (geoTotal === 0 && level2Records.length > 0) {
      const bySegment = new Map<string, number>()
      level2Records.forEach((r) => {
        const prev = bySegment.get(r.segment) || 0
        bySegment.set(r.segment, prev + (r.time_series[year] || 0))
      })
      geoTotal = [...bySegment.values()].reduce((sum, v) => sum + v, 0)
    }

    totals.set(geography, geoTotal)
  })

  return totals
}

/**
 * Average CAGR per geography using parent-level aggregated records only
 */
function getGeographyCAGRTotals(
  data: ComparisonData | null,
  geographyList: string[],
  segmentType: string
): Map<string, number> {
  const totals = new Map<string, number>()
  if (!data) return totals

  const records = data.data.value.geography_segment_matrix

  geographyList.forEach((geography) => {
    let geoRecords = records.filter(
      (r: DataRecord) =>
        r.geography === geography &&
        r.segment_type === segmentType &&
        r.aggregation_level === 2 &&
        r.is_aggregated === true &&
        r.cagr !== undefined &&
        r.cagr !== null
    )

    if (geoRecords.length === 0) {
      geoRecords = records.filter(
        (r: DataRecord) =>
          r.geography === geography &&
          r.segment_type === segmentType &&
          r.aggregation_level === 2 &&
          r.cagr !== undefined &&
          r.cagr !== null
      )
    }

    if (geoRecords.length === 0) return
    const avgCagr =
      geoRecords.reduce((sum, r) => sum + (r.cagr || 0), 0) / geoRecords.length
    totals.set(geography, avgCagr)
  })

  return totals
}

function rankGeographiesByValue(
  data: ComparisonData | null,
  geographyList: string[],
  year: number,
  topN: number,
  segmentType: string
): string[] {
  const totals = getGeographyValueTotals(data, year, geographyList, segmentType)
  const ranked = Array.from(totals.entries())
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([geo]) => geo)

  if (ranked.length >= topN) return ranked.slice(0, topN)
  const fallback = geographyList.filter((g) => !ranked.includes(g))
  return [...ranked, ...fallback].slice(0, topN)
}

function rankGeographiesByCAGR(
  data: ComparisonData | null,
  geographyList: string[],
  topN: number,
  segmentType: string
): string[] {
  const totals = getGeographyCAGRTotals(data, geographyList, segmentType)
  const ranked = Array.from(totals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([geo]) => geo)

  if (ranked.length >= topN) return ranked.slice(0, topN)
  const fallback = geographyList.filter((g) => !ranked.includes(g))
  return [...ranked, ...fallback].slice(0, topN)
}

export function getTopRegionsByMarketValue(
  data: ComparisonData | null,
  year: number = 2023,
  topN: number = 3
): string[] {
  const regions = getRegionList(data)
  const segmentType = getDefaultSegmentType(data)
  return rankGeographiesByValue(data, regions, year, topN, segmentType)
}

export function getTopRegionsByCAGR(
  data: ComparisonData | null,
  topN: number = 2
): string[] {
  const regions = getRegionList(data)
  const segmentType = getDefaultSegmentType(data)
  return rankGeographiesByCAGR(data, regions, topN, segmentType)
}

export function getTopCountriesByCAGR(
  data: ComparisonData | null,
  topN: number = 5
): string[] {
  const countries = getLeafGeographyList(data)
  const segmentType = getDefaultSegmentType(data)
  return rankGeographiesByCAGR(data, countries, topN, segmentType)
}

/**
 * Get all first-level segments for a given segment type
 */
export function getFirstLevelSegments(
  data: ComparisonData | null,
  segmentType: string
): string[] {
  if (!data) return []

  const segmentDimension = data.dimensions.segments[segmentType]
  if (!segmentDimension) return []

  const hierarchy = segmentDimension.hierarchy || {}
  const allSegments = segmentDimension.items || []

  const allChildren = new Set<string>()
  Object.values(hierarchy).forEach((children) => {
    if (Array.isArray(children)) {
      children.forEach((child) => {
        if (child && typeof child === 'string') {
          allChildren.add(child)
        }
      })
    }
  })

  const firstLevelSegments: string[] = []
  Object.keys(hierarchy).forEach((segment) => {
    if (!allChildren.has(segment)) {
      firstLevelSegments.push(segment)
    }
  })

  allSegments.forEach((segment) => {
    if (!allChildren.has(segment) && !firstLevelSegments.includes(segment)) {
      firstLevelSegments.push(segment)
    }
  })

  return [...new Set(firstLevelSegments)].sort()
}

/** @deprecated Use getDefaultSegmentType */
export function getFirstSegmentType(data: ComparisonData | null): string | null {
  return getDefaultSegmentType(data)
}

function getPresetYearRanges(data: ComparisonData | null): {
  historical: [number, number]
  forecast: [number, number]
} {
  const baseYear = data?.metadata?.base_year ?? 2023
  const forecastYear = data?.metadata?.forecast_year ?? 2031
  return {
    historical: [baseYear, Math.min(baseYear + 4, forecastYear)] as [number, number],
    forecast: [baseYear, forecastYear] as [number, number],
  }
}

function buildGeographyModePreset(
  data: ComparisonData | null,
  geographies: string[],
  yearRange: [number, number]
): Partial<FilterState> {
  const segmentType = getDefaultSegmentType(data)
  const firstLevelSegments = getFirstLevelSegments(data, segmentType)

  return {
    viewMode: 'geography-mode',
    geographies,
    segments: firstLevelSegments,
    segmentType,
    yearRange,
    dataType: 'value',
    aggregationLevel: null,
    advancedSegments: buildAdvancedSegments(segmentType, firstLevelSegments),
    showLevel1Totals: false,
    businessType: undefined,
  }
}

export function createTopMarketFilters(data: ComparisonData | null): Partial<FilterState> {
  const { historical } = getPresetYearRanges(data)
  const topRegions = getTopRegionsByMarketValue(data, historical[0], 3)
  return buildGeographyModePreset(data, topRegions, historical)
}

export function createGrowthLeadersFilters(data: ComparisonData | null): Partial<FilterState> {
  if (!data) {
    return {
      viewMode: 'geography-mode',
      yearRange: [2025, 2031],
      dataType: 'value',
    }
  }

  const { forecast } = getPresetYearRanges(data)
  const topRegions = getTopRegionsByCAGR(data, 2)
  return buildGeographyModePreset(data, topRegions, forecast)
}

export function createEmergingMarketsFilters(data: ComparisonData | null): Partial<FilterState> {
  if (!data) {
    return {
      viewMode: 'geography-mode',
      yearRange: [2025, 2031],
      dataType: 'value',
    }
  }

  const { forecast } = getPresetYearRanges(data)
  const topCountries = getTopCountriesByCAGR(data, 5)
  return buildGeographyModePreset(data, topCountries, forecast)
}

export function createFullComparisonFilters(data: ComparisonData | null): Partial<FilterState> {
  const { historical } = getPresetYearRanges(data)
  const segmentType = getDefaultSegmentType(data)
  const globalGeo = data?.dimensions?.geographies?.global?.[0] || 'Global'

  return {
    viewMode: 'matrix',
    geographies: [globalGeo],
    segments: [],
    segmentType,
    yearRange: historical,
    dataType: 'value',
    aggregationLevel: null,
    advancedSegments: [],
    showLevel1Totals: false,
    businessType: undefined,
  }
}
