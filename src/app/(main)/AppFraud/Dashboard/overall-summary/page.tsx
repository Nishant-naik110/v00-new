"use client";
import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";

import StackedBarWithLine1 from '@/components/mf/charts/StackedBarwithLine1';
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import HeaderRow from "@/components/mf/HeaderRow";
import { onExpand, downloadURI, debounce, handleExportData } from "@/lib/utils";
import { generateChartConfig, ChartData } from "@/lib/chartutils";
import Endpoint from "@/app/(main)/webfraud/common/endpoint";
import { useApiCall } from "@/app/(main)/webfraud/queries/api_base";
import { usePackage } from "@/components/mf/PackageContext";
import { useDateRange } from "@/components/mf/DateRangeContext";
import DonutChart from "@/components/mf/charts/DonutChart";
import StatsCards from "@/components/mf/StatsCards";
import Publisher from "../../Publisher/page";
import ResizableTable from '@/components/mf/ReportingToolTable';

import domToImage from "dom-to-image";
//import { ChartConfig } from '@/components/ui/chart';
import DynamicBarChart from '@/components/mf/charts/DynamicBarChart';
import HorizontalVerticalBarChart from '@/components/mf/charts/HorizontalVerticalBarChart';
import DoubleLineChart from '@/components/mf/charts/DoubleLineChart';
import StackedBarChart from '@/components/mf/charts/stackedBarChart'

import { Filter } from "@/components/mf/Filters";
import { useLoading } from '@/components/mf/LoadingContext';
import { it } from 'node:test';
import { Button } from "@/components/ui/button";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { Loader2 } from "lucide-react";
import KeyValueCard from "@/components/mf/keyvalueCard";
import ChartAreaGradient from '@/components/mf/charts/ChartAreaGradient';
import ProgressBarCahrt1 from '@/components/mf/charts/ProgressBarCahrt1';
import { ToggleButton } from "@/components/mf/ToggleButton";



//color
interface ChartConfig {
  [key: string]: { label: string; color: string };
}

interface FraudCategory {
  color: string;
  label: string;
}

interface ColorConfig {
  [key: string]: FraudCategory;
  Invalid: FraudCategory;
  Valid: FraudCategory;
  DeviceRepetition: FraudCategory;
  IPRepeat: FraudCategory;
  ImperceptibleWindow: FraudCategory;
  DeviceSpoofing: FraudCategory;
  DeprecatedOS: FraudCategory;
  BrandBidding: FraudCategory;
  DeprecatedBrowser: FraudCategory;
  IPRepeatHourly: FraudCategory;
  ServerFarm: FraudCategory;
  PopUnder: FraudCategory;
  FakeDevice: FraudCategory;
  VPNProxy: FraudCategory;
  GeoFraud: FraudCategory;
  TimezoneMismatch: FraudCategory;
  DuplicateUser: FraudCategory;
  DistributionFraud: FraudCategory;
  BlacklistedUA: FraudCategory;
  ClickSpamming: FraudCategory;
  MouseClickPattern: FraudCategory;
  MouseMovementPattern: FraudCategory;
  DomainSpoofing: FraudCategory;
  AdStacking: FraudCategory;
  PlacementFraud: FraudCategory;
  SuspiciousDeviceRepetition: FraudCategory;
  SuspiciousBrowser: FraudCategory;
  SuspiciousOS: FraudCategory;
  NotFraud: FraudCategory;
  Cookiestuffing: FraudCategory;
  Clickinjection: FraudCategory;
  StackedClick: FraudCategory;
  PunchLead: FraudCategory;
  FakeEvent: FraudCategory;
  BotEvent: FraudCategory;
  GeoHopFraud: FraudCategory;
  BehaviorFraud: FraudCategory;
}

interface ConfigData {
  _id: string;
  ColorConfig: ColorConfig;
}

//Top 5 Campaign
interface ColumnC {
  title: string;
  key: keyof Datac;
}
interface Datac {
  campaign_id: string;
  total_visits: number;
  visit_invalid_percent: number;
  total_events: number;
  event_invalid_percent: number;
}

interface campaignData {
  data: Datac[];
  total_records: number;
  page_number: number;
  limit: number;
  total_pages: number;
  search_term: string;
  package_name: string;
  publisher: string[];
  sub_publisher: string[];
  campaign: string[];
  channel: string[];
}

const CampaignColumns: ColumnC[] = [
  { title: "Campaign ID", key: "campaign_id" },
  { title: "Total Visits", key: "total_visits" },
  { title: "Invalid Visit %", key: "visit_invalid_percent" },
  { title: "Total Events", key: "total_events" },
  { title: "Invalid Event %", key: "event_invalid_percent" },
];

//Top 5 Sources
interface ColumnS {
  title: string;
  key: keyof DataP;
}
interface DataP {
  publisher_name: string;
  total_visits: number;
  visit_invalid_percent: string;
  total_events: number;
  event_invalid_percent: string;
  valid_conv_rate: string;
  invalid_conv_rate: string;
}

interface PublisherData {
  data: DataP[];
  total_records: number;
  page_number: number;
  limit: number;
  total_pages: number;
  search_term: string;
  package_name: string;
  publisher: string[];
  sub_publisher: string[];
  campaign: string[];
  channel: string[];
}

const PublisherColumns: ColumnS[] = [
  { title: "Source", key: "publisher_name" },
  { title: "Total Visits", key: "total_visits" },
  { title: "Invalid Visit %", key: "visit_invalid_percent" },
  { title: "Total Events", key: "total_events" },
  { title: "Invalid Event %", key: "event_invalid_percent" },
  { title: "Valid Traffic Conv. Rate", key: "valid_conv_rate" },
  { title: "Invalid Traffic Conv. Rate", key: "invalid_conv_rate" },
];
//traffic count
interface TrafficEvents {
  total_traffic: number;
  valid_traffic: number;
  invalid_traffic: number;
  valid_traffic_percent: string;
  invalid_traffic_percent: string;
}

interface TrafficVisits {
  total_traffic: number;
  valid_traffic: number;
  invalid_traffic: number;
  valid_traffic_percent: string;
  invalid_traffic_percent: string;
}

interface TrafficComparison {
  valid_conversion_rate: string;
  invalied_conversion_rate: string;
  conversion_rate: string;
}

interface TrafficData {
  events: TrafficEvents;
  visits: TrafficVisits;
  comparision: TrafficComparison;
}
//traffic trend
interface TrafficTrendResponse {
  data: {
    week: string;
    date: string;
    month: string;
    year: string;
    invalid_count: number;
    valid_count: number;
    invalid_percent: string;
  }[];
}
//visit traffic category
interface FraudDataVisitEvent {
  fraud_sub_category: string;
  total_count: number;
  percentage: string;
  fill: string;
}

// Add type for API response
interface FilterApiResponse {
  data: string[];
  isLoading: boolean;
}

// Add type for publisher API response
interface PublisherApiResponse {
  publisher: string[];
  whitelisted_publisher: string[];
}

interface vPublishers {
  publisher_name: string;
  fraud_sub_category: string;
  fraud_sub_category_count: string;
}

interface ePublishers {
  publisher_name: string;
  fraud_sub_category: string;
  fraud_sub_category_count: string;
}


// Add COLOR_PALETTE and getPercentageKey at the top (after imports, before Dashboard)
const COLOR_PALETTE = [
  "#00A86B", "#FF0000", "#b91c1c", "#604652", "#1E90FF", "#FFD700", "#FF69B4", "#8A2BE2", "#FF7F50", "#20B2AA",
  "#DC143C", "#00CED1", "#FF4500", "#2E8B57", "#DAA520", "#4B0082", "#7FFF00", "#D2691E", "#6495ED", "#FF6347",
  "#40E0D0", "#A0522D", "#C71585", "#BDB76B", "#4682B4", "#9ACD32", "#008B8B", "#B22222", "#5F9EA0", "#9932CC"
];

const getPercentageKey = (sourceType: string) => {
  switch (sourceType) {
    case "Affiliate1":
      return "affiliate_percentage";
    case "Organic1":
      return "organic_percentage";
    case "Google Meta1":
      return "google_meta_percentage";
    default:
      return "percentage";
  }
};

