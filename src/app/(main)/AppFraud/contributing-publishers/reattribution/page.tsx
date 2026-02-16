'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react';
import ResizableTable, { type Column } from '@/components/mf/TableComponent';
import { useApiCall } from '@/app/(main)/webfraud/queries/api_base';
import { debounce } from "@/lib/utils";
import { MFDateRangePicker } from '@/components/mf/MFDateRangePicker';
import { useDateRange } from '@/components/mf/DateRangeContext';

const INSTALL_API_URL = 'https://uat-api-dev.mfilterit.net/v1/app/install/contributing-publisher/reattribution';
const EVENTS_API_URL = 'https://uat-api-dev.mfilterit.net/v1/app/event/contributing-publisher/reattribution';

const columns: Column<any>[] = [
  { title: 'Publisher Name', key: 'publisher_name' },
  { title: 'Total Installs', key: 'total_installs' },
  { title: 'Contributing Publisher', key: 'contributing_publisher' },
  { title: 'Contributing Count', key: 'contributing_count' },
  { title: 'Percentage', key: 'percentage' },
  { title: 'Final Count', key: 'final_count' },
];

const columnsEvents: Column<any>[] = [
  { title: 'Publisher Name', key: 'publisher_name' },
  { title: 'Total Events', key: 'total_events' },
  { title: 'Contributing Publisher', key: 'contributing_publisher' },
  { title: 'Contributing Count', key: 'contributing_count' },
  { title: 'Percentage', key: 'percentage' },
  { title: 'Final Count', key: 'final_count' },
];

