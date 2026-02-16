'use client';

import React, { useEffect, useState } from 'react';
import ResizableTable from '@/components/mf/TableComponent';
import { Switch } from '@/components/ui/switch';
import { useApiCall } from '../../queries/api_base';
import Endpoint from '../../common/endpoint';
import { usePackage } from '@/components/mf/PackageContext';
import { ChannelSwitchList } from '@/components/ui/ChannelListswitch';
import DeleteDialog from '@/components/ui/deletedialog';
import { useToast } from "@/hooks/use-toast"
import ToastContent from "@/components/mf/ToastContent"


interface ChannelStatus {
  [key: string]: boolean;
}
interface ToastData {
  type: "success" | "error";
  title: string;
  description: string;
  variant?: 'default' | 'destructive';
}
export interface RealTimeApiItem {
  Blacklisting: 'ip' | 'placement' | 'audience_exclusion';
  action: boolean;
  status: 'Active' | 'InActive';
  channels: ChannelStatus;
  inserted_date: string;
}

interface ColumnGRD {
  title: any;
  key: keyof userDataRD;
}

interface userDataRD {
  BlackListing: string;
  Status: string;
  'Date on Enabled': string;
  'Checkbox-data': string;
  Action: string;
}

const RealTimeColumn: ColumnGRD[] = [
  { title: 'BlackListing', key: 'BlackListing' },
  { title: 'Status', key: 'Status' },
  { title: 'Date on Enabled', key: 'Date on Enabled' },
  { title: 'Channels', key: 'Checkbox-data' },
  { title: 'Action', key: 'Action' }
];

