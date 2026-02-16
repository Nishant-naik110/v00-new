"use client";
import React, { useEffect, useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import HeaderRow from "@/components/mf/HeaderRow";
import { usePackage } from "@/components/mf/PackageContext";
import { useDateRange } from "@/components/mf/DateRangeContext";
import { useApiCall } from "@/app/(main)/webfraud/queries/api_base";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import ResizableTable from "@/components/mf/ReportingToolTable";
import DoubleLineChart from "@/components/mf/charts/DoubleLineChart";

// --- Data Structures ---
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

const incentTableColumns = [
  { title: "Date", key: "date" },
  { title: "Publisher", key: "publisher" },
  { title: "Sub Publisher", key: "subPublisher" },
  { title: "Incent Wall", key: "incentWall" },
];

const FRAUD_SUB_CATEGORY_API = 'https://uat-api-dev.mfilterit.net/v1/app/install/fraud_sub_category';
const FRAUD_SUB_CATEGORY_DETAILS_API = 'https://uat-api-dev.mfilterit.net/v1/app/install/fraud_sub_category_details';

const IncentSampleCard: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  // Support both API and legacy data keys
  const targetUrl = data['Target URL'] || data['targetUrl'];
  const hasImage = !!targetUrl;
  // For left side, show all fields except Target URL and screenshot
  const leftFields = Object.entries(data).filter(
    ([key]) => key !== 'Target URL' && key !== 'targetUrl' && key !== 'screenshot'
  );
  return (
    <Card className="w-full h-[290px] overflow-hidden border">
      <CardContent className="p-4 ">
        <div className="flex h-full w-full justify-between">
          <div className="w-1/2 space-y-4">
            {Object.entries(data).map(([key, value]) => {
              if ((key === 'Target URL' || key === 'targetUrl') && typeof value === 'string') {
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
            ) : data.screenshot ? (
              <div className="w-48 h-64 bg-gradient-to-b from-orange-400 to-orange-600 rounded-lg shadow-lg relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-orange-400 to-orange-600">
                  <div className="h-6 bg-orange-500 flex items-center justify-between px-2 text-xs text-white">
                    <span>{data.screenshot.time}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-xs">●●●●</span>
                      <span className="text-xs">{data.screenshot.batteryLevel}</span>
                    </div>
                  </div>
                  <div className="p-4 text-white">
                    <div className="mb-4">
                      <div className="w-12 h-12 bg-red-600 rounded-lg mb-2"></div>
                      <p className="text-sm font-medium">{data.screenshot.appName}</p>
                      <p className="text-xs opacity-75">{data.screenshot.appDescription}</p>
                    </div>
                    <div className="space-y-3">
                      {Array.isArray(data.screenshot.features) && data.screenshot.features.map((feature: string, index: number) => (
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

const ValidationInsightPage = () => {
  const { selectedPackage } = usePackage();
  const { startDate, endDate } = useDateRange();
  const [fraudSubCategories, setFraudSubCategories] = useState<any[]>([]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<'carousel' | 'table' | 'lineChart'>('carousel');
  const [searchTermIncent, setSearchTermIncent] = useState('');
  const [tableDataIncent, setTableDataIncent] = useState<any[]>([]);
  const [chartDataIncent, setChartDataIncent] = useState<any[]>([]);
  const [chartConfigIncent, setChartConfigIncent] = useState<any>({});

  const DEFAULT_PAYLOAD = {
    start_date: startDate,
    end_date: endDate,
    package_name:  'com.myairtelapp',
    category: 'Click Fraud',
  };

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

  useEffect(() => {
    if ('mutate' in fraudSubCategoryApi) {
      fraudSubCategoryApi.mutate(DEFAULT_PAYLOAD);
    }
  }, [startDate, endDate]);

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
  }, [fraudSubCategoryApi.data]);

  useEffect(() => {
    if ((selectedType === 'table' || selectedType === 'lineChart' || selectedType === 'carousel') && selectedKey && 'mutate' in fraudSubCategoryDetailsApi) {
      const payload = {
        ...DEFAULT_PAYLOAD,
        fraud_subcategory: selectedKey,
      };
      fraudSubCategoryDetailsApi.mutate(payload);
    }
  }, [selectedKey, selectedType, startDate, endDate]);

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
  }, [fraudSubCategoryDetailsApi.data, selectedType]);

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
      case 'carousel': {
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
      }
      case 'table':
        return (
          <div className="w-full">
            <ResizableTable
              columns={incentTableColumns}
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


  return (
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
  );
};

export default ValidationInsightPage;
