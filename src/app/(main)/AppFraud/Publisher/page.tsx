"use client";
import React, { useState, useEffect } from "react";
import ResizableTable from "@/components/mf/ReportingToolTable";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import DoubleLineChart from "@/components/mf/charts/DoubleLineChart";
import { Card } from "@/components/ui/card";
import { useApiCall } from "@/app/(main)/webfraud/queries/api_base";
import Endpoint from "@/app/(main)/webfraud/common/endpoint";
import { MFDateRangePicker } from "@/components/mf/MFDateRangePicker";

import { Filter } from "@/components/mf/Filters/Filter"
import { FilterState } from "@/components/mf/Filters/FilterPill"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface Column {
  key: string;
  title: string;
  render?: (item: any) => React.ReactNode;
}

interface PopDataItem {
  device_type: string;
  screen_resolution: string;
  pop_under_percentage: number | string;
}

interface PopResponse {
  standard: PopDataItem[];
  demandgen: PopDataItem[];
  pop_under_percentage: {
    pop_under_percentage: string;
  };
}

interface ChartDataItem {
  label: string;
  standard: number;
  demandgen: number;
  [key: string]: string | number;
}

// Add new interface for event type data
interface EventTypeDataItem {
  label: string;
  standard: number;
  demandgen: number;
  [key: string]: string | number;
}

const COLUMN_STORAGE_KEY = "publisher_table_columns";

// Chart configurations for different views
const installChartConfig = {
  standard: {
    label: "Standard",
    color: "#2563eb", // blue-600
  },
  demandgen: {
    label: "Demand Gen",
    color: "#f97316", // orange-500
  },
};

const eventChartConfig = {
  standard: {
    label: "Organic",
    color: "#22c55e", // green-500
  },
  demandgen: {
    label: "Paid",
    color: "#8b5cf6", // violet-500
  },
};

const INSTALL_API_URL = "https://uat-api-dev.mfilterit.net/v1/app/event/conversion_event"; // Change as needed
const EVENT_API_URL = "https://uat-api-dev.mfilterit.net/v1/app/event/conversion_event"; // Change as needed