function RealTimeProtection() {
  const { toast } = useToast()
  const { selectedPackage } = usePackage();
  const [realTimeData, setRealTimeData] = useState<any[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [actionStatusMap, setActionStatusMap] = useState<Record<string, boolean>>({});
  const [isTogglingAction, setIsTogglingAction] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [toastData, setToastData] = useState<ToastData | null>(null)

  const [pendingToggle, setPendingToggle] = useState<{
    type: "action" | "channel";
    blacklistType: string;
    newStatus: boolean;
    channel?: string;
  } | null>(null);

  const [blacklistState, setBlacklistState] = useState<
    Record<string, { channels: string[]; status: boolean }>
  >({});

  // const getActiveChannels = (channels: ChannelStatus) =>
  //   Object.fromEntries(Object.entries(channels).filter(([_, v]) => v));


  const handleChannelToggle = ({
    blacklistType,
    channel,
    newStatus,
  }: {
    blacklistType: string;
    channel: string;
    newStatus: boolean;
  }) => {
    setPendingToggle({
      type: "channel",
      blacklistType,
      channel,
      newStatus,
    });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!pendingToggle || !selectedPackage) return;

    const { type, blacklistType, newStatus, channel } = pendingToggle;

    if (type === "action") {
      const payload = {
        package_name: selectedPackage,
        blacklisting: blacklistType,
        action: newStatus
      };

      setIsTogglingAction(true);
      setIsSubmitting(true);

      triggerToggleAction(payload, {
        onSuccess: (res) => {
          setActionStatusMap((prev) => ({
            ...prev,
            [blacklistType]: newStatus,
          }));

          setToastData({
            type: "success",
            title: "Success",
            description: res.message,
            variant: "default"
          });

          triggerFetchRealTime({ package_name: selectedPackage });
          setDeleteDialogOpen(false); // ✅ Close dialog after channel toggle
          setPendingToggle(null);
          setIsTogglingAction(false);
          setIsSubmitting(false);

        },
        onError: (err) => {
          setToastData({
            type: "error",
            title: "Error",
            description: err.message,
            variant: "default"
          });
        },
        onFinally: () => {

          // setDeleteDialogOpen(false); // ✅ Close dialog after processing
          // setPendingToggle(null);
        }
      });

    } else if (type === "channel" && channel) {
      const allKeys = [
        "ip_blacklisting",
        "placement_blacklisting",
        "audience_exclusion_blacklisting"
      ];

      const payload: any = {
        package_name: selectedPackage
      };

      allKeys.forEach((key) => {
        const baseKey = key.replace("_blacklisting", "");
        const isCurrent = baseKey === blacklistType;

        payload[key] = {
          channels: isCurrent ? [channel] : [],
          status: isCurrent ? newStatus : (blacklistState[key]?.status ?? false)
        };
      });

      setBlacklistState(payload);  // use `payload`, not `fullPayload`

      setIsSubmitting(true);

      triggerFetchChannelStatus(payload, {
        onSuccess: (data) => {
          setToastData({
            type: "success",
            title: "Success",
            description: data.message || "Channel updated",
            variant: "default"
          });

          triggerFetchRealTime({ package_name: selectedPackage });
          setDeleteDialogOpen(false);
          setPendingToggle(null);
          setIsSubmitting(false);
        },
        onError: (err) => {
          setToastData({
            type: "error",
            title: "Error",
            description: err.message,
            variant: "default"
          });
        }
      });
    }
  }
    const {
      trigger: triggerFetchRealTime,
      loading: isLoadinggetReal
    } = useApiCall<RealTimeApiItem[]>({
      url: process.env.NEXT_PUBLIC_CONFIGURATION + Endpoint.GET_REAL_TIME_TABLE,
      method: 'POST',
      manual: true,
      onSuccess: (data) => {
      //  console.log("Realtime API response", data);
        const dynamicState: Record<string, { channels: string[]; status: boolean }> = {};
        const actionMap: Record<string, boolean> = {};

        const transformed = data.map((item) => {
          const typeKey = `${item.Blacklisting}_blacklisting`;

          dynamicState[typeKey] = {
            channels: Object.keys(item.channels),
            status: item.status === 'Active',
          };

          actionMap[item.Blacklisting] = item.action;

          return {
            BlackListing: item.Blacklisting,
            Status: item.status,
            "Date on Enabled": item.inserted_date,
            "Checkbox-data": (
              <ChannelSwitchList
                key={item.Blacklisting + JSON.stringify(item.channels)} // 👈 force remount
                channels={item.channels}
                blacklistType={item.Blacklisting}
                onToggle={handleChannelToggle}
              />
            ),

            Action: null, // placeholder
          };
        });

        setActionStatusMap(actionMap);
        setBlacklistState(dynamicState);

        const finalTransformed = transformed.map((row) => ({
          ...row,
          Action: (
            <Switch
              checked={actionMap[row.BlackListing]}
              disabled={isTogglingAction}
              onCheckedChange={(checked) => {
                setPendingToggle({ type: "action", blacklistType: row.BlackListing, newStatus: checked });
                setDeleteDialogOpen(true);
              }}
            />
          )
        }));

        setRealTimeData(finalTransformed);
        setIsTogglingAction(false);
      },
      onError: (err) => {
        console.error('Error fetching real-time data:', err);
      }
    });


    const { trigger: triggerFetchChannelStatus } = useApiCall<any>({
      url: process.env.NEXT_PUBLIC_CONFIGURATION + Endpoint.TOGGLE_CHANNEL_STATUS,
      method: 'POST',
      manual: true,
      onSuccess: (data) => {
        setToastData({
          type: "success",
          title: "Success",
          description: data.message,
          variant: "default"
        });
       // console.log("Realtime API response", data);
        //triggerFetchRealTime({ package_name: selectedPackage });
      },
      onError: (error) => {
        console.error('Error toggling channel status:', error);
      }
    });

    const { trigger: triggerToggleAction } = useApiCall<any>({
      url: process.env.NEXT_PUBLIC_CONFIGURATION + Endpoint.TOGGLE_ACTION_STATUS,
      method: 'POST',
      manual: true,
      onSuccess: (res) => {
       // console.log("✅ Action toggle success:", res);
        setToastData({
          type: "success",
          title: "Success",
          description: res.message,
          variant: "default"
        });
        // Refresh the table after successful toggle
        // triggerFetchRealTime({ package_name: selectedPackage });
      },
      onError: (err) => {
      //  console.error("❌ Error toggling action:", err);
        setToastData({
          type: "error",
          title: "Error",
          description: err.message,
          variant: "default"
        });
      }
    });
    useEffect(() => {
      if (selectedPackage) {
        triggerFetchRealTime({ package_name: selectedPackage });
      }
    }, [selectedPackage]);

    return (
      <div className="min-h-[calc(100vh-4rem)] p-2">
        {toastData && (
          <ToastContent
            type={toastData.type}
            title={toastData.title}
            description={toastData.description}
            variant={toastData.variant}
          />
        )}
        <ResizableTable
          isPaginated={true}
          data={realTimeData}
          columns={RealTimeColumn}
          isSearchable={false}
          isSelectable={false}
          isLoading={isLoadinggetReal}
        />
        <DeleteDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          onConfirm={confirmDelete}
          title={`Confirm ${pendingToggle?.newStatus ? "Activate" : "Deactivate"}?`}
          description={
            pendingToggle?.type === "channel"
              ? `Are you sure you want to ${pendingToggle?.newStatus ? "activate" : "deactivate"} this channel?`
              : `Are you sure you want to ${pendingToggle?.newStatus ? "activate" : "deactivate"} this blacklisting rule?`
          }
          button_no="No"
          button_yes="Yes"
          isSubmitting={isSubmitting}
        />
      </div>
    );
  }

  export default RealTimeProtection;
