import { Loader2 } from 'lucide-react';
import React from 'react';

interface CardData {
  total_traffic?: number;
  valid_traffic?: number;
  invalid_traffic?: number;
  valid_traffic_percent?: string;
  invalid_traffic_percent?: string;
  
}

interface StatsCardsProps {
  cardData: CardData;
  selectedType: 'install' | 'event';
  isLoading?:boolean;
}

const StatsCards: React.FC<StatsCardsProps> = ({ cardData, selectedType, isLoading }) => {
  console.log('StatsCards props:', { cardData, selectedType, isLoading });
  
  return (
    <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 w-full gap-2">
      <div className="flex-1 ">
        <div
          className="card border-0 relative overflow-hidden h-[100px] bg-white dark:bg-card rounded-lg"
          style={{
            borderRight: `5px solid #7C3AED`,
          }}
        >
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="p-3 px-4 h-full flex flex-col justify-center items-center">
              <div className="flex flex-col gap-1 items-center w-full">
                <div className="text-3xl font-semibold text-center dark:text-white">
                  {cardData?.total_traffic?.toLocaleString() || "0"}
                </div>
                <div className="text-sm font-semibold text-card-foreground text-center text-blue-500">
                  {selectedType === 'install' ? 'Total Installs' : 'Total Events'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="flex-1">
        <div
          className="card border-0 relative overflow-hidden h-[100px] bg-white dark:bg-card rounded-lg"
          style={{
            borderRight: `5px solid #00A86B`,
          }}
        >
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="p-3 px-4 h-full flex flex-col justify-center items-center">
              <div className="flex flex-col gap-1 items-center w-full">
                <div className="flex flex-row gap-2 items-center">
                  <div className='text-3xl font-semibold text-center text-[#00A86B]'>
                    {cardData?.valid_traffic?.toLocaleString() || "0"} 
                  </div>
                  <span className='text-sm font-semibold bg-green-200 rounded-md px-2 py-1 text-[#00A86B]'>
                    {cardData?.valid_traffic_percent || "0%"}
                  </span>
                </div>
                <div className="text-sm font-semibold text-card-foreground text-center">
                  {selectedType === 'install' ? 'Valid Installs' : 'Valid Events'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="flex-1">
        <div
          className="card border-0 relative overflow-hidden h-[100px] bg-white dark:bg-card rounded-lg"
          style={{
            borderRight: `5px solid #FF0000`,
          }}
        >
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="p-3 px-4 h-full flex flex-col justify-center items-center">
              <div className="flex flex-col gap-1 items-center w-full">
                <div className="flex flex-row gap-2 items-center">
                  <div className='text-3xl font-semibold text-center text-[#FF0000]'>
                    {cardData?.invalid_traffic?.toLocaleString() || "0"} 
                  </div>
                  <span className='text-sm font-semibold bg-red-200 rounded-md px-2 py-1 text-[#FF0000]'>
                    {cardData?.invalid_traffic_percent || "0%"}
                  </span>
                </div>
                <div className="text-sm font-semibold text-card-foreground text-center">
                  {selectedType === 'install' ? 'Invalid Installs' : 'Invalid Events'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsCards;