const Reattribution = () => {
  // Install Table State
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [tableData, setTableData] = useState<any[]>([]);

  // Events Table State
  const [currentPageEvents, setCurrentPageEvents] = useState(1);
  const [limitEvents, setLimitEvents] = useState(10);
  const [totalPagesEvents, setTotalPagesEvents] = useState(1);
  const [tableDataEvents, setTableDataEvents] = useState<any[]>([]);

  // Shared search
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Table toggle state
  const [selectedType, setSelectedType] = useState<'install' | 'event'>('install');

  // Date range from context
  const { startDate, endDate } = useDateRange();

  // Debounced search handler
  const debouncedSearch = useCallback(
    debounce((term: string) => {
      setSearchTerm(term);
      setCurrentPage(1);
      setCurrentPageEvents(1);
    }, 500),
    []
  );

  // Install API call
  const { result: apiCallResult, loading } = useApiCall<any>({
    url: INSTALL_API_URL,
    method: 'POST',
    manual: true,
    onSuccess: (response) => {
      if (response && Array.isArray(response.data)) {
        setTableData(response.data);
        setTotalPages(response.Total_pages || 1);
      } else {
        setTableData([]);
        setTotalPages(1);
      }
    },
    onError: () => {
      setTableData([]);
      setTotalPages(1);
    },
  });

  // Events API call
  const { result: apiCallResultEvents, loading: loadingEvents } = useApiCall<any>({
    url: EVENTS_API_URL,
    method: 'POST',
    manual: true,
    onSuccess: (response) => {
      if (response && Array.isArray(response.data)) {
        setTableDataEvents(response.data);
        setTotalPagesEvents(response.Total_pages || 1);
      } else {
        setTableDataEvents([]);
        setTotalPagesEvents(1);
      }
    },
    onError: () => {
      setTableDataEvents([]);
      setTotalPagesEvents(1);
    },
  });

  // Helper to check if apiCallResult is a mutation
  function isMutation(obj: any): obj is { mutate: Function } {
    return obj && typeof obj.mutate === 'function';
  }

  // Fetch install data on mount and when search/page/limit/date changes
  useEffect(() => {
    if (isMutation(apiCallResult)) {
      apiCallResult.mutate({
        start_date: startDate,
        end_date: endDate,
        package_name: 'in.amazon.mShop.android.shopping.Apsf',
        page_number: currentPage,
        record_limit: limit,
        search_term: searchTerm,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, limit, searchTerm, startDate, endDate]);

  // Fetch events data on mount and when search/page/limit/date changes
  useEffect(() => {
    if (isMutation(apiCallResultEvents)) {
      apiCallResultEvents.mutate({
        start_date: startDate,
        end_date: endDate,
        package_name: 'in.amazon.mShop.android.shopping.Apsf',
        page_number: currentPageEvents,
        record_limit: limitEvents,
        search_term: searchTerm,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPageEvents, limitEvents, searchTerm, startDate, endDate]);

  // Handle search input
  const handleSearchChange = (term: string) => {
    setLocalSearchTerm(term);
    debouncedSearch(term);
  };

  return (
    <div className="overflow-x-auto space-y-8">
      {/* Date Range Picker */}
      {/* <div className="mb-4 flex justify-end">
        <MFDateRangePicker />
      </div> */}
      {selectedType === 'install' && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold">Install</h2>
            <div
              className="relative inline-flex h-8 w-[180px] items-center rounded-full border border-muted-foreground bg-background p-1 cursor-pointer"
              onClick={() => setSelectedType(selectedType === 'install' ? 'event' : 'install')}
            >
              <div
                className={`absolute h-6 w-[85px] rounded-full transition-all duration-200 ease-in-out ${selectedType === 'install' ? 'left-1 bg-primary' : 'left-[92px] bg-primary'}`}
              />
              <span
                className={`relative z-10 flex h-7 w-[85px] items-center justify-center text-sm font-medium transition-colors ${selectedType === 'install' ? 'text-white' : 'text-foreground'}`}
              >
                Install
              </span>
              <span
                className={`relative z-10 flex h-7 w-[85px] items-center justify-center text-sm font-medium transition-colors ${selectedType === 'event' ? 'text-white' : 'text-foreground'}`}
              >
                Events
              </span>
            </div>
          </div>
          <ResizableTable
          height={400}
            columns={columns}
            data={tableData}
            isPaginated={true}
            isDelete={false}
            isView={false}
            isSearchable={true}
            isLoading={loading}
            SearchTerm={localSearchTerm}
            setSearchTerm={handleSearchChange}
            onLimitChange={(newLimit: number) => {
              setLimit(newLimit);
              setCurrentPage(1);
            }}
            onPageChangeP={(newPage: number) => {
              setCurrentPage(newPage);
            }}
            pageNo={currentPage}
            totalPages={totalPages}
          />
        </div>
      )}
      {selectedType === 'event' && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold">Events</h2>
            <div
              className="relative inline-flex h-8 w-[180px] items-center rounded-full border border-muted-foreground bg-background p-1 cursor-pointer"
              onClick={() => setSelectedType(selectedType === 'install' ? 'event' : 'install')}
            >
              <div
                className={`absolute h-6 w-[85px] rounded-full transition-all duration-200 ease-in-out ${selectedType === 'install' ? 'left-1 bg-primary' : 'left-[92px] bg-primary'}`}
              />
              <span
                className={`relative z-10 flex h-7 w-[85px] items-center justify-center text-sm font-medium transition-colors ${selectedType === 'install' ? 'text-white' : 'text-foreground'}`}
              >
                Install
              </span>
              <span
                className={`relative z-10 flex h-7 w-[85px] items-center justify-center text-sm font-medium transition-colors ${selectedType === 'event' ? 'text-white' : 'text-foreground'}`}
              >
                Events
              </span>
            </div>
          </div>
          <ResizableTable
          height={400}
            columns={columnsEvents}
            data={tableDataEvents}
            isPaginated={true}
            isDelete={false}
            isView={false}
            isSearchable={true}
            isLoading={loadingEvents}
            SearchTerm={localSearchTerm}
            setSearchTerm={handleSearchChange}
            onLimitChange={(newLimit: number) => {
              setLimitEvents(newLimit);
              setCurrentPageEvents(1);
            }}
            onPageChangeP={(newPage: number) => {
              setCurrentPageEvents(newPage);
            }}
            pageNo={currentPageEvents}
            totalPages={totalPagesEvents}
          />
        </div>
      )}
    </div>
  );
};

export default Reattribution;