export default function Publisher({publisherfilter,campaignfilter,countryfilter}:{publisherfilter:string[],campaignfilter:string[],countryfilter:string[]}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPublisher, setSelectedPublisher] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deviceType, setDeviceType] = useState("desktop");
  const [popUnderData, setPopUnderData] = useState<ChartDataItem[]>([]);
  const [popPercentage, setPopPercentage] = useState("0%");
  const [selectedView, setSelectedView] = useState<'install' | 'event'>('install');
  const [eventFilter, setEventFilter] = useState<{ [key: string]: FilterState }>({
    eventType: {
      filters: [
        { label: "Click", checked: false },
        { label: "Impression", checked: false },
        { label: "Conversion", checked: false },
        { label: "Install", checked: false }
      ],
      is_select_all: false,
      selected_count: 0
    }
  });
  const [selectedExport, setSelectedExport] = useState("");
  const [tableColumns, setTableColumns] = useState<Column[]>([]);
  const [tableData, setTableData] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [installChartData, setInstallChartData] = useState<ChartDataItem[]>([]);
  const [eventChartData, setEventChartData] = useState<ChartDataItem[]>([]);
  const [installChartLoading, setInstallChartLoading] = useState(false);
  const [eventChartLoading, setEventChartLoading] = useState(false);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: "2025-06-10",
    end: "2025-06-10",
  });
  const [selectedEventType, setSelectedEventType] = useState("COMPLETE_REGISTRATION");

  // API call for publisher summary
  const { result: publisherSummaryApi, loading: isLoadingPublisherSummary } = useApiCall<any>({
    url: "https://uat-api-dev.mfilterit.net/v1/app/install/publisher_summery",
    method: "POST",
    manual: true,
    onSuccess: (response) => {
      if (response && Array.isArray(response.data)) {
        setTableData(response.data);
        setTotalPages(response.Total_pages || 1);
        setTotalRecords(response.Total_records || 0);
      } else {
        setTableData([]);
        setTotalPages(1);
        setTotalRecords(0);
      }
    },
    onError: (error) => {
      setTableData([]);
      setTotalPages(1);
      setTotalRecords(0);
    },
  });

  // API call for install conversion chart
  const { result: installChartApi } = useApiCall<any>({
    url: INSTALL_API_URL,
    method: "POST",
    manual: true,
    onSuccess: (response) => {
      if (Array.isArray(response)) {
        // Map API response to chart format
        const mapped = response.map((item: any) => ({
          label: item.bucket,
          standard: item.percentage, // You can adjust keys as needed
          demandgen: item.percentage, // If you have two series, split here
        }));
        setInstallChartData(mapped);
      } else {
        setInstallChartData([]);
      }
      setInstallChartLoading(false);
    },
    onError: () => {
      setInstallChartData([]);
      setInstallChartLoading(false);
    },
  });

  // API call for event conversion chart
  const { result: eventChartApi } = useApiCall<any>({
    url: EVENT_API_URL,
    method: "POST",
    manual: true,
    onSuccess: (response) => {
      if (Array.isArray(response)) {
        const mapped = response.map((item: any) => ({
          label: item.bucket,
          standard: item.percentage, // You can split series if needed
          demandgen: item.percentage,
        }));
        setEventChartData(mapped);
      } else {
        setEventChartData([]);
      }
      setEventChartLoading(false);
    },
    onError: () => {
      setEventChartData([]);
      setEventChartLoading(false);
    },
  });

  // Fetch chart data when dialog opens and publisher is selected
  useEffect(() => {
    if (isDialogOpen && selectedPublisher) {
      // Install chart
      setInstallChartLoading(true);
      if (installChartApi && typeof (installChartApi as any).mutate === "function") {
        (installChartApi as any).mutate({
          start_date: dateRange.start,
          end_date: dateRange.end,
          package_name: "com.myairtelapp",
          publisher: selectedPublisher,
          event_type: "COMPLETE_REGISTRATION", // or another event type for install
        });
      }
      // Event chart
      setEventChartLoading(true);
      if (eventChartApi && typeof (eventChartApi as any).mutate === "function") {
        (eventChartApi as any).mutate({
          start_date: dateRange.start,
          end_date: dateRange.end,
          package_name: "com.myairtelapp",
          publisher: selectedPublisher,
          event_type: selectedEventType,
        });
      }
    }
  }, [isDialogOpen, selectedPublisher, dateRange, selectedEventType]);

  // Helper to check if apiCallResult is a mutation
  function isMutation(obj: any): obj is { mutate: Function } {
    return obj && typeof obj.mutate === 'function';
  }

  // Fetch data on mount and when page/limit/search changes
  useEffect(() => {
    if (isMutation(publisherSummaryApi)) {
      publisherSummaryApi.mutate({
        start_date: "2025-05-01", // You can make this dynamic
        end_date: "2025-06-01",   // You can make this dynamic
        package_name: "com.myairtelapp",
        summary_type: "publisher",
        publisher_type: "all",
        order: "ascending",
        column_name: "publisher_name",
        page_number: page,
        record_limit: limit,
        fraud_category: ["Click Fraud"],
        search_term: searchTerm,
        // publisher: publisherfilter,
        // campaign_id: campaignfilter,
        // country: countryfilter,
      });
    }
  }, [page, limit, searchTerm,publisherfilter,campaignfilter,countryfilter]);

  // Listen for the custom event
  useEffect(() => {
    const handleShowDetails = (event: CustomEvent) => {
      setSelectedPublisher(event.detail.publisherId);
      setIsDialogOpen(true);
    };
    window.addEventListener('showPublisherDetails', handleShowDetails as EventListener);
    return () => {
      window.removeEventListener('showPublisherDetails', handleShowDetails as EventListener);
    };
  }, []);

  // Fetch Pop Under data
  

  const handleDeviceChange = (value: string) => {
    const deviceMap: { [key: string]: string } = {
      Desktop: "desktop",
      Mobile: "mobile"
    };
    setDeviceType(deviceMap[value]);
  };

  // Get chart title based on selected view
  const getChartTitle = () => {
    if (selectedView === 'install') {
      return `Install Conversion Rate: ${selectedPublisher}`;
    }
    return `Event Conversion Rate: ${selectedPublisher}`;
  };

  // Handler for column toggle (if you want to allow hiding columns in the future)
  const handleColumnToggle = (key: string) => {
    // Implementation needed
  };

  // Persist selection
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(COLUMN_STORAGE_KEY, JSON.stringify(tableColumns.map((col) => col.key)));
    }
  }, [tableColumns]);

  // Dynamically set columns when data is loaded
  useEffect(() => {
    if (tableData.length > 0) {
      const firstRow = tableData[0];
      const dynamicColumns: Column[] = [
        {
          title: 'Publisher Names',
          key: 'Publisher Names',
          render: (item: any) => (
            <button
              onClick={() => {
                const event = new CustomEvent("showPublisherDetails", {
                  detail: { publisherId: item["Publisher Names"] },
                });
                window.dispatchEvent(event);
              }}
              className="text-blue-600 hover:text-blue-800 hover:underline font-medium"
            >
              {item["Publisher Names"]}
            </button>
          )
        },
        ...Object.keys(firstRow)
          .filter(key => key !== 'Publisher Names')
          .map(key => ({ title: key, key }))
      ];
      setTableColumns(dynamicColumns);
    }
  }, [tableData]);

  // Handle event type filter change
  const handleEventFilterChange = (newFilter: { [key: string]: FilterState }) => {
    setEventFilter(newFilter);
    // Find selected event type
    const selectedEvents = Object.entries(newFilter)
      .flatMap(([_, state]) =>
        state.filters.filter(f => f.checked).map(f => f.label.toUpperCase().replace(" ", "_"))
      );
    if (selectedEvents.length > 0) {
      setSelectedEventType(selectedEvents[0]);
    }
  };

  return (
    <div className=" flex flex-col gap-2">
      <div className='w-full bg-gray-200 text-sub-header font-semibold text-center sm:text-body p-2'>
        Publisher Summary
      </div>
      
     

      <div className="bg-white rounded-lg shadow min-h-[200px] flex items-center justify-center">
        {tableColumns.length === 0 ? null : (
          <ResizableTable
            columns={tableColumns}
            data={tableData}
            isSearchable={true}
            isPaginated={true}
            isSelectable={false}
            headerColor="#f3f4f6"
            SearchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            isUserTable={false}
            isTableDownload={false}
            // isDownload={true}
            isLoading={isLoadingPublisherSummary}
            pageNo={page}
            totalPages={totalPages}
            totalRecords={totalRecords}
            onPageChangeP={setPage}
            onLimitChange={setLimit}
            isRadioButton={true}
            tableBody="text-left"
            tableHeader="text-left"
            
            
          
          />
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen} >
        <DialogContent className="sm:max-w-[1200px]">
          <div className="flex flex-col gap-4">
            {/* Header with Date Picker */}
            <div className="flex justify-between items-center">
              <MFDateRangePicker className="rounded-md border text-body dark:bg-background w-[200px]"
                onDateChange={(range: any) => {
                  if (range?.from && range?.to) {
                    setDateRange({
                      start: range.from instanceof Date ? range.from.toISOString().slice(0, 10) : range.from,
                      end: range.to instanceof Date ? range.to.toISOString().slice(0, 10) : range.to,
                    });
                  }
                }}
              />
            </div>

            {/* Charts Container */}
            <div className="flex gap-4 overflow-x-auto pb-4 w-full">
              {/* Install Chart */}
              <Card className="px-4 py-3 shadow-lg min-w-[500px] w-full">
                <div className="text-left font-semibold mb-2">
                  Install Conversion Rate: {selectedPublisher}
                </div>
                <DoubleLineChart
                  chartData={installChartData}
                  chartConfig={installChartConfig}
                  isRadioButton={false}
                  isLoading={installChartLoading}
                  AxisLabel="Percentage"
                  selectoptions={["Desktop", "Mobile"]}
                  handleFrequencyChange={handleDeviceChange}
                  selectedFrequency={deviceType}
                  isPercentage={true}
                  onExpand={() => {}}
                  LinechartTitle=""
                  showMenu={false}
                />
              </Card>

              {/* Event Chart with Filter */}
              <Card className="px-4 py-3 shadow-lg min-w-[500px] w-full">
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <div className="text-left font-semibold">
                      Event Conversion Rate: {selectedPublisher}
                    </div>
                    <Filter
                      filter={eventFilter}
                      onChange={handleEventFilterChange}
                      isSearchable={true}
                    />
                  </div>
                  <DoubleLineChart
                    chartData={eventChartData}
                    chartConfig={eventChartConfig}
                    isRadioButton={true}
                    isLoading={eventChartLoading}
                    AxisLabel="Percentage"
                    selectoptions={["Desktop", "Mobile"]}
                    handleFrequencyChange={handleDeviceChange}
                    selectedFrequency={deviceType}
                    isPercentage={true}
                    onExpand={() => {}}
                    LinechartTitle=""
                    showMenu={false}
                  />
                </div>
              </Card>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}