const Dashboard = () => {
  const { selectedPackage } = usePackage();
  const { startDate, endDate } = useDateRange();
  const [selectedType, setSelectedType] = useState<'install' | 'event'>('install');
  const [selectedRadio, setSelectedRadio] = useState<'Publisher' | 'Vendor'>('Publisher');
  const [selectedFrequencyV, setSelectedFrequencyV] = useState("date");
  const [selectedFrequencyE, setSelectedFrequencyE] = useState("date");
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const [existingvisit, setExistingvisit] = useState<any>([]);
  const [Existingevent, setExistingevent] = useState<any>([]);
  const [existingCampaign, setExistingCampaign] = useState<any>([]);
  const [existingPublisher, setExistingPublisher] = useState<any>([]);
  const [ExistingVpublisher, setExistingvPublisher] = useState<any>([]);
  const [ExistingEpublisher, setExistingEPublisher] = useState<any>([]);
  const [existingVtrend, setExistingVtrend] = useState<any>([]);
  const [existingEtrend, setExistingEtrend] = useState<any>([]);
  const [currentPagep, setCurrentPagep] = useState(1);
  const [currentPagec, setCurrentPagec] = useState(1);
  const [limitps, setLimitp] = useState(10);
  const [limitpc, setLimitc] = useState(10);
  const [colorConfig, setColorConfig] = useState<ChartConfig>({});
  const [chartConfigs, setChartConfig] = useState<ChartConfig>({});
  const [chartConfigvp, setChartConfigvp] = useState<any>({});
  const [chartConfigep, setChartConfigep] = useState<any>({});
  const [chartConfigVisit, setChartConfigVisit] = useState({});
  const [chartConfigEvent, setChartConfigEvent] = useState({});
  const [chartDatav, setChartDatav] = useState<ChartData[]>([]);
  const [chartDataE, setChartDataE] = useState<ChartData[]>([]);
  const [searchTermP, setSearchTermP] = useState("");
  const [searchTermC, setSearchTermC] = useState("");
  const [totalRecordTP, setTotalRecordTP] = useState<number>(0);
  const [TotalRecordTC, setTotalRecordTC] = useState<number>(0);
  const [existingPublisherdata, setExistingPublisherdata] = useState<PublisherApiResponse>({
    publisher: [],
    whitelisted_publisher: []
  });
  const [existingCampaigndata, setExistingCampaigndata] = useState<string[]>(
    []
  );
  const [existingCountrydata, setExistingCountrydata] = useState<
    string[]
  >([]);
  const [ExistingEventTypedata, setExistingEventTypedata] = useState<
    string[]
  >([]);
  const [ExportcsvVTTrend, setExportcsvVTTrend] = useState(false);
  const [ExportcsvETTrend, setExportcsvETTrend] = useState(false);
  const [ExportcsvVT, setExportcsvVT] = useState(false);
  const [ExportcsvET, setExportcsvET] = useState(false);
  const [ExportcsvTP, setExportcsvTP] = useState(false);
  const [ExportcsvTC, setExportcsvTC] = useState(false);
  const [ExportcsvVP, setExportcsvVP] = useState(false);
  const [ExportcsvEP, setExportcsvEP] = useState(false);
  const exportCsvRef = useRef(false);
  const [selectedViewType, setSelectedViewType] = useState<"install" | "events">("install");
  const [loadedFilter, setLoadedFilter] = useState<any>({});
  const [query, setQuery] = useState({
    publishers: ["all"],
    campaigns: ["all"],
    country: ["all"],
  });
  const [selectedFrequency, setSelectedFrequency] = useState("Daily");
  const TRENDS_API_URL = "https://uat-api-dev.mfilterit.net/v1/app/install/trends";
  const frequencyMap: Record<string, string> = {
    Daily: "daily",
    Weekly: "weekly",
    Monthly: "monthly",
  };



    // Publishers Filter API
    const publishersFilterApi = useApiCall<PublisherApiResponse>({
      // url: process.env.NEXT_PUBLIC_WEB_PERF + Endpoint.PUBLISHERS,
      url:`https://uat-api-dev.mfilterit.net/v1/app/install/publisher`,
      method: "POST",
      params: {
        package_name: "com.myairtelapp",
        start_date: startDate,
        end_date: endDate,
      },
      onSuccess: (data) => {
        // Store the entire response structure
        if (data) {
          setExistingPublisherdata(data);
        } else {
          setExistingPublisherdata({ publisher: [], whitelisted_publisher: [] });
        }
      },
      onError: (error) => {
        // console.error("Publishers Filter Error:", error);
        setExistingPublisherdata({ publisher: [], whitelisted_publisher: [] });
      },
    });



   

  // Campaigns Filter API
  const campaignsFilterApi = useApiCall<FilterApiResponse>({
    // url: process.env.NEXT_PUBLIC_WEB_PERF + Endpoint.CAMPAIGNS,
    url:`https://uat-api-dev.mfilterit.net/v1/app/install/campaign`,
    method: "POST",
    params: {
      package_name: "com.myairtelapp",
      start_date: startDate,
      end_date: endDate,
    },
    onSuccess: (data) => {
      // Handle the response properly - it could be an array or an object with data property
      if (Array.isArray(data)) {
        setExistingCampaigndata(data);
      } else if (data && Array.isArray(data.data)) {
        setExistingCampaigndata(data.data);
      } else {
        setExistingCampaigndata([]);
      }
    },
    onError: (error) => {
      setExistingCampaigndata([]);
    },
  });
  const countryFilterApi = useApiCall<FilterApiResponse>({
    // url: process.env.NEXT_PUBLIC_WEB_PERF + Endpoint.COUNTRY,
    url:`https://uat-api-dev.mfilterit.net/v1/app/install/country`,
    method: "POST",
    params: {
      package_name: "com.myairtelapp",
      start_date: startDate,
      end_date: endDate,
    },
    onSuccess: (data) => {
      // Handle the country response properly - it's an array of country codes
      if (Array.isArray(data)) {
        setExistingCountrydata(data);
      } else if (data && Array.isArray(data.data)) {
        setExistingCountrydata(data.data);
      } else {
        setExistingCountrydata([]);
      }
    },
    onError: (error) => {
      // console.error("Country Filter Error:", error);
      setExistingCountrydata([]);
    },
  });

   console.log("existingPublisherdata", existingPublisherdata);

  const filter = React.useMemo(
    () => {
      const publishersFilter = {
        Publishers: {
          filters: Object.entries(existingPublisherdata).map(([group, publishers]) => ({
            label: group,
            checked: true,
            subItems: publishers.map(publisher => ({
              label: publisher,
              checked: query.publishers?.includes("all") ||
                query.publishers?.includes(publisher) ||
                !query.publishers
            }))
          })),
          is_select_all: !query.publishers ||
            query.publishers.includes("all") ||
            query.publishers?.length === Object.values(existingPublisherdata).flat().length,
          selected_count: query.publishers?.includes("all")
            ? Object.values(existingPublisherdata).flat().length
            : query.publishers?.length ?? Object.values(existingPublisherdata).flat().length,
          loading: false,
        }
      };
      const otherFilters = {
        Campaigns: {
          filters: existingCampaigndata?.map((campaign: string) => ({
            label: campaign,
            checked: query.campaigns?.includes("all") ||
              query.campaigns?.includes(campaign) ||
              !query.campaigns,
          })) || [],
          is_select_all: !query.campaigns ||
            query.campaigns.includes("all") ||
            query.campaigns?.length === existingCampaigndata?.length,
          selected_count: query.campaigns?.includes("all")
            ? existingCampaigndata?.length ?? 0
            : query.campaigns?.length ?? existingCampaigndata?.length ?? 0,
          loading: false,
        },
        "Country": {
          filters: existingCountrydata?.map((country: string) => ({
            label: country,
            checked: query.country?.includes("all") ||
              query.country?.includes(country) ||
              !query.country,
          })) || [],
          is_select_all: !query.country ||
            query.country.includes("all") ||
            query.country?.length === existingCountrydata?.length,
          selected_count: query.country?.includes("all")
            ? existingCountrydata?.length ?? 0
            : query.country?.length ?? existingCountrydata?.length ?? 0,
          loading: false,
        },
      };

      return { publishersFilter, otherFilters };
    },
    [
      existingPublisherdata,
      existingCampaigndata,
      existingCountrydata,
      query.publishers,
      query.campaigns,
      query.country,
    ]
  );

   //Filters
   const fetchPublisher = useCallback(() => { if (publishersFilterApi.type === "mutation") { publishersFilterApi.result.mutate({}) } }, [publishersFilterApi]);
   const fetchCampaign = useCallback(() => { if (campaignsFilterApi.type === "mutation") { campaignsFilterApi.result.mutate({}) } }, [campaignsFilterApi]);
   const fetchCountry = useCallback(() => { if (countryFilterApi.type === "mutation") { countryFilterApi.result.mutate({}) } }, [countryFilterApi]);
   const handleFilterChange = useCallback(
    async (newState: Record<string, any>) => {
      const publisherPayload = {
        publishers: newState.Publishers?.is_select_all
          ? ['all']
          : [
              ...(newState.Publishers?.filters?.publisher || []),
              ...(newState.Publishers?.filters?.whitelisted_publisher || [])
            ],
      };
      console.log(" publisher payload", publisherPayload);
      setQuery(prevQuery => ({
        ...prevQuery,
        ...publisherPayload
      }));

      const filtersChanged =
        !deepEqual(newState.Publishers?.filters || [], loadedFilter.Publishers?.filters || []) ||
        !deepEqual(newState.Campaigns?.filters || [], loadedFilter.Campaigns?.filters || []) ||
        !deepEqual(newState.Channels?.filters || [], loadedFilter.Channels?.filters || []) ||
        !deepEqual(newState['Country']?.filters || [], loadedFilter['Country']?.filters || []);

      if (filtersChanged) {
        setLoadedFilter(newState);
      }
    },
    [loadedFilter]
  );
  const handleFilterChangeOther = useCallback(
    async (newState1: Record<string, any>) => {

      const otherPayload = {
        campaigns: newState1.Campaigns?.is_select_all
          ? ['all']
          : newState1.Campaigns?.filters
            .filter((f: any) => f.checked)
            .map((f: any) => f.label),
        country: newState1['Country']?.is_select_all
          ? ['all']
          : newState1['Country']?.filters
            .filter((f: any) => f.checked)
            .map((f: any) => f.label),
      };
      console.log(" other payload", otherPayload);

      // Update the query with other payload
      setQuery(prevQuery => ({
        ...prevQuery,
        ...otherPayload
      }));

      const filtersChanged =
        !deepEqual(newState1.Campaigns?.filters || [], loadedFilter.Campaigns?.filters || []) ||
        !deepEqual(newState1['Country']?.filters || [], loadedFilter['Country']?.filters || []);

      if (filtersChanged) {
        setLoadedFilter((prevFilter: any) => ({
          ...prevFilter,
          ...newState1
        }));
      }
    },
    [loadedFilter]
  );

  const { result: apiResult, loading: loadingTrend } = useApiCall<any[]>({
    url: TRENDS_API_URL,
    method: "POST",
    manual: true,
    onSuccess: (response) => {
      let mappedData: any[] = [];
      if (selectedFrequency === "Monthly") {
        mappedData = response.map((item: any) => ({
          
          month: item.month,
          "Valid Count": item.total_count,
          "Invalid Count": item.fraud_count,
          "Invalid %": parseFloat(item.fraud_percentage.replace("%", "")),
        }));
      } else if (selectedFrequency === "Weekly") {
        mappedData = response.map((item: any) => ({
          month: item.week,
          "Valid Count": item.total_count,
          "Invalid Count": item.fraud_count,
          "Invalid %": parseFloat(item.fraud_percentage.replace("%", "")),
        }));
      } else if (selectedFrequency === "Daily") {
        mappedData = response.map((item: any) => ({
          month: item.date,
          "Valid Count": item.clean_count + item.fraud_count,
          "Invalid Count": item.fraud_count,
          "Invalid %": parseFloat(item.fraud_percentage.replace("%", "")),
        }));
      }
      setDwTrendChartData(mappedData);
    },
    onError: () => {
      setDwTrendChartData([]);
    },
  });
  function isMutation(obj: any): obj is { mutate: Function } {
    return obj && typeof obj.mutate === "function";
  }
  useEffect(() => {
    if (isMutation(apiResult)) {
      apiResult.mutate({
        start_date: startDate,
        end_date: endDate,
        package_name: 'com.myairtelapp',
        frequency: frequencyMap[selectedFrequency],
        publisher: query.publishers,
        campaign_id: query.campaigns,
        country: query.country,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFrequency, startDate, endDate, selectedPackage,query.publishers,query.campaigns,query.country]);
  const handleFrequencyChange = (value: string) => {
    setSelectedFrequency(value);
  };

  const handleExpand = (key: string) => {
    onExpand(key, cardRefs, expandedCard, setExpandedCard);
  };
  //color Api
  const { result: colorApi } = useApiCall<ConfigData>({
    url: process.env.NEXT_PUBLIC_WEB_PERF + Endpoint.COLOR_API,
    method: "GET",
    params: {},
    onSuccess: (data) => {
      console.log("color api is showing console");

      setColorConfig(data.ColorConfig);
    },
    onError: (error) => {
      // console.error("Colors Error:", error);
    },
  });

  useEffect(() => {
    if (colorApi.data?.ColorConfig) {
      const updatedColorConfig = {
        ...colorApi.data.ColorConfig,
        BehaviorFraud: {
          label: "Behavior Fraud",
          color: "#604652"
        }
      };
      setColorConfig(updatedColorConfig);
    }
  }, [colorApi.data]);

  const chartConfig = useMemo(() => {
    if (!colorConfig) return {};

    // Map colorConfig to chartConfig format
    const config: ChartConfig = {};
    for (const key in colorConfig) {
      if (colorConfig.hasOwnProperty(key)) {
        config[key] = {
          label: colorConfig[key].label,
          color: colorConfig[key].color,
        };
      }
    }
    return config;
  }, [colorConfig]);

  // Trigger API call for card values

  const { result: trafficountApi, loading: trafficountApiLoading } = useApiCall<TrafficData>({
    url: process.env.NEXT_PUBLIC_WEB_PERF + Endpoint.TRAFFIC_COUNT,
    method: "POST",
    params: {
      package_name: selectedPackage,
      start_date: startDate,
      end_date: endDate,
      publisher: query.publishers,
      campaign_id: query.campaigns,
      country: query.country,
    },
    onSuccess: (data) => {
      // console.log("Traffic Cards Success:", data);
    },
    onError: (error) => {
      // console.error("Traffic Cards Error:", error);
    },
  });

  const handleTypeChange = useCallback((value: string) => {
    setSelectedType(value as 'install' | 'event');
  }, []);

  const selectOptionsV = ["Daily", "Weekly", "Monthly", "Yearly"];

  const handleFrequencyChangeV = (value: string) => {
    // Convert frequency to the appropriate format
    const frequencyMap: { [key: string]: string } = {
      Daily: "date",
      Weekly: "week",
      Monthly: "month",
      Yearly: "year",
    };
    setSelectedFrequencyV(frequencyMap[value]);
  };
  const selectOptionsE = ["Daily", "Weekly", "Monthly",];

  const handleFrequencyChangeE = (value: string) => {
    // Convert frequency to the appropriate format
    const frequencyMap: { [key: string]: string } = {
      Daily: "date",
      Weekly: "week",
      Monthly: "month",
      Yearly: "year",
    };
    setSelectedFrequencyE(frequencyMap[value]);
  };

  //traffic  visit trend api
  const { result: trafficTrendVisitApi, loading: trafficTrendVisitApiLoading } = useApiCall<TrafficTrendResponse>({
    url: process.env.NEXT_PUBLIC_WEB_PERF + Endpoint.TRAFFIC_TRENDS,
    method: "POST",
    params: {
      package_name: selectedPackage,
      start_date: startDate,
      end_date: endDate,
      summary_type: "visit",
      frequency: selectedFrequencyV,
      publishers: query.publishers,
      campaign: query.campaigns,
      //event_type: query.event_type,
      export: ExportcsvVTTrend,

    },
    onSuccess: (data) => {
      if (ExportcsvVTTrend && typeof data === 'string') {
        const rows = data.split('\n');
        const datas = rows.slice(1)
          .filter((row: any) => row.trim()) // Remove empty rows
          .map((row: any) => {
            const values = row.split(',');
            return {
              month: values[0],
              invalid_count: values[1],
              valid_count: values[2],
              invalid_percent: values[3].replace(/b'|'|/g, ''),
            };
          });
        const exportheaders = ["Date/Month/Week", "Valid", "Invalid", "Invalid %"];
        const exportrows = datas.map((item: any) => [
          item.month,
          item.invalid_count,
          item.valid_count,
          `${item.invalid_percent}%`
        ]);
        handleExportData(exportheaders, exportrows, "VisitTrafficTrendData.csv");
        setExportcsvVTTrend(false);
        return;
      }
      if (
        Array.isArray(data)
      ) {
        setExistingVtrend([]);
        const updatedTrend = data.map((trendItem) => {
          let timePeriod = "";
          if (selectedFrequencyV === "month") {
            timePeriod = trendItem.month || "";
          } else if (selectedFrequencyV === "week") {
            timePeriod = trendItem.week || "";
          } else if (selectedFrequencyV === "date") {
            timePeriod = trendItem.date || "";
          } else if (selectedFrequencyV === "year") {
            timePeriod = trendItem.year || "";
          }

          return {
            month: timePeriod, // Dynamically set timePeriod based on frequency
            Invalid: trendItem.invalid_count,
            Valid: trendItem.valid_count,
            "Invalid %": parseFloat(trendItem.invalid_percent.replace("%", "")),
          }
        });

        setExistingVtrend([...updatedTrend]);

        // Define required keys and their fallback colors
        const requiredKeys = [
          { key: "Invalid", fallbackColor: "#FF0000" },
          { key: "Valid", fallbackColor: "#00A86B" },
          { key: "Invalid %", fallbackColor: "#b91c1c" }, // Use Invalid's color
        ];

        // Create chartConfig dynamically
        const chartConfig: ChartConfig = requiredKeys.reduce(
          (acc, { key, fallbackColor }) => {
            acc[key] = {
              label: key,
              color: fallbackColor,
              // colorConfig[key === "Invalid %" ? "Invalid" : key]?.fallbackColor, ||""

            };
            return acc;
          },
          {} as ChartConfig
        );
        setChartConfig(chartConfig);
        //}
      }
    },
    onError: (error) => {
      setExistingVtrend([]);
      // console.error("Traffic Trend Error:", error);
    },
  });

  //traffic  event trend api
  const { result: trafficTrendEventApi, loading: trafficTrendEventApiLoading } = useApiCall<TrafficTrendResponse>({
    url: 'https://uat-api-dev.mfilterit.net/v1/app/install/trends',
    method: "POST",
    params: {
      package_name:'com.myairtelapp', // publishers: 'com.myairtelapp',,
      start_date: startDate,
      end_date: endDate,
      
      frequency: "daily",
    
      // sub_publisher: query.sub_publishers,
      // campaign: query.campaigns,
      // channel: query.channels,
      // event_type: query.event_type,
      // export: ExportcsvETTrend,

    },
    onSuccess: (data) => {
      if (ExportcsvETTrend && typeof data === 'string') {

        const rows = data.split('\n');
        const datas = rows.slice(1)
          .filter((row: any) => row.trim()) // Remove empty rows
          .map((row: any) => {
            const values = row.split(',');
            return {
              month: values[0],
              invalid_count: values[1],
              valid_count: values[2],
              invalid_percent: values[3].replace(/b'|'|%/g, ''),
            };
          });
        const exportheaders = ["Date/Month/Week", "Valid", "Invalid", "Invalid %"];
        const exportrows = datas.map((item: any) => [
          item.month,
          item.invalid_count,
          item.valid_count,
          `${item.invalid_percent}%`
        ]);
        handleExportData(exportheaders, exportrows, "EventTrafficTrendData.csv");
        setExportcsvETTrend(false);
        return;
      }
      if (
        Array.isArray(data)
      ) {
        setExistingEtrend([]);
        const updatedTrend = data.map((trendItem) => {
          let timePeriod = "";
          if (selectedFrequencyE === "month") {
            timePeriod = trendItem.month || "";
          } else if (selectedFrequencyE === "week") {
            timePeriod = trendItem.week || "";
          } else if (selectedFrequencyE === "date") {
            timePeriod = trendItem.date || "";
          } else if (selectedFrequencyE === "year") {
            timePeriod = trendItem.year || "";
          }

          return {
            month: timePeriod, // Dynamically set timePeriod based on frequency
            Invalid: trendItem.invalid_count,
            Valid: trendItem.valid_count,
            "Invalid %": parseFloat(trendItem.invalid_percent.replace("%", "")),
          }
        });

        setExistingEtrend([...updatedTrend]);

        // Define required keys and their fallback colors
        const requiredKeys = [
          { key: "Invalid", fallbackColor: "#FF0000" },
          { key: "Valid", fallbackColor: "#00A86B" },
          { key: "Invalid %", fallbackColor: "#b91c1c" }, // Use Invalid's color
        ];

        // Create chartConfig dynamically
        const chartConfig: ChartConfig = requiredKeys.reduce(
          (acc, { key, fallbackColor }) => {
            acc[key] = {
              label: key,
              color: fallbackColor,
              // colorConfig[key === "Invalid %" ? "Invalid" : key]?.fallbackColor, ||""

            };
            return acc;
          },
          {} as ChartConfig
        );
        setChartConfig(chartConfig);
      }
    },
    onError: (error) => {
      setExistingEtrend([]);
      // console.error("Traffic Trend Error:", error);
    },
  });


  //fetch traffic trend api
  const fetchtrafficVisitTrend = useCallback(() => {
    if ('mutate' in trafficTrendVisitApi) {
      trafficTrendVisitApi.mutate({});
    }
  }, [trafficTrendVisitApi])
  //  fetch traffic count API
  const fetchTCData = useCallback(() => {
    if ('mutate' in trafficountApi) {
      trafficountApi.mutate({})
    }
  }, [trafficountApi]);

  const fetchCData = useCallback(() => { 
    if (colorApi && typeof colorApi === 'object' && 'refetch' in colorApi) { 
      colorApi.refetch(); 
    } 
  }, [colorApi]);

  const deepEqual = (arr1: any[], arr2: any[]) => {
    if (!Array.isArray(arr1) || !Array.isArray(arr2)) return false;
    if (arr1.length !== arr2.length) return false;
    return arr1.every((item, index) => item.checked === arr2[index].checked && item.label === arr2[index].label);
  };
 

  const fetchAllData = useCallback(() => {
  
    fetchCountry();
    fetchCampaign();
    fetchPublisher();


  }, []);

  // Separate effect for handling exports
  useEffect(() => {
    if (ExportcsvVTTrend) {
      fetchtrafficVisitTrend();
    }
  }, [ExportcsvVTTrend]);
  useEffect(() => {
    if (ExportcsvETTrend) {
      fetchtrafficEventTrend();
    }
  }, [ExportcsvETTrend]);
 
 


  useEffect(() => {
    if (selectedPackage) {
      fetchAllData(); // Call non-debounced APIs once on initial load
    }
  }, []);

  useEffect(() => {
    if (selectedPackage && startDate && endDate) {
      fetchAllData();
    }
  }, [selectedPackage, startDate, endDate]);

  
  useEffect(() => {
    if (searchTermP || limitps || currentPagep) {
      exportCsvRef.current = false;
      setExportcsvTP(false);
    }
  }, [searchTermP, limitps, currentPagep])

 
  useEffect(() => {
    if (selectedFrequencyV) {
      exportCsvRef.current = false;
      setExportcsvVTTrend(false);
      fetchtrafficVisitTrend();
    }
  }, [selectedFrequencyV]);

  // Helper to get card data based on selectedType
  const getCardData = () => {
    if (selectedType === 'install') {
      return cardData?.visits || {};
    } else {
      return cardData?.events || {};
    }
  };

  const handleDonutSegmentClick = (data: any) => {
    console.log("Clicked segment data:", data);

  };

  // Use unique variable names for the new Date Wise Trend card logic
  const [dwTrendSelectedFrequency, setDwTrendSelectedFrequency] = useState("Daily");
  const [dwTrendChartData, setDwTrendChartData] = useState<any[]>([]);
  const dwTrendSelectOptions = ["Daily", "Weekly", "Monthly"];
  const dwTrendChartConfig = {
    "Total Count": { label: "Valid Count", color: "#00A86B" },
    "Fraud Count": { label: "Invalid Count", color: "#FF0000" },
    "Fraud %": { label: "Invalid %", color: "#b91c1c" },
  };
  const DW_TRENDS_API_URL = `https://uat-api-dev.mfilterit.net/v1/app/${selectedType}/trends`;
  const dwTrendFrequencyMap: Record<string, string> = {
    Daily: "daily",
    Weekly: "weekly",
    Monthly: "monthly",
  };
  const { result: dwTrendApiResult, loading: dwTrendLoading } = useApiCall<any[]>({
    url: DW_TRENDS_API_URL,
    method: "POST",
    manual: true,
    onSuccess: (response) => {
      let mappedData: any[] = [];
      if (dwTrendSelectedFrequency === "Monthly") {
        mappedData = response.map((item: any) => ({
          month: item.month,
          "Total Count": item.total_count,
          "Fraud Count": item.fraud_count,
          "Fraud %": parseFloat(item.fraud_percentage.replace("%", "")),
        }));
      } else if (dwTrendSelectedFrequency === "Weekly") {
        mappedData = response.map((item: any) => ({
          month: item.week,
          "Total Count": item.total_count,
          "Fraud Count": item.fraud_count,
          "Fraud %": parseFloat(item.fraud_percentage.replace("%", "")),
        }));
      } else if (dwTrendSelectedFrequency === "Daily") {
        mappedData = response.map((item: any) => ({
          month: item.date,
          "Total Count": item.clean_count + item.fraud_count,
          "Fraud Count": item.fraud_count,
          "Fraud %": parseFloat(item.fraud_percentage.replace("%", "")),
        }));
      }
      setDwTrendChartData(mappedData);
    },
    onError: () => {
      setDwTrendChartData([]);
    },
  });
  useEffect(() => {
    if(isMutation(dwTrendApiResult)) {
      dwTrendApiResult.mutate({
        start_date: startDate,
        end_date: endDate,
        package_name: 'com.myairtelapp',
        frequency: dwTrendFrequencyMap[dwTrendSelectedFrequency],
      });
     }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dwTrendSelectedFrequency, startDate, endDate, selectedType]);
  const handleDwTrendFrequencyChange = (value: string) => {
    setDwTrendSelectedFrequency(value);
  };

  // Add state and API logic from reattribution/page.tsx to Dashboard component
  const [publisherVendorChartData, setPublisherVendorChartData] = useState<any[]>([]);
  const publisherVendorChartConfig = {
    "Clean Count": { label: "Valid Count", color: "#00A86B" },
    "Fraud Count": { label: "Invalid Count", color: "#FF0000" },
    "Fraud %": { label: "Invalid %", color: "#b91c1c" },
  };
  const [packageName] = useState("com.myairtelapp");
  const { result: publisherVendorApiResult, loading: publisherVendorLoading } = useApiCall<any[]>({
    url: `https://uat-api-dev.mfilterit.net/v1/app/${selectedType}/publisher_trends`,
    method: "POST",
    manual: true,
    onSuccess: (response) => {
      if (Array.isArray(response)) {
        const mapped = response.map((item: any) => {
          const isPublisher = selectedRadio === 'Publisher';
          const nameKey = isPublisher ? 'publisher_name' : 'agency_name';
          return {
            name: item[nameKey],
            "Clean Count": item.clean_count || 0,
            "Fraud Count": item.fraud_count || 0,
            "Fraud %": parseFloat((item.fraud_percentage || '').replace("%", "")),
          };
        });
        setPublisherVendorChartData(mapped);
      } else {
        setPublisherVendorChartData([]);
      }
    },
    onError: () => {
      setPublisherVendorChartData([]);
    },
  });
  useEffect(() => {
    if (isMutation(publisherVendorApiResult)) {
      publisherVendorApiResult.mutate({
        start_date: startDate,
        end_date: endDate,
        package_name: packageName,
        frequency: selectedRadio === 'Publisher' ? 'publisher' : 'agency',
        publishers: query.publishers,
        campaign: query.campaigns,
        country: query.country,
      });
    }
  }, [selectedRadio, startDate, endDate, packageName, selectedType,query.publishers,query.campaigns,query.country]);

  // Remove old card state and API logic for cards (cards, trafficountApi, etc.)
  // Add new card state and API logic from reattribution/page.tsx
  const [cardData, setCardData] = useState({
    total_traffic: 0,
    valid_traffic: 0,
    invalid_traffic: 0,
    valid_traffic_percent: "0%",
    invalid_traffic_percent: "0%",
  });

  const totalPercentageApi = useApiCall<any>({
    url: `https://uat-api-dev.mfilterit.net/v1/app/${selectedType}/total_percentage`,
    method: "POST",
    params: {
      start_date: startDate,
      end_date: endDate,
      package_name: "com.myairtelapp",
    },
    onSuccess: (data) => {
      setCardData({
        total_traffic: Number(data.Total_Installs?.count || 0),
        valid_traffic: Number(data.Valid_Installs?.count || 0),
        invalid_traffic: Number(data.Invalid_Installs?.count || 0),
        valid_traffic_percent: data.Valid_Installs?.percentage || "0%",
        invalid_traffic_percent: data.Invalid_Installs?.percentage || "0%",
      });
    },
    onError: () => {
      setCardData({
        total_traffic: 0,
        valid_traffic: 0,
        invalid_traffic: 0,
        valid_traffic_percent: "0%",
        invalid_traffic_percent: "0%",
      });
    },
  });

  useEffect(() => {
    if (totalPercentageApi.type === "mutation" && typeof (totalPercentageApi as any)["trigger"] === "function") {
      (totalPercentageApi as any)["trigger"]();
    }
  }, [startDate, endDate, selectedType]);

  // Split Of Sources state
  const [splitOfSourcesChartData, setSplitOfSourcesChartData] = useState<any[]>([]);
  const [splitOfSourcesChartConfig, setSplitOfSourcesChartConfig] = useState<Record<string, { label: string; color: string }>>({});
  // Split Of Sources API call (dynamic for install/event)
  const splitOfSourcesApiCall = useApiCall<any[]>({
    url: `https://uat-api-dev.mfilterit.net/v1/app/${selectedType}/source_split`,
    method: "POST",
    params: {
      start_date: startDate,
      end_date: endDate,
      package_name: "com.myairtelapp",
      publisher: query.publishers,
      campaign_id: query.campaigns,
      country: query.country,
    },
    onSuccess: (data) => {
      if (Array.isArray(data)) {
        const labelColorMap: Record<string, string> = {};
        let colorIndex = 0;
        const mapped = data.map((item) => {
          const label = item.source_type;
          if (!labelColorMap[label]) {
            labelColorMap[label] = COLOR_PALETTE[colorIndex % COLOR_PALETTE.length];
            colorIndex++;
          }
          const visit = item.total_count;
          const percentage = item[getPercentageKey(label)] || "";
          const fill = labelColorMap[label];
          return { label, visit, percentage, fill };
        });
        setSplitOfSourcesChartData(mapped);
        const config: Record<string, { label: string; color: string }> = {};
        mapped.forEach((item: { label: string; visit: number; percentage: string; fill: string }) => {
          config[item.label] = { label: item.label, color: item.fill };
        });
        setSplitOfSourcesChartConfig(config);
      }
    },
    onError: () => {
      setSplitOfSourcesChartData([]);
      setSplitOfSourcesChartConfig({});
    },
  });
  // Trigger Split Of Sources API call on type/date change
  useEffect(() => {
    if (splitOfSourcesApiCall && splitOfSourcesApiCall.type === "mutation" && typeof (splitOfSourcesApiCall as any)["trigger"] === "function") {
      (splitOfSourcesApiCall as any)["trigger"]();
    }
  }, [startDate, endDate, selectedType,query.publishers,query.campaigns,query.country]);

  

  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Filters Row + Toggle */}
      <div className="sticky top-0 z-50 flex   items-center justify-between  rounded-md bg-background px-5 py-2">
       <div className="flex flex-wrap items-center gap-4">
        <Filter 
          filter={filter.publishersFilter} 
          onChange={handleFilterChange} 
          grouped={true}
          publisherGroups={existingPublisherdata}
        />
        {/* Other Filters */}
        <Filter 
          filter={filter.otherFilters} 
          onChange={handleFilterChangeOther} 
          grouped={false} 
        />
       </div>
       <div>
       <ToggleButton
          options={[{label:"Install",value:"install"},{label:"Event",value:"event"}]}
          selectedValue={selectedType}
          onChange={(value) => setSelectedType(value as "install" | "event")}
        />
       </div>
    
      </div>
      {/* <div className="sticky top-0 z-50 sm:w-full flex flex-wrap items-center justify-between gap-4 rounded-md bg-background px-5 py-2">
        <div className="flex flex-wrap items-center gap-4">
        </div>
        <div className="flex items-center">
          <div
            className="relative inline-flex h-8 w-[180px] items-center rounded-full border border-muted-foreground bg-background p-1 cursor-pointer"
            onClick={() => setSelectedType(selectedType === 'install' ? 'event' : 'install')}
          >
            <div
              className={`absolute h-6 w-[85px] rounded-full transition-all duration-200 ease-in-out ${selectedType === 'install'
                ? 'left-1 bg-primary'
                : 'left-[92px] bg-primary'
                }`}
            />
            <span
              className={`relative z-10 flex h-7 w-[85px] items-center justify-center text-sm font-medium transition-colors ${selectedType === 'install' ? 'text-white' : 'text-foreground'
                }`}
            >
              Install
            </span>
            <span
              className={`relative z-10 flex h-7 w-[85px] items-center justify-center text-sm font-medium transition-colors ${selectedType === 'event' ? 'text-white' : 'text-foreground'
                }`}
            >
              Events
            </span>
          </div>
        </div>
      </div> */}

      {/* First Row: Three Cards */}
      <StatsCards cardData={cardData} selectedType={selectedType}  isLoading={totalPercentageApi.loading} />

      {/* Second Row: Donut Chart and Bar Chart */}
      {/* <div className="grid grid-cols-1 md:grid-cols-2 w-full gap-2"> */}
      <div className=" grid grid-cols-1 lg:grid-cols-3 md:grid-cols-3  sm:grid-cols-1 w-full gap-2 min-h-[140px]">
        {/* Split Of Sources Card (replaces old DonutChart) */}
      
          <Card className="w-full shadow-md rounded-none bg-white gap-2 dark:bg-card dark:text-white text-header h-full">
            <CardContent className="w-full min-h-[300px]">
              <DonutChart
                chartData={splitOfSourcesChartData}
                chartConfig={splitOfSourcesChartConfig}
                title="Split Of Sources"
                onExpand={() => {}}
                dataKey="visit"
                nameKey="label"
                isLoading={splitOfSourcesApiCall.loading}
                isView={true}
                direction="flex-col"
                isdonut={false}
                marginTop="mt-0"
                position="items-start"
                isPercentage={false}
                isPercentageValue={true}
                istotalvistors={false}
              />
            </CardContent>
          </Card>

          <Card
            ref={(el) => (cardRefs.current["date_wise_trend"] = el!)}
            className="w-full shadow-md rounded-lg dark:bg-card h-[320px] col-span-2"
          >
            <CardTitle className="p-2">
              <HeaderRow
                title="Date Wise Trend"
                isSelect={true}
                selectoptions={dwTrendSelectOptions}
                selectedFrequency={dwTrendSelectedFrequency}
                handleFrequencyChange={handleDwTrendFrequencyChange}
                placeholder="Daily"
              />
            </CardTitle>
            <CardContent className="w-full h-full overflow-y-auto scrollbar">
              <div className="w-full overflow-x-auto scrollbar h-full">
                <StackedBarWithLine1
                  chartData={dwTrendChartData}
                  chartConfig={dwTrendChartConfig}
                  isHorizontal={false}
                  isLegend={true}
                  isLoading={dwTrendLoading}
                  selectoptions={dwTrendSelectOptions}
                  selectedFrequency={dwTrendSelectedFrequency}
                  handleFrequencyChange={handleDwTrendFrequencyChange}
                  xAxisConfig={{
                    dataKey: "month",
                    tickLine: false,
                    tickMargin: 10,
                    axisLine: false,
                    tickFormatter: (value: string) => value,
                    textAnchor: "middle",
                    dy: 10,
                  }}
                  YAxis1={{
                    yAxisId: "left",
                    orientation: "left",
                    stroke: "hsl(var(--chart-1))",
                  }}
                  YAxis2={{
                    yAxisId: "right",
                    orientation: "right",
                    stroke: "hsl(var(--chart-3))",
                  }}
                  onExpand={() => {}}
                />
              </div>
            </CardContent>
          </Card>
      </div>

      {/* Third Row: Publisher/Vendor Wise Trend (Replaced with logic from reattribution/page.tsx) */}
      <div className="w-full p-0">
        <Card className="w-full shadow-md rounded-lg dark:bg-card h-[320px]">
          <CardTitle className="p-2">
            <HeaderRow
              title={`${selectedRadio === 'Publisher' ? 'Publisher Wise Trend' : 'Agency Wise Trend'}`}
              isRadioButton={true}
              isSelect={false}
              visitEventOptions={[
                { value: 'Publisher', label: 'Publisher' },
                { value: 'Vendor', label: 'Agency' },
              ]}
              selectedType={selectedRadio}
              handleTypeChange={setSelectedRadio}
            />
          </CardTitle>
          <CardContent className="w-full h-full overflow-y-auto scrollbar">
            <div className="w-full overflow-x-auto scrollbar h-full">
              <StackedBarWithLine1
                chartData={publisherVendorChartData}
                chartConfig={publisherVendorChartConfig}
                isHorizontal={false}
                isLegend={true}
                isLoading={publisherVendorLoading}
                xAxisConfig={{
                  dataKey: "name",
                  tickLine: false,
                  tickMargin: 10,
                  axisLine: false,
                  tickFormatter: (value: string) => value,
                  textAnchor: "middle",
                  dy: 10,
                }}
                YAxis1={{
                  yAxisId: "left",
                  orientation: "left",
                  stroke: "hsl(var(--chart-1))",
                }}
                YAxis2={{
                  yAxisId: "right",
                  orientation: "right",
                  stroke: "hsl(var(--chart-3))",
                }}
                onExpand={() => {}}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Analysis_insights selectedViewType={selectedType === 'event' ? 'events' : 'install'} setSelectedViewType={(val) => setSelectedType(val === 'events' ? 'event' : 'install')} />

      <Publisher  publisherfilter={query.publishers} campaignfilter={query.campaigns} countryfilter={query.country}/>
    </div>
  );
};

export default Dashboard;




// validation insight 


interface FilterItem {
  label: string;
  checked: boolean;
}

interface FilterState {
  filters: FilterItem[];
  is_select_all: boolean;
  selected_count: number;
  loading: boolean;
}


interface ChartConfig {
  [key: string]: {
      label: string;
      color: string;
  };
}
interface ColumnUser {
  title: string,
  key: keyof UserData,
}
interface UserData {
  device_signature: string;
  publisher_name: string;
  sub_publisher_name: string;
  visit: number;
}
interface Repeatuser {
  device_repetition_percentage: string;
  data: UserData[];
  total_records: number;
  page_number: number;
  limit: number;
  total_pages: number;
  search_term: string;
}

//SuspiciousB
interface Botuser {
  label: string;
  visit: number;
  percentage: number;
  fill: string;
  [key: string]: string | number;
}

const chartConfigPiechart: ChartConfig = {

  desktop: {
      label: "Desktop",
      color: "#e76e50",
  },
  mobile: {
      label: "Mobile",
      color: "#2a9d90",
  },
  bot: {
      label: "Bot",
      color: "#a8a032"
  }
} satisfies ChartConfig


const chartConfigIpReport: ChartConfig = {
  "Total Event": {
      label: "Total Event",
      color: "#274754",
  },
  "Total Visit": {
      label: "Total Visit",
      color: "#e8c468",
  },
}


//Invalid GEO
interface GeoData {
  label: string;
  "Fraud %": number;
  "Fraud Count": number;
  fill: string;
  [key: string]: string | number;
}

interface ChartDataItem {
  label: string;
  standard: number;
  demandgen: number;
  [key: string]: string | number;
}


const chartConfigWindow = {
  desktop: {
      label: "Desktop",
      color: "#e76e50",
  },
  mobile: {
      label: "Mobile",
      color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

const yAxisConfig = {
  dataKey: "label", // Assuming you want to use 'label' as the key for the Y-Axis

};
const xAxisConfigstack = {

  isPercentage: false,

};


// Add FraudDataVisitEvent interface
interface FraudDataVisitEvent {
  fraud_sub_category: string;
  total_count: number;
  percentage: string;
}

// Add colorConfig for event traffic
const colorConfig: ChartConfig = {
  "VPN": {
      label: "VPN",
      color: "#d97706"
  },
  "Proxy": {
      label: "Proxy",
      color: "#0ea5e9"
  },
  "DataCenter": {
      label: "Data Center",
      color: "#84cc16"
  },
  "Residential": {
      label: "Residential",
      color: "#0d9488"
  },
  "Mobile": {
      label: "Mobile",
      color: "#9333ea"
  },
  "Unknown": {
      label: "Unknown",
      color: "#ef4444"
  }
};

// Add chartConfig for event traffic
const chartConfig = {
  visit: {
      label: "Visit",
      color: "#8b5cf6"
  }
};

// Add hardcoded data for Event Traffic
const mockEventTrafficData = [
  {
      fraud_sub_category: "VPN",
      total_count: 150,
      percentage: "25%"
  },
  {
      fraud_sub_category: "Proxy",
      total_count: 120,
      percentage: "20%"
  },
  {
      fraud_sub_category: "DataCenter",
      total_count: 90,
      percentage: "15%"
  },
  {
      fraud_sub_category: "Residential",
      total_count: 90,
      percentage: "15%"
  },
  {
      fraud_sub_category: "Mobile",
      total_count: 90,
      percentage: "15%"
  },
  {
      fraud_sub_category: "Unknown",
      total_count: 60,
      percentage: "10%"
  }
];

// Add this interface after the other interfaces
interface IncentSample {
  date: string;
  publisher: string;
  subPublisher: string;
  incentWall: string;
  trackingUrl: string;
  screenshot: {
      time: string;
      batteryLevel: string;
      appName: string;
      appDescription: string;
      features: string[];
  };
}

// Add this component before the Analysis_insights component
const IncentSampleCard: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  // Separate screenshot if present
  const { screenshot, ...otherData } = data;
  return (
      <Card className='w-full h-[290px] overflow-hidden border'>

          <CardContent className='p-4 '>
              <div className="flex h-full w-full justify-between">
                  {/* Left side - Dynamic Details */}
                  <div className='w-1/2 space-y-4'>
                      {Object.entries(otherData).map(([key, value]) => {
                          if ((key === 'Target URL' || key === 'targetUrl' || key === 'trackingUrl') && typeof value === 'string') {
                              const display = value.length > 30 ? value.slice(0, 30) + '...' : value;
                              return (
                                  <div key={key} className='flex flex-col gap-1 text-sm'>
                                      <div className='flex items-center gap-2'>
                                          <span className='w-2 h-2 bg-black rounded-full'></span>
                                          <span className='text-sm font-semibold'>Target Url:</span>
                                      </div>
                                      <a
                                          href={value}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className='text-blue-600 hover:text-blue-800 truncate max-w-[200px] text-sm ml-5'
                                          title={value}
                                      >
                                          {display}
                                      </a>
                                  </div>
                              );
                          }
                          if (key === 'screenshot') return null;
                          return (
                              <div key={key} className='flex items-center gap-2 text-sm'>
                                  <span className='w-2 h-2 bg-black rounded-full'></span>
                                  <span className='text-sm font-semibold'>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</span>
                                  <span className='text-xs'>{String(value)}</span>
                              </div>
                          );
                      })}
                  </div>

                  {/* Right side - Screenshot or Image if present */}
                  <div className='w-1/2 flex items-center justify-center'>
                      {data['Target URL'] || data['targetUrl'] ? (
                        <a href={data['Target URL'] || data['targetUrl']} target="_blank" rel="noopener noreferrer" className="block w-48 h-64">
                          <img
                            src={data['Target URL'] || data['targetUrl']}
                            alt="Incent Sample"
                            className="w-full h-full object-cover rounded-lg shadow-lg border"
                            style={{ background: '#eee' }}
                          />
                        </a>
                      ) : screenshot ? (
                          <div className='w-48 h-64 bg-gradient-to-b from-orange-400 to-orange-600 rounded-lg shadow-lg relative overflow-hidden'>
                              <div className='absolute inset-0 bg-gradient-to-b from-orange-400 to-orange-600'>
                                  <div className='h-6 bg-orange-500 flex items-center justify-between px-2 text-xs text-white'>
                                      <span>{screenshot.time}</span>
                                      <div className='flex items-center gap-1'>
                                          <span className='text-xs'>●●●●</span>
                                          <span className='text-xs'>{screenshot.batteryLevel}</span>
                                      </div>
                                  </div>
                                  <div className='p-4 text-white'>
                                      <div className='mb-4'>
                                          <div className='w-12 h-12 bg-red-600 rounded-lg mb-2'></div>
                                          <p className='text-sm font-medium'>{screenshot.appName}</p>
                                          <p className='text-xs opacity-75'>{screenshot.appDescription}</p>
                                      </div>
                                      <div className='space-y-3'>
                                          {Array.isArray(screenshot.features) && screenshot.features.map((feature: string, index: number) => (
                                              <div key={index} className='flex items-center gap-2'>
                                                  <div className='w-6 h-6 bg-yellow-400 rounded-full'></div>
                                                  <span className='text-xs'>{feature}</span>
                                              </div>
                                          ))}
                                      </div>
                                      <div className='absolute bottom-4 left-4 right-4'>
                                          <div className='bg-yellow-400 text-black text-center py-3 rounded-full font-medium'>
                                              Install
                                          </div>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      ) : (
                          <div className='w-48 h-64 flex items-center justify-center bg-gray-100 rounded-lg text-gray-400'>
                              No Screenshot
                          </div>
                      )}
                  </div>
              </div>
          </CardContent>
      </Card>
  );
};

// Add props:
interface AnalysisInsightsProps {
selectedViewType: "install" | "events";
setSelectedViewType: (type: "install" | "events") => void;
}

const Analysis_insights = ({ selectedViewType, setSelectedViewType }: AnalysisInsightsProps) => {
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const { startDate, endDate } = useDateRange();
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [existingPublisherdata, setExistingPublisherdata] = useState<string[]>([]);
  const [existingSubPublisherdata, setExistingSubPublisherdata] = useState<string[]>([]);
  const [ExistingEventTypedata, setExistingEventTypedata] = useState<string[]>([]);
  const [existingCampaigndata, setExistingCampaigndata] = useState<string[]>([]);
  const [existingChanneldata, setExistingChanneldata] = useState<string[]>([]);
  const [loadedFilter, setLoadedFilter] = useState<any>({});
  const { selectedPackage } = usePackage();
  const [repeatUser, setRepeatUser] = useState<UserData[]>([]);
  const [IPrepeat, setIPRepeat] = useState<IPData[]>([]);
  const [Serverfarm, setServerfarm] = useState<ServerData[]>([]);
  const [Botusers, setBotUser] = useState<Botuser[]>([]);
  const [VPNP, setVPNP] = useState<VPNData[]>([]);
  const [Invalidgeo, setInvalidgeo] = useState<GeoData[]>([]);
  const [Popunder, setPopunder] = useState<ChartDataItem[]>([]);
  const [ImpWindow, setImpWindow] = useState<WindowData[]>([]);
  const [currentPagep, setCurrentPagep] = useState(1);
  const [limitps, setLimitp] = useState(10);
  const [device_tyeI, setDevice_tyeI] = useState("desktop");
  const [device_tyeP, setDevice_tyeP] = useState("desktop");
  const [label_value, setlabel_value] = useState<string | null>(null);
  const [Repeatp, setRepeatp] = useState<string>("");
  const [Suspiciousp, setSuspiciousp] = useState<string>("");
  const [searchTermRU, setSearchTermRU] = useState("");
 
  const [TotalRecordRU, setTotalRecordRU] = useState<number>(0);
  const [ExportcsvRU, setExportcsvRU] = useState(false);
  const [ExportcsvSB, setExportcsvSB] = useState(false);
  const [ExportcsvIPRepeat, setExportcsvIPRepeat] = useState(false);
  const [ExportcsvSF, setExportcsvSF] = useState(false);
  const [ExportcsvVPN, setExportcsvVPN] = useState(false);
  const [ExportcsvIG, setExportcsvIG] = useState(false);
  const [ExportcsvPU, setExportcsvPU] = useState(false);
  const [ExportcsvIW, setExportcsvIW] = useState(false);
  const exportCsvRef = useRef(false);
  const [configInvalidGeo, setConfigInvalidGeo] = useState<ChartConfig>({});
  const [Existingevent, setExistingevent] = useState<any>([]);
  const [chartConfigEvent, setChartConfigEvent] = useState({});
  const [ExportcsvET, setExportcsvET] = useState(false);
  const [cards, setCards] = useState<any>(null);
  const [trafficountApiLoading, setTrafficountApiLoading] = useState(false);
  const [selectedRadio, setSelectedRadio] = useState<'Publisher' | 'Vendor'>('Publisher');
  const [query, setQuery] = useState({
      publishers: ["all"],
      campaigns: ["all"],
      country: ["all"],
  });
  const isInitialLoad = useRef(true);
  const isFetched = useRef(false); // Prevent multiple fetch calls
  const [searchTerm, setSearchTerm] = useState('');
  const [ExportcsvETTrend, setExportcsvETTrend] = useState(false);
  const [reattributionChartData, setReattributionChartData] = useState<any[]>([]);
  const [reattributionLoading, setReattributionLoading] = useState(false);
  // --- Add this for Incent Samples view switching ---
  const [selectedView, setSelectedView] = useState<'carousel' | 'table' | 'lineChart'>('carousel');
  
  const reattributionStackedBarConfig = {
    click_spam: {
      label: "Click Spam",
      color: "#8b5cf6",
    },
    fake_attribution: {
      label: "Fake Attribution",
      color: "#a855f7",
    },
    impression_spam: {
      label: "Impression Spam",
      color: "#c084fc",
    },
    fake_click: {
      label: "Fake Click",
      color: "#f59e42",
    },
  };

  // Add table columns definition
  const incentTableColumns = [
      { title: "Date", key: "date" },
      { title: "Publisher", key: "publisher" },
      { title: "Sub Publisher", key: "subPublisher" },
      { title: "Incent Wall", key: "incentWall" },
      { title: "Tracking URL", key: "trackingUrl" },
  ];

  // Add chart data for line chart
  const incentChartData = [
      { label: "01st April", standard: 4.5, demandgen: 3.2 },
      { label: "02nd April", standard: 3.8, demandgen: 2.9 },
      { label: "03rd April", standard: 4.2, demandgen: 3.5 },
      { label: "04th April", standard: 3.9, demandgen: 3.1 },
      { label: "05th April", standard: 3.5, demandgen: 2.8 },
  ];

  const incentChartConfig = {
      standard: {
          label: "Standard",
          color: "#2563eb", // blue-600
      },
      demandgen: {
          label: "Demand Gen",
          color: "#f97316", // orange-500
      },
  };

  // Add more sample data for the new charts - Updated to match image
  const incentSamples: IncentSample[] = [
      {
          date: "01st April",
          publisher: "a_admattic",
          subPublisher: "860_2279",
          incentWall: "Cash4Earn",
          trackingUrl: "https://gh0hi.app.link/X47iNmMkSKb?p=a_admattic&aid=&idfa=&-campaign=Airtel_Thanks&-click_id=67eb84538eafd0349f6613e&-secondary_publisher=860_2279",
          screenshot: {
              time: "9:41",
              batteryLevel: "100%",
              appName: "Airtel Thanks",
              appDescription: "Complement your lifestyle",
              features: [
                  "Recharge",
                  "After viewing ad, 1 GB and watch",
                  "Yours Hotstar Mobile subscription"
              ]
          }
      },
      {
          date: "02nd April",
          publisher: "b_admattic",
          subPublisher: "860_2280",
          incentWall: "Cash4Earn",
          trackingUrl: "https://gh0hi.app.link/X47iNmMkSKb?p=b_admattic&aid=&idfa=&-campaign=Airtel_Thanks&-click_id=67eb84538eafd0349f6613e&-secondary_publisher=860_2280",
          screenshot: {
              time: "9:41",
              batteryLevel: "100%",
              appName: "Airtel Thanks",
              appDescription: "Complement your lifestyle",
              features: [
                  "Recharge",
                  "After viewing ad, 1 GB and watch",
                  "Yours Hotstar Mobile subscription"
              ]
          }
      },
      {
          date: "03rd April",
          publisher: "c_admattic",
          subPublisher: "860_2281",
          incentWall: "Cash4Earn",
          trackingUrl: "https://gh0hi.app.link/X47iNmMkSKb?p=c_admattic&aid=&idfa=&-campaign=Airtel_Thanks&-click_id=67eb84538eafd0349f6613e&-secondary_publisher=860_2281",
          screenshot: {
              time: "9:41",
              batteryLevel: "100%",
              appName: "Airtel Thanks",
              appDescription: "Complement your lifestyle",
              features: [
                  "Recharge",
                  "After viewing ad, 1 GB and watch",
                  "Yours Hotstar Mobile subscription"
              ]
          }
      },
      {
          date: "04th April",
          publisher: "d_admattic",
          subPublisher: "860_2282",
          incentWall: "Cash4Earn",
          trackingUrl: "https://gh0hi.app.link/X47iNmMkSKb?p=d_admattic&aid=&idfa=&-campaign=Airtel_Thanks&-click_id=67eb84538eafd0349f6613e&-secondary_publisher=860_2282",
          screenshot: {
              time: "9:41",
              batteryLevel: "100%",
              appName: "Airtel Thanks",
              appDescription: "Complement your lifestyle",
              features: [
                  "Recharge",
                  "After viewing ad, 1 GB and watch",
                  "Yours Hotstar Mobile subscription"
              ]
          }
      },
      {
          date: "05th April",
          publisher: "e_admattic",
          subPublisher: "860_2283",
          incentWall: "Cash4Earn",
          trackingUrl: "https://gh0hi.app.link/X47iNmMkSKb?p=e_admattic&aid=&idfa=&-campaign=Airtel_Thanks&-click_id=67eb84538eafd0349f6613e&-secondary_publisher=860_2283",
          screenshot: {
              time: "9:41",
              batteryLevel: "100%",
              appName: "Airtel Thanks",
              appDescription: "Complement your lifestyle",
              features: [
                  "Recharge",
                  "After viewing ad, 1 GB and watch",
                  "Yours Hotstar Mobile subscription"
              ]
          }
      },
  {
      date: "06th April",
      publisher: "f_admattic",
      subPublisher: "860_2284",
      incentWall: "Cash4Earn",
      trackingUrl: "https://gh0hi.app.link/X47iNmMkSKb?p=f_admattic&aid=&idfa=&-campaign=Airtel_Thanks&-click_id=67eb84538eafd0349f6613e&-secondary_publisher=860_2284",
      screenshot: {
          time: "9:41",
          batteryLevel: "100%",
          appName: "Airtel Thanks",
          appDescription: "Complement your lifestyle",
          features: [
              "Recharge",
              "After viewing ad, 1 GB and watch",
              "Yours Hotstar Mobile subscription"
          ]
      }
  },
  {
      date: "07th April",
      publisher: "g_admattic",
      subPublisher: "860_2285",
      incentWall: "Cash4Earn",
      trackingUrl: "https://gh0hi.app.link/X47iNmMkSKb?p=g_admattic&aid=&idfa=&-campaign=Airtel_Thanks&-click_id=67eb84538eafd0349f6613e&-secondary_publisher=860_2285",
      screenshot: {
          time: "9:41",
          batteryLevel: "100%",
          appName: "Airtel Thanks",
          appDescription: "Complement your lifestyle",
          features: [
              "Recharge",
              "After viewing ad, 1 GB and watch",
              "Yours Hotstar Mobile subscription"
          ]
      }   
}
  ];

  const onExport = useCallback(
      async (s: string, title: string, key: string) => {
          const ref = cardRefs.current[key];
          if (!ref) return;

          switch (s) {
              case "png":
                  const screenshot = await domToImage.toPng(ref);
                  downloadURI(screenshot, title + ".png");
                  break;
              default:
          }
      },
      []
  );

  const handleExpand = (key: string) => {
      onExpand(key, cardRefs, expandedCard, setExpandedCard);
  };
  // Add new state for timeout


  const deepEqual = (arr1: any[], arr2: any[]) => {
      if (!Array.isArray(arr1) || !Array.isArray(arr2)) return false;
      if (arr1.length !== arr2.length) return false;

      return arr1.every((item, index) =>
          JSON.stringify(item) === JSON.stringify(arr2[index])
      );
  };


  //Repeated User
  const { result: RepeatedUser, loading: isLoadingRU } = useApiCall<Repeatuser | string>({
      url: process.env.NEXT_PUBLIC_WEB_PERF + Endpoint.REPEAT_USERS_TABLE,
      method: "POST",
      params: {
          package_name: selectedPackage,
          start_date: startDate,
          end_date: endDate,
          page: currentPagep,
          limit: limitps,
          search_term: searchTermRU,
          publishers: query.publishers,
          sub_publisher: query.sub_publishers,
          campaign: query.campaigns,
          channel: query.channels,
          // event_type: query.event_type,
          export: ExportcsvRU,
      },
      onSuccess: (response) => {

          if (ExportcsvRU && typeof response === 'string') {
              const rows = response.split('\n');
              const datas = rows.slice(1)
                  .filter((row: string) => row.trim()) // Remove empty rows
                  .map((row: string) => {
                      const values = row.split(',');
                      return {
                          device_signature: values[0],
                          publisher_name: values[1],
                          sub_publisher_name: values[2],
                          visit: values[3],
                      };
                  });
              const exportHeaders = ["Device Signature", "Publisher Name", " Sub Publisher Name", "Visit"];
              const exportRows = datas.map((item: any) => [
                  item.device_signature,
                  item.publisher_name,
                  item.sub_publisher_name,
                  item.visit
              ]);
              handleExportData(exportHeaders, exportRows, "RepeatUserData.csv");
              setExportcsvRU(false);
              return;
          }
          if (typeof response === 'object') {
              const data = response.data;
              if (Array.isArray(data)) {
                  setRepeatUser([]);
                  const updatedtop: UserData[] = data.map((topItem: any) => ({
                      device_signature: topItem.device_signature,
                      publisher_name: topItem.publisher_name,
                      sub_publisher_name: topItem.sub_publisher_name,
                      visit: topItem.visit,
                  }))

                  setRepeatUser([...updatedtop]);
                  setRepeatp(response.device_repetition_percentage ?? "0%")

              }
              setTotalRecordRU(response.total_pages);
          }
      },
      onError: (error) => {
          setRepeatUser([])
      },
  });

 
  const SELECT_ALL_LABELS = "All";
// ✅ Only recalculates if Serverfarm data changes


  const fetchRepeatUser = useCallback(() => {
      if ('mutate' in RepeatedUser) {
          RepeatedUser.mutate({});
      }
  }, [RepeatedUser]);

  // 2. Properly memoize the debounced version
  const debouncedFetchRepeatUser = useMemo(() => debounce(fetchRepeatUser, 200), [fetchRepeatUser]);



  // Debounced search handler
  const debouncedSearch = useCallback(
      debounce((term: string) => {
          setCurrentPagep(1); // Reset to first page on search
          setSearchTermRU(term);
      }, 1000), // 500ms delay
      []
  );


  // Effect for pagination and search in Repeat User table
  useEffect(() => {
      if (limitps || searchTermRU || currentPagep) {
          debouncedFetchRepeatUser(); // ✅ Flag Repeat User Table for update
      }
  }, [limitps, searchTermRU, currentPagep]);


  // Effect for device type change for Imperceptible Window
  useEffect(() => {
      if (device_tyeI) {
          setExportcsvIW(false);
      }
  }, [device_tyeI]);




 
  useEffect(() => {
      if (ExportcsvVPN) {
         
      }
  }, [ExportcsvVPN]);

  useEffect(() => {
      if (ExportcsvRU) {
          fetchRepeatUser();
      }
  }, [ExportcsvRU]);


  // Define fetchAllData function
  const fetchAllData = useCallback(() => {
      fetchRepeatUser();
  }, []);

  useEffect(() => {
      if (selectedPackage && startDate && endDate) {
          fetchAllData();
          isInitialLoad.current = false;
      }
  }, [selectedPackage, startDate, endDate]);

  // Effect for filter changes - matches overall-summary page
  useEffect(() => {
      if (selectedPackage && loadedFilter && Object.keys(loadedFilter).length > 0) {
          fetchAllData();
      }
  }, [ selectedPackage]);

  // Initialize the event data with mock data
  useEffect(() => {
      if (colorConfig) {
          const updatedTop = mockEventTrafficData.map((item) => {
              const categoryKey = item.fraud_sub_category;
              const normalizedKey = categoryKey.replace(/\s+/g, '');

              const matchingKey = Object.keys(colorConfig).find(
                  key => key.toLowerCase() === normalizedKey.toLowerCase()
              );

              const color = matchingKey ? colorConfig[matchingKey].color : "#000000";

              return {
                  label: item.fraud_sub_category,
                  visit: item.total_count,
                  percentage: item.percentage,
                  fill: color,
              };
          });

          setExistingevent(updatedTop);
          setChartConfigEvent(chartConfig);
      }
  }, [colorConfig]);


  // Helper to get card data based on selectedType
  const getCardData = () => {
      if (selectedViewType === 'install') {
          return [
              {
                  title: "Total Installs",
                  subtitle: "(Numbers)",
                  leftKey: "Visit :",
                  leftValue: cards?.visits?.total_traffic || "0",
                  colors: "#D49B54",
                  rightKey: "Event :",
                  rightValue: cards?.events?.total_traffic || "0",
                  backgroundColor: "dark:bg-card",
              },
              {
                  title: "Valid Installs",
                  subtitle: "Numbers | %",
                  leftKey: "Visit :",
                  leftValue: cards?.visits?.valid_traffic || "0",
                  leftpercentage: cards?.visits?.valid_traffic_percent || "0%",
                  percentage: `(${cards?.visits?.valid_traffic_percent || "0%"})`,
                  colors: "#00A86B",
                  rightKey: "Event :",
                  rightValue: cards?.events?.valid_traffic || "0",
                  percentage1: `(${cards?.events?.valid_traffic_percent || "0%"})`,
                  backgroundColor: "dark:bg-card",
              },
              {
                  title: "Invalid Installs",
                  subtitle: "Numbers | %",
                  leftKey: "Visit :",
                  leftValue: cards?.visits?.invalid_traffic || "0",
                  percentage: `(${cards?.visits?.invalid_traffic_percent || "0%"})`,
                  colors: "#FF0000",
                  rightKey: "Event :",
                  rightValue: cards?.events?.invalid_traffic || "0",
                  percentage1: `(${cards?.events?.invalid_traffic_percent || "0%"})`,
                  backgroundColor: "dark:bg-card",
              }
          ];
      } else {
          return [
              {
                  title: "Total Events",
                  subtitle: "(Numbers)",
                  leftKey: "Visit :",
                  leftValue: cards?.visits?.total_traffic || "0",
                  colors: "#D49B54",
                  rightKey: "Event :",
                  rightValue: cards?.events?.total_traffic || "0",
                  backgroundColor: "dark:bg-card",
              },
              {
                  title: "Valid Events",
                  subtitle: "Numbers | %",
                  leftKey: "Visit :",
                  leftValue: cards?.visits?.valid_traffic || "0",
                  leftpercentage: cards?.visits?.valid_traffic_percent || "0%",
                  percentage: `(${cards?.visits?.valid_traffic_percent || "0%"})`,
                  colors: "#00A86B",
                  rightKey: "Event :",
                  rightValue: cards?.events?.valid_traffic || "0",
                  percentage1: `(${cards?.events?.valid_traffic_percent || "0%"})`,
                  backgroundColor: "dark:bg-card",
              },
              {
                  title: "Invalid Events",
                  subtitle: "Numbers | %",
                  leftKey: "Visit :",
                  leftValue: cards?.visits?.invalid_traffic || "0",
                  percentage: `(${cards?.visits?.invalid_traffic_percent || "0%"})`,
                  colors: "#FF0000",
                  rightKey: "Event :",
                  rightValue: cards?.events?.invalid_traffic || "0",
                  percentage1: `(${cards?.events?.invalid_traffic_percent || "0%"})`,
                  backgroundColor: "dark:bg-card",
              }
          ];
      }
  };
  const cardData = getCardData();

const [onclickvalue,setonclickvalue]=useState("")

  const handleDonutSegmentClick = (data: any) => {
      setonclickvalue(data?.name)
  };


  const chartData = [
      { month: "January", desktop: 186, mobile: 80 },
      { month: "February", desktop: 305, mobile: 200 },
      { month: "March", desktop: 237, mobile: 120 },
      { month: "April", desktop: 73, mobile: 190 },
      { month: "May", desktop: 209, mobile: 130 },
      { month: "June", desktop: 214, mobile: 140 },
      { month: "January", desktop: 186, mobile: 80 },
      { month: "February", desktop: 305, mobile: 200 },
      { month: "March", desktop: 237, mobile: 120 },
      { month: "April", desktop: 73, mobile: 190 },
      { month: "May", desktop: 209, mobile: 130 },
      { month: "June", desktop: 214, mobile: 140 },
      { month: "January", desktop: 186, mobile: 80 },
      { month: "February", desktop: 305, mobile: 200 },
      { month: "March", desktop: 237, mobile: 120 },
      { month: "April", desktop: 73, mobile: 190 },
      { month: "May", desktop: 209, mobile: 130 },
      { month: "June", desktop: 214, mobile: 140 },

  ]

  const chartConfig = {
      desktop: {
          label: "Desktop",
          color: "#00028c",

      },
      mobile: {
          label: "Mobile",
          color: "#F87B1B",

      },
  }



  const [progressBarData, setProgressBarData] = useState<any[]>([]);
  const [progressBarLoading, setProgressBarLoading] = useState(false);

  useEffect(() => {
      const fetchProgressBarData = async () => {
          setProgressBarLoading(true);
          try {
              const apiType = selectedViewType === 'install' ? 'install' : 'event';
              const response = await fetch(`https://uat-api-dev.mfilterit.net/v1/app/${apiType}/sub_fraud_statistics`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                      start_date: startDate,
                      end_date: endDate,
                      package_name: 'com.myairtelapp',
                      category: onclickvalue ? `${onclickvalue}` : 'Click Fraud',
                      publisher: query.publishers,
                      campaign_id: query.campaigns,
                      country: query.country,
                      
                  }),
              });
              const data = await response.json();
              const arr = Array.isArray(data)
                  ? data
                  : (data && Array.isArray(data.data))
                      ? data.data
                      : [];
              setProgressBarData(arr.map((item: any) => ({
                  label: item.fraud_sub_category,
                  visit: item.sub_fraud_count,
                  percentage: item.sub_fraud_percentage,
                  fill: item.fill || '#a855f7',
              })));
          } catch (e) {
              setProgressBarData([]);
          }
          setProgressBarLoading(false);
      };
      if (startDate && endDate) fetchProgressBarData();
  }, [startDate, endDate, selectedViewType,query.publishers,query.campaigns,query.country,onclickvalue]);

  // Transform incentSamples for table view
  const tableData = incentSamples.map(sample => ({
      date: sample.date,
      publisher: sample.publisher,
      subPublisher: sample.subPublisher,
      incentWall: sample.incentWall,
      trackingUrl: sample.trackingUrl
  }));

  // Add this before the return statement
  const renderIncentSamplesView = () => {
      switch (selectedView) {
          case 'carousel':
              return (
                  <div className="w-full max-w-full overflow-hidden">
                      <div className="relative">
                          <Carousel
                              opts={{
                                  align: "start",
                                  loop: true,
                              }}
                              className="w-full"
                          >
                              <div className="flex items-center gap-4">
                                  <CarouselPrevious className="static" />
                                  <div className="flex-1 overflow-hidden">
                                      <CarouselContent>
                                          {incentSamples.map((sample: IncentSample, index: number) => (
                                              <CarouselItem key={index} className="basis-full md:basis-1/2">
                                                  <div className="w-full h-full p-2">
                                                      <IncentSampleCard data={sample} />
                                                  </div>
                                              </CarouselItem>
                                          ))}
                                      </CarouselContent>
                                  </div>
                                  <CarouselNext className="static" />
                              </div>
                          </Carousel>
                      </div>
                  </div>
              );
          case 'table':
              return (
                  <div className="w-full">
                      <ResizableTable
                          columns={incentTableColumns}
                          data={tableData}
                          headerColor="#DCDCDC"
                          height={400}
                          isSearchable={true}
                          isPaginated={true}
                        
                          isLoading={false}
                          setSearchTerm={setSearchTerm}
                          isUserTable={false}
                          isTableDownload={false}
                      />
                  </div>
              );
          case 'lineChart':
              return (
                  <div className="w-full ">
                      <DoubleLineChart
                          chartData={incentChartData}
                          chartConfig={incentChartConfig}
                          isRadioButton={false}
                          isLoading={false}
                          AxisLabel="Percentage"
                          selectoptions={["Desktop", "Mobile"]}
                          handleFrequencyChange={() => {}}
                          selectedFrequency="desktop"
                          isPercentage={true}
                          onExpand={() => {}}
                          // LinechartTitle="Incent Samples Trend"
                          showMenu={false}
                      />
                  </div>
              );
          default:
              return null;
      }
  };

  useEffect(() => {
    setReattributionLoading(true);
    const apiType = selectedViewType === 'install' ? 'install' : 'event';
    const typeValue = selectedRadio === 'Vendor' ? 'agency' : 'publisher';
    fetch(`https://uat-api-dev.mfilterit.net/v1/app/${apiType}/sub_fraud_publisher`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        start_date: startDate,
        end_date: endDate,
        package_name: 'com.myairtelapp',
        category: "Click Fraud",
        type: typeValue,
        publisher: query.publishers,
        campaign_id: query.campaigns,
        country: query.country,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        const arr = Array.isArray(data)
          ? data
          : (data && Array.isArray(data.data))
          ? data.data
          : [];
        setReattributionChartData(
          arr.map((item: any) => ({
            label: item.publisher_name,
            click_spam: item.click_spam,
            fake_attribution: item.fake_attribution,
            impression_spam: item.impression_spam,
            fake_click: item.fake_click,
          }))
        );
        setReattributionLoading(false);
      })
      .catch(() => {
        setReattributionChartData([]);
        setReattributionLoading(false);
      });
  }, [startDate, endDate, selectedViewType, selectedRadio,query.publishers,query.campaigns,query.country]);

  // --- Add at the top of Analysis_insights component state ---
  const [areaChartApiData, setAreaChartApiData] = useState<any[]>([]);
  const [areaChartLoading, setAreaChartLoading] = useState(false);
  const areaChartConfig = useMemo(() => ({
      click_spam: {
          label: "Click Spam",
          color: "#8b5cf6",
      },
      fake_attribution: {
          label: "Fake Attribution",
          color: "#a855f7",
      },
      fake_click: {
          label: "Fake Click",
          color: "#f59e42",
      },
      impression_spam: {
          label: "Impression Spam",
          color: "#c084fc",
      },
  }), []);
  // Use already declared startDate, endDate, selectedPackage
  const areaChartPayload = useMemo(() => ({
      start_date: startDate,
      end_date: endDate,
      package_name: "com.myairtelapp",
      category: "Click Fraud",
      frequency: "daily",
  }), [startDate, endDate]);

  // Dynamically set the endpoint based on selectedViewType
  const areaChartApiType = selectedViewType === 'install' ? 'install' : 'event';
  const areaChartUrl = `https://uat-api-dev.mfilterit.net/v1/app/${areaChartApiType}/sub_fraud_trends`;

  const { result: areaChartResult, loading: areaChartApiLoading } = useApiCall<any[]>({
      url: areaChartUrl,
      method: "POST",
      manual: true,
      onSuccess: (data) => {
          setAreaChartApiData(Array.isArray(data) ? data : []);
      },
      onError: () => {
          setAreaChartApiData([]);
      },
  });
  useEffect(() => {
      setAreaChartLoading(areaChartApiLoading);
      if (areaChartResult && "mutate" in areaChartResult) {
          areaChartResult.mutate(areaChartPayload);
      }
      // Only run when payload or view type changes
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [areaChartPayload, selectedViewType]);
  const areaChartData = useMemo(() => {
      if (!areaChartApiData) return [];
      return areaChartApiData.map((item: any) => ({
          month: item.date,
          click_spam: item.click_spam,
          fake_attribution: item.fake_attribution,
          fake_click: item.fake_click,
          impression_spam: item.impression_spam,
      }));
  }, [areaChartApiData]);


  // IncentSampleCard (reuse or define if not present)
  const IncentSampleCard: React.FC<{ data: Record<string, any> }> = ({ data }) => {
    const { screenshot, ...otherData } = data;
    return (
      <Card className="w-full h-[290px] overflow-hidden border">
        <CardContent className="p-4 ">
          <div className="flex h-full w-full justify-between">
            {/* Left side - Dynamic Details */}
            <div className="w-1/2 space-y-4">
              {Object.entries(otherData).map(([key, value]) => {
                if ((key === 'Target URL' || key === 'targetUrl' || key === 'trackingUrl') && typeof value === 'string') {
                  const display = value.length > 30 ? value.slice(0, 30) + '...' : value;
                  return (
                    <div key={key} className="flex flex-col gap-1 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-black rounded-full"></span>
                        <span className="text-sm font-semibold">Target Url:</span>
                      </div>
                      <a
                        href={value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 truncate max-w-[200px] text-sm ml-5"
                        title={value}
                      >
                        {display}
                      </a>
                    </div>
                  );
                }
                if (key === 'screenshot') return null;
                return (
                  <div key={key} className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 bg-black rounded-full"></span>
                    <span className="text-sm font-semibold">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</span>
                    <span className="text-xs">{String(value)}</span>
                  </div>
                );
              })}
            </div>
            {/* Right side - Screenshot or Image if present */}
            <div className="w-1/2 flex items-center justify-center">
              {data['Target URL'] || data['targetUrl'] ? (
                <a href={data['Target URL'] || data['targetUrl']} target="_blank" rel="noopener noreferrer" className="block w-48 h-64">
                  <img
                    src={data['Target URL'] || data['targetUrl']}
                    alt="Incent Sample"
                    className="w-full h-full object-cover rounded-lg shadow-lg border"
                    style={{ background: '#eee' }}
                  />
                </a>
              ) : screenshot ? (
                  <div className="w-48 h-64 bg-gradient-to-b from-orange-400 to-orange-600 rounded-lg shadow-lg relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-orange-400 to-orange-600">
                      <div className="h-6 bg-orange-500 flex items-center justify-between px-2 text-xs text-white">
                        <span>{screenshot.time}</span>
                        <div className="flex items-center gap-1">
                          <span className="text-xs">●●●●</span>
                          <span className="text-xs">{screenshot.batteryLevel}</span>
                        </div>
                      </div>
                      <div className="p-4 text-white">
                        <div className="mb-4">
                          <div className="w-12 h-12 bg-red-600 rounded-lg mb-2"></div>
                          <p className="text-sm font-medium">{screenshot.appName}</p>
                          <p className="text-xs opacity-75">{screenshot.appDescription}</p>
                        </div>
                        <div className="space-y-3">
                          {Array.isArray(screenshot.features) && screenshot.features.map((feature: string, index: number) => (
                            <div key={index} className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-yellow-400 rounded-full"></div>
                              <span className="text-xs">{feature}</span>
                            </div>
                          ))}
                        </div>
                        <div className="absolute bottom-4 left-4 right-4">
                          <div className="bg-yellow-400 text-black text-center py-3 rounded-full font-medium">
                            Install
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="w-48 h-64 flex items-center justify-center bg-gray-100 rounded-lg text-gray-400">
                    No Screenshot
                  </div>
                )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  // --- API endpoints ---
  const FRAUD_SUB_CATEGORY_API = 'https://uat-api-dev.mfilterit.net/v1/app/install/fraud_sub_category';
  const FRAUD_SUB_CATEGORY_DETAILS_API = 'https://uat-api-dev.mfilterit.net/v1/app/install/fraud_sub_category_details';

  // --- Default payload (make dynamic if possible) ---
  const DEFAULT_PAYLOAD = {
    start_date: startDate, // from parent state
    end_date: endDate,     // from parent state
    package_name: selectedPackage || 'com.myairtelapp',
    category: 'Click Fraud',
    publisher: query.publishers,
    campaign_id: query.campaigns,
    country: query.country,
  };

  // --- State for new row ---
  const { result: fraudSubCategoryApi, loading: fraudSubCategoryLoading } = useApiCall<any[]>({
    url: FRAUD_SUB_CATEGORY_API,
    method: 'POST',
    manual: true,
    onSuccess: () => {},
    onError: () => {},
    params: DEFAULT_PAYLOAD,
  });
  const { result: fraudSubCategoryDetailsApi, loading: fraudSubCategoryDetailsLoading } = useApiCall<any>({
    url: FRAUD_SUB_CATEGORY_DETAILS_API,
    method: 'POST',
    manual: true,
    onSuccess: () => {},
    onError: () => {},
  });
  const [fraudSubCategories, setFraudSubCategories] = useState<any[]>([]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<'carousel' | 'table' | 'lineChart'>('carousel');
  const [searchTermIncent, setSearchTermIncent] = useState('');
  const [tableDataIncent, setTableDataIncent] = useState<any[]>([]);
  const [chartDataIncent, setChartDataIncent] = useState<any[]>([]);
  const [chartConfigIncent, setChartConfigIncent] = useState<any>({});

  // Fetch API on mount
  useEffect(() => {
    if ('mutate' in fraudSubCategoryApi) {
      fraudSubCategoryApi.mutate(DEFAULT_PAYLOAD);
    }
  }, [startDate, endDate, selectedPackage,query.publishers,query.campaigns,query.country]);

  // Update state when API data changes
  useEffect(() => {
    if (fraudSubCategoryApi.data && Array.isArray(fraudSubCategoryApi.data)) {
      setFraudSubCategories(fraudSubCategoryApi.data);
      if (fraudSubCategoryApi.data.length > 0) {
        setSelectedKey(fraudSubCategoryApi.data[0].fraud_subcategory);
        setSelectedType(
          fraudSubCategoryApi.data[0].type === 'carousel'
            ? 'carousel'
            : fraudSubCategoryApi.data[0].type === 'table'
            ? 'table'
            : 'lineChart'
        );
      }
    }
  }, [fraudSubCategoryApi.data,query.publishers,query.campaigns,query.country]);

  // Fetch details API when selectedKey/type changes
  useEffect(() => {
    if ((selectedType === 'table' || selectedType === 'lineChart' || selectedType === 'carousel') && selectedKey && 'mutate' in fraudSubCategoryDetailsApi) {
      const payload = {
        ...DEFAULT_PAYLOAD,
        fraud_subcategory: selectedKey,
      };
      fraudSubCategoryDetailsApi.mutate(payload);
    }
  }, [selectedKey, selectedType, startDate, endDate, selectedPackage,query.publishers,query.campaigns,query.country]);

  // Map API data to table/chart
  useEffect(() => {
    if (fraudSubCategoryDetailsApi.data && Array.isArray(fraudSubCategoryDetailsApi.data)) {
      const outputType = fraudSubCategoryDetailsApi.data[0]?.outputType;
      if (selectedType === 'table' && outputType === 'table') {
        setTableDataIncent(fraudSubCategoryDetailsApi.data.map((item: any) => ({
          date: item['Date'] || '',
          publisher: item['Publisher Name'] || '',
          subPublisher: item['Sub Publisher Name'] || '',
          incentWall: item['Incent Wall'] || '',
        })));
      } else if (selectedType === 'lineChart' && outputType === 'graph') {
        const chartData = fraudSubCategoryDetailsApi.data.map((item: any) => ({
          label: item['Date'] || '',
          publisher: Number(item['Publisher']) || 0,
          subPublisher: Number(item['Sub Publisher']) || 0,
        }));
        const chartConfig = {
          publisher: { label: 'Publisher', color: '#2563eb' },
          subPublisher: { label: 'Sub Publisher', color: '#f97316' },
        };
        setChartDataIncent(chartData);
        setChartConfigIncent(chartConfig);
      } else {
        setTableDataIncent([]);
        setChartDataIncent([]);
      }
    }
  }, [fraudSubCategoryDetailsApi.data, selectedType,query.publishers,query.campaigns,query.country]);

  const handleKeySelect = (key: string) => {
    setSelectedKey(key);
    const found = fraudSubCategories.find((item) => item.fraud_subcategory === key);
    if (found) {
      setSelectedType(
        found.type === 'carousel'
          ? 'carousel'
          : found.type === 'table'
          ? 'table'
          : 'lineChart'
      );
    }
  };

  const renderIncentSamplesDynamicView = () => {
    switch (selectedType) {
      case 'carousel':
        const carouselData =
          fraudSubCategoryDetailsApi.data && Array.isArray(fraudSubCategoryDetailsApi.data) && fraudSubCategoryDetailsApi.data.length > 0
            ? fraudSubCategoryDetailsApi.data
            : [];
        return (
          <div className="w-full max-w-full overflow-hidden">
            <div className="relative">
              <Carousel opts={{ align: 'start', loop: true }} className="w-full">
                <div className="flex items-center gap-4">
                  <CarouselPrevious className="static" />
                  <div className="flex-1 overflow-hidden">
                    <CarouselContent>
                      {carouselData.map((sample: any, index: number) => (
                        <CarouselItem key={index} className="basis-full md:basis-1/2">
                          <div className="w-full h-full p-2">
                            <IncentSampleCard data={sample} />
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                  </div>
                  <CarouselNext className="static" />
                </div>
              </Carousel>
            </div>
          </div>
        );
      case 'table':
        return (
          <div className="w-full">
            <ResizableTable
              columns={[
                { title: 'Date', key: 'date' },
                { title: 'Publisher', key: 'publisher' },
                { title: 'Sub Publisher', key: 'subPublisher' },
                { title: 'Incent Wall', key: 'incentWall' },
              ]}
              data={tableDataIncent}
              headerColor="#DCDCDC"
              height={400}
              isSearchable={true}
              isPaginated={true}
              isDownload={true}
              isLoading={fraudSubCategoryDetailsLoading}
              setSearchTerm={setSearchTermIncent}
              isUserTable={false}
              isTableDownload={true}
            />
          </div>
        );
      case 'lineChart':
        return (
          <div className="w-full ">
            <DoubleLineChart
              chartData={chartDataIncent}
              chartConfig={chartConfigIncent}
              isRadioButton={false}
              isLoading={fraudSubCategoryDetailsLoading}
              AxisLabel="Percentage"
              selectoptions={["Desktop", "Mobile"]}
              handleFrequencyChange={() => {}}
              selectedFrequency="desktop"
              isPercentage={true}
              onExpand={() => {}}
              showMenu={false}
            />
          </div>
        );
      default:
        return null;
    }
  };

  // --- END REPLACEMENT ---

  const FRAUD_STATISTICS_API = "https://uat-api-dev.mfilterit.net/v1/app/install/fraud_statistics";

  // Place this above the Analysis_insights component or at the top of the file if not present
  const COLORS = [
    "#8b5cf6", "#a855f7", "#c084fc", "#f59e42", "#00A86B", "#FF0000", "#D49B54", "#2563eb", "#f97316", "#84cc16", "#0d9488", "#9333ea", "#ef4444", "#e76e50", "#2a9d90", "#a8a032", "#274754", "#e8c468", "#2dc048", "#d97706", "#0ea5e9", "#c2410c", "#f59e42", "#d8b4fe", "#e9d5ff", "#f3e8ff", "#a855f7", "#c084fc", "#f59e42", "#8b5cf6"
  ];

  // Inside the Analysis_insights component, before return:
  const [donutData, setDonutData] = useState<any[]>([]);
  const [donutConfig, setDonutConfig] = useState<any>({});
  const [fraudStatsLoading, setFraudStatsLoading] = useState(false);

  // API integration for donut chart (reattribution logic)
  useEffect(() => {
    const apiType = selectedViewType === 'install' ? 'install' : 'event';
    const FRAUD_STATISTICS_API = `https://uat-api-dev.mfilterit.net/v1/app/${apiType}/fraud_statistics`;
    const fetchFraudStats = async () => {
      setFraudStatsLoading(true);
      try {
        const response = await fetch(FRAUD_STATISTICS_API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            start_date: startDate,
            end_date: endDate,
            package_name: "com.myairtelapp",
            publisher: query.publishers,
            campaign_id: query.campaigns,
            country: query.country,
          }),
        });
        const data = await response.json();
        const arr = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
        const mapped = arr.map((item: any, idx: number) => ({
          label: item.fraud_category,
          visit: item.total_count,
          percentage: item.percentage,
          fill: COLORS[idx % COLORS.length],
        }));
        setDonutData(mapped);
        setDonutConfig({ visit: { label: "Count", color: COLORS[0] } });
      } catch (e) {
        setDonutData([]);
      }
      setFraudStatsLoading(false);
    };
    if (startDate && endDate) fetchFraudStats();
  }, [startDate, endDate, selectedViewType,query.publishers,query.campaigns,query.country]);

  return (
      <div className='flex flex-col gap-2 w-full overflow-x-hidden'>
        
          <div className='w-full  p-4 border-2 border-gray-200 rounded-md'>
              <div className="w-full">
                  <div className='w-full bg-gray-200 text-sub-header font-semibold text-center sm:text-body p-2'>
                      In-Depth Fraud Insights
                  </div>
                  <div className="w-full">
                      {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-1"> */}
                      <div className=" grid grid-cols-1 lg:grid-cols-3 md:grid-cols-3  sm:grid-cols-1 w-full gap-2 min-h-[140px]">
                         
                              <Card className="p-4 w-full h-[320px]">
                                <DonutChart
                                  chartData={donutData}
                                  chartConfig={donutConfig}
                                  onExport={() => {}}
                                  onExpand={() => {}}
                                  title="Fraud Categories"
                                  isLoading={fraudStatsLoading}
                                  dataKey="visit"
                                  nameKey="label"
                                  isView={true}
                                  direction="flex-col"
                                  isdonut={false}
                                  marginTop="mt-0"
                                  position="items-start"
                                  isPercentage={false}
                                  isPercentageValue={true}
                                  istotalvistors={false}
                                  handleExport={() => {}}
                                  onSegmentClick={handleDonutSegmentClick}
                                />
                              </Card>
                          
                          
                              <Card
                                  ref={(el) => { if (el) cardRefs.current["Invalid_geo"] = el; }}
                                  className='p-4 w-full h-[320px] overflow-hidden col-span-2'
                              >
                                  <div className="h-full">
                                      <ProgressBarCahrt1
                                          chartData={progressBarData}
                                          title="Fraud Sub Categories for Click Fraud"
                                          isLoading={progressBarLoading}
                                          onExport={() => onExport("png", "Invalid Geo", "Invalid_geo")}
                                          onExpand={() => handleExpand("Invalid_geo")}
                                      />
                                  </div>
                              </Card>
                          
                      </div>
                  </div>
              </div>

              {/* Second Row - Fraud Sub Categories For Click Fraud */}
              <div className="w-full mt-1">

                  <div className="w-full">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-1">
                          <div className="w-full">
                             <Card
                                  ref={(el) => { if (el) cardRefs.current["area_chart"] = el; }}
                                  className='p-4 w-full h-[420px] '
                              >
                                  <div className="h-full">
                                      {areaChartLoading ? (
                                          <div className="flex items-center justify-center h-full"></div>
                                      ) : (
                                          <ChartAreaGradient
                                              chartData={areaChartData}
                                              chartConfig={areaChartConfig}
                                              XaxisLine={true}
                                              Xdatakey="month"
                                              CartesianGridVertical={true}
                                              title="Date Wise Fraud Sub Categories For Click Fraud"
                                              onExport={() => onExport("png", "Area Chart", "area_chart")}
                                              onExpand={() => handleExpand("area_chart")}
                                          />
                                      )}
                                  </div>
                              </Card>
                          </div>
                          <div className="w-full">
                              <Card
                                  ref={(el) => { if (el) cardRefs.current["date_wise_trend"] = el; }}
                                  className="p-4 w-full h-[420px] overflow-hidden"
                              >
                                  <CardTitle className="p-2">
                                      <HeaderRow
                                          handleExport={() => {}}
                                          onExpand={() => handleExpand("date_wise_trend")}
                                          title={
                                              selectedRadio === 'Publisher'
                                                  ? 'Publisher Wise Fraud Sub Categories For Click Fraud '
                                                  : 'Agency Wise Fraud Sub Categories For Click Fraud Trend'
                                          }
                                          isRadioButton={true}
                                          
                                          visitEventOptions={[
                                              { value: 'Publisher', label: 'Publisher' },
                                              { value: 'Vendor', label: 'Agency' },
                                          ]}
                                          isSelect={true}
                                          selectedType={selectedRadio}
                                          handleTypeChange={(value) => setSelectedRadio(value as 'Publisher' | 'Vendor')}
                                      />
                                  </CardTitle>
                                  <div className="flex flex-col h-[calc(100%-48px)] overflow-hidden">
                                      <div className="h-full overflow-hidden">
                                          <StackedBarChart
                                              chartData={reattributionChartData}
                                              chartConfig={reattributionStackedBarConfig}
                                              xAxis={{ dataKey: 'label', title: 'Publisher' }}
                                              onExport={() => {}}
                                              onExpand={() => {}}
                                              isLoading={reattributionLoading}
                                              isHorizontal={true}
                                              isInformCard={false}
                                              layoutDirection="flex-col"
                                              isLegend={true}
                                              ischangeLegend={true}
                                              isCartesian={true}
                                              yAxis={{ dataKey: "label" }}
                                              AxisLabel="Count"
                                              handleExport={() => { }}
                                              showMenu={false}
                                          />
                                      </div>
                                  </div>
                              </Card>
                          </div>
                      </div>
                  </div>
              </div>
          </div>


          {/* Third Row - Incent Samples (Dynamic) */}
          <div className="w-full">
            <div className="w-full bg-gray-200 text-sub-header font-semibold text-center sm:text-body p-2 flex justify-between items-center">
              <span className="flex-1 text-center">Incent Samples</span>
              <span className="flex-none">
                <select
                  value={selectedKey || ''}
                  onChange={e => {
                    const key = e.target.value;
                    handleKeySelect(key);
                  }}
                  className="bg-white border border-gray-300 rounded px-3 py-1 text-sm min-w-[180px] ml-2"
                >
                  {fraudSubCategories.map((item) => (
                    <option key={item.fraud_subcategory} value={item.fraud_subcategory}>
                      {item.fraud_subcategory}
                    </option>
                  ))}
                </select>
              </span>
            </div>
            <div className="w-full">
              {renderIncentSamplesDynamicView()}
            </div>
          </div>

      </div>
  );
}