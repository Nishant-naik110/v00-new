import React, { useEffect, useState, useCallback } from "react";
import { useApiCall } from "../../../app/(main)/webfraud/queries/api_base";
import Endpoint from "../../../app/(main)/webfraud/common/endpoint";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Loader2, Minus, Plus, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePackage } from "@/components/mf/PackageContext";

interface DeliveryOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "schedule" | "download";
  onSubmit: (payload: any) => void;
  defaultData?: any;
  mode?: any;
  frequency?: string;
  onFrequencyChange?: (value: string) => void;
  category?: string;
}

interface MailingList {
  id: string;
  mailing_list_name: string;
}

const DeliveryOptionsModal = ({
  isOpen,
  onClose,
  type,
  onSubmit,
  defaultData,
  mode,
  frequency,
  onFrequencyChange,
  category,
}: DeliveryOptionsModalProps) => {
  const [sendViaEmail, setSendViaEmail] = useState(false);
  const [saveToCloud, setSaveToCloud] = useState(true);
  const [selectedCloudProvider, setSelectedCloudProvider] = useState<"AWS" | "GCP" | "Azure">("AWS");
  const [emails, setEmails] = useState<string[]>([""]);
  const [selectedMailingLists, setSelectedMailingLists] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [cloudConfigs, setCloudConfigs] = useState({
    AWS: { accessKey: "", secretKey: "", bucketName: "" },
    GCP: { accessKey: "", secretKey: "", bucketName: "" },
    Azure: { accessKey: "", secretKey: "", bucketName: "" },
  });

  const [mailinglist, setMailinglist] = useState<MailingList[]>([]);
  const { selectedPackage } = usePackage();
  const [occurrenceOptions, setOccurrenceOptions] = useState<Array<{ value: string; label: string }>>([]);

  // api call for occurrence and schedule
  const { result: occurrenceApi, loading: occurrenceLoading } = useApiCall({
    url: type === "schedule" 
      ? `https://uat-api-dev.mfilterit.net/v1/app/reporting_tool/scheduler/occurance`
      : `https://uat-api-dev.mfilterit.net/v1/app/reporting_tool/download/occurance`,
    method: "POST",
    params: {
      // package_name: selectedPackage,
      package_name: "com.myairtelapp"
    },
    onSuccess: (data: any) => {
      if (Array.isArray(data)) {
        setOccurrenceOptions(data);
      }
    },
  });

  useEffect(() => {
    if (isOpen) {
      occurrenceApi.mutate();
    }
  }, [isOpen]);

  const { result: mailingListApi, loading: mailingListLoading } = useApiCall({
    url: `https://uat-api-dev.mfilterit.net/v1/app/reporting_tool/list_all_mailing_lists`,
    method: "POST",
    manual: true,
    onSuccess: (data) => {
      if (Array.isArray(data.mailing_lists)) {
        // Add IDs to the mailing lists while keeping the original structure
        // const mailingListsWithIds = data.mailing_lists.map((list, index) => ({
        //   ...list,
        //   id: `mailing-list-${index + 1}`
        // }));
        setMailinglist(data.mailing_lists);
      }
    },
    onError: (error) => {
      console.error("Error fetching mailing list:", error);
    },
  });

  const refreshMailingList = useCallback(() => {
    mailingListApi.mutate({
      page: "1",
      page_size: "200",
      // mailing_list_name: "",
      // package_name: selectedPackage,
      package_name: "com.myairtelapp",
      occurance: frequency,
      category: category,
    });
  }, [mailingListApi, selectedPackage, frequency, category]);

  useEffect(() => {
    if (isOpen && frequency) {
      refreshMailingList();
    }
  }, [isOpen, frequency, category]);

  useEffect(() => {
    if (defaultData) {
      const { email, aws, gcp, azure } = defaultData;

      if (email?.status) {
        setSendViaEmail(true);
        // Wait for mailing list data to be loaded
        if (mailinglist.length > 0) {
          const selectedLists = email.mail_id_list?.map((listName: string) =>
            mailinglist.find((ml) => ml.mailing_list_name === listName)?.id
          ).filter(Boolean) || [];
          console.log("Setting selected mailing lists:", selectedLists);
          setSelectedMailingLists(selectedLists);
        }
        setEmails(email.to || [""]);
      }

      if (aws?.status) {
        setSelectedCloudProvider("AWS");
        setSaveToCloud(true);
        setCloudConfigs((prev) => ({
          ...prev,
          AWS: {
            accessKey: aws.aws_access_key_id || "",
            secretKey: aws.aws_secret_access_key || "",
            bucketName: aws.bucket_name || "",
          },
        }));
      } else if (gcp?.status) {
        setSelectedCloudProvider("GCP");
        setSaveToCloud(true);
        setCloudConfigs((prev) => ({
          ...prev,
          GCP: {
            accessKey: gcp.gcp_access_key_id || "",
            secretKey: gcp.gcp_secret_access_key || "",
            bucketName: gcp.storage_name || "",
          },
        }));
      } else if (azure?.status) {
        setSelectedCloudProvider("Azure");
        setSaveToCloud(true);
        setCloudConfigs((prev) => ({
          ...prev,
          Azure: {
            accessKey: azure.azure_access_key_id || "",
            secretKey: azure.azure_secret_access_key || "",
            bucketName: azure.container_name || "",
          },
        }));
      }
    }
  }, [defaultData, mailinglist]);

  // Add a separate useEffect to handle mailing list selection when mailing list data is loaded
  useEffect(() => {
    if (defaultData?.email?.status && mailinglist.length > 0) {
      const selectedLists = defaultData.email.mail_id_list?.map((listName: string) =>
        mailinglist.find((ml) => ml.mailing_list_name === listName)?.id
      ).filter(Boolean) || [];
      console.log("Setting selected mailing lists from mailing list update:", selectedLists);
      setSelectedMailingLists(selectedLists);
    }
  }, [mailinglist, defaultData]);

  useEffect(() => {
    if (isOpen) {
      if (type === "download") {
        setSaveToCloud(false);
      } else {
        setSaveToCloud(true);
      }
    }
  }, [isOpen, type]);

  // Debug useEffect to monitor selectedMailingLists changes
  useEffect(() => {
    console.log("selectedMailingLists changed:", selectedMailingLists);
  }, [selectedMailingLists]);

  const handleMailingListToggle = useCallback((listName: string) => {
    if (mode === "view") return;
    
    console.log("=== TOGGLE START ===");
    console.log("Toggling mailing list name:", listName);
    console.log("Current selectedMailingLists:", selectedMailingLists);
    
    setSelectedMailingLists((prev) => {
      console.log("Previous state:", prev);
      const isCurrentlySelected = prev.includes(listName);
      console.log("Is currently selected:", isCurrentlySelected);
      
      let newSelection;
      if (isCurrentlySelected) {
        newSelection = prev.filter(name => name !== listName);
        console.log("Removing from selection");
      } else {
        newSelection = [...prev, listName];
        console.log("Adding to selection");
      }
      
      console.log("New selection:", newSelection);
      console.log("=== TOGGLE END ===");
      return newSelection;
    });
  }, [mode]);

  const removeMailingList = (listId: string) => {
    if (mode === "view") return;
    setSelectedMailingLists((prev) => prev.filter((id) => id !== listId));
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (isDropdownOpen && !target.closest(".relative")) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  const getSelectedMailingListNames = () => {
    const names = selectedMailingLists
      .map((id) => {
        const found = mailinglist.find((ml) => ml.id === id);
        console.log(`Looking for ID ${id}, found:`, found);
        return found?.mailing_list_name;
      })
      .filter(Boolean);
    console.log("Selected mailing list IDs:", selectedMailingLists);
    console.log("Available mailing lists:", mailinglist);
    console.log("Selected mailing list names:", names);
    return names;
  };

  const handleConfirm = () => {
    const cloudOptions = ["AWS", "GCP", "Azure"].reduce((acc, provider) => {
      const key = provider.toLowerCase();
      const isSelected = selectedCloudProvider === provider && saveToCloud;
      const config = cloudConfigs[provider as "AWS" | "GCP" | "Azure"];

      acc[key] = {
        status: isSelected,
        [`${key}_access_key_id`]: isSelected ? config.accessKey : "",
        [`${key}_secret_access_key`]: isSelected ? config.secretKey : "",
        [provider === "AWS"
          ? "bucket_name"
          : provider === "GCP"
          ? "storage_name"
          : "container_name"]: isSelected ? config.bucketName : "",
        key: isSelected ? "reports/monthly_sales_report.pdf" : "",
      };

      return acc;
    }, {} as Record<string, any>);

    const mailingListNames = getSelectedMailingListNames();
    const filteredEmails = emails.filter((email) => email.trim() !== "");
    const hasMailingLists = mailingListNames.length > 0;
    const hasEmails = filteredEmails.length > 0;

    const emailSection = {
      status: sendViaEmail,
      mail_type: hasMailingLists ? "group" : "individual",
      mail_id_list: mailingListNames,
      email_group: mailingListNames,
      to: filteredEmails,
      subject:"",
      name:""
    };

    // Only include delivery options in the payload
    const deliveryPayload = {
      ...cloudOptions,
      email: emailSection
    };

    console.log("Delivery modal payload:", deliveryPayload);
    onSubmit(deliveryPayload);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] h-[600px] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {type === "schedule" ? "Schedule Report" : "Download Report"}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-4">
          {/* Occurrence Dropdown */}
          <div className="space-y-2 mb-4">
            <Label>Occurrence</Label>
            <Select
              value={frequency}
              onValueChange={onFrequencyChange}
              disabled={mode === "view"}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Occurrence" />
              </SelectTrigger>
              <SelectContent>
                {occurrenceLoading ? (
                  <div className="flex items-center justify-center p-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                ) : (
                  occurrenceOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="border-b">
            <div className="flex">
              <div className="flex items-center gap-2 min-w-[150px] px-4 py-2">
                <Checkbox
                  id="save-cloud"
                  checked={saveToCloud}
                  onCheckedChange={(checked) =>
                    setSaveToCloud(checked as boolean)
                  }
                  disabled={mode === "view"}
                />
                <Label htmlFor="save-cloud" className="text-sm font-medium">
                  Save to Cloud
                </Label>
              </div>
              <div className="flex items-center gap-2 min-w-[150px] px-4 py-2">
                <Checkbox
                  id="send-email"
                  checked={sendViaEmail}
                  onCheckedChange={(checked) =>
                    setSendViaEmail(checked as boolean)
                  }
                  disabled={mode === "view"}
                />
                <Label htmlFor="send-email" className="text-sm font-medium">
                  Send via Email
                </Label>
              </div>
            </div>
          </div>

          {sendViaEmail && (
            <div className="space-y-4 rounded-lg border p-4 mt-4">
              <div className="space-y-2">
                <Label>Select Mailing Lists</Label>
                
                {/* Selected mailing lists display */}
                {selectedMailingLists.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {selectedMailingLists.map((listId) => {
                      const mailingListItem = mailinglist.find(ml => ml.id === listId);
                      if (!mailingListItem) return null;
                      
                      return (
                        <div key={listId} className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-md text-sm">
                          <span>{mailingListItem.mailing_list_name}</span>
                          {mode !== "view" && (
                            <X 
                              className="h-3 w-3 cursor-pointer hover:text-destructive" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMailingListToggle(listId);
                              }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Custom dropdown for selecting mailing lists */}
                <div className="relative">
                  <div 
                    className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer ${mode === "view" ? "opacity-50 cursor-not-allowed" : ""}`}
                    onClick={() => mode !== "view" && setIsDropdownOpen(!isDropdownOpen)}
                  >
                    <span className="flex-1">
                      {selectedMailingLists.length === 0 
                        ? "Choose Mailing Lists" 
                        : `${selectedMailingLists.length} mailing list${selectedMailingLists.length > 1 ? 's' : ''} selected`
                      }
                    </span>
                    <ChevronDown className={`h-4 w-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                  </div>
                  
                  {isDropdownOpen && (
                    <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-md max-h-60 overflow-auto">
                      {mailingListLoading ? (
                        <div className="flex justify-center items-center p-4">
                          <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        </div>
                      ) : mailinglist.length === 0 ? (
                        <div className="p-4 text-center text-muted-foreground">
                          No mailing lists available
                        </div>
                      ) : (
                        mailinglist.map((list) => {
                          const isSelected = selectedMailingLists.includes(list.id);
                          console.log(`Checking mailing list ${list.mailing_list_name} (ID: ${list.id}) - Selected: ${isSelected}`);
                          console.log(`Current selectedMailingLists:`, selectedMailingLists);
                          
                          return (
                            <div 
                              key={list.id}
                              className="flex items-center gap-2 p-2 hover:bg-accent"
                            >
                              <Checkbox 
                                id={`mailing-list-checkbox-${list.id}`}
                                checked={isSelected}
                                onCheckedChange={(checked) => {
                                  console.log(`Checkbox changed for ${list.mailing_list_name}: ${checked}`);
                                  if (mode !== "view") {
                                    handleMailingListToggle(list.id);
                                  }
                                }}
                                disabled={mode === "view"}
                              />
                              <Label 
                                htmlFor={`mailing-list-checkbox-${list.id}`}
                                className="flex-1 cursor-pointer"
                                onClick={(e) => {
                                  e.preventDefault();
                                  console.log(`Label clicked for ${list.mailing_list_name}`);
                                  if (mode !== "view") {
                                    handleMailingListToggle(list.id);
                                  }
                                }}
                              >
                                {list.mailing_list_name}
                              </Label>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="space-y-2">
                {emails.map((email, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      type="email"
                      placeholder="Enter Email"
                      value={email}
                      onChange={(e) =>
                        setEmails((prev) => {
                          const copy = [...prev];
                          copy[index] = e.target.value;
                          return copy;
                        })
                      }
                      className="flex-1"
                      disabled={mode === "view"}
                    />
                    {index === emails.length - 1 ? (
                      <Plus
                        onClick={() => setEmails([...emails, ""])}
                        className="mt-2 h-4 w-4 cursor-pointer text-primary"
                      />
                    ) : (
                      <Minus
                        onClick={() =>
                          setEmails(emails.filter((_, i) => i !== index))
                        }
                        className="mt-2 h-4 w-4 cursor-pointer text-primary"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {saveToCloud && (
            <div className="space-y-4 rounded-lg border p-4 mt-4">
              <div className="border-b">
                <div className="flex">
                  {["AWS", "GCP", "Azure"].map((provider) => (
                    <button
                      disabled={mode === "view"}
                      key={provider}
                      onClick={() =>
                        setSelectedCloudProvider(
                          provider as "AWS" | "GCP" | "Azure"
                        )
                      }
                      className={`relative min-w-[100px] border-b-2 px-4 py-2 text-sm font-medium transition-colors hover:text-primary ${
                        selectedCloudProvider === provider
                          ? "border-primary text-primary"
                          : "border-transparent text-muted-foreground"
                      }`}
                    >
                      {provider}
                    </button>
                  ))}
                </div>
              </div>
              {(() => {
                const config = cloudConfigs[selectedCloudProvider];
                return (
                  <>
                    <div className="space-y-2">
                      <Label>Secret Key</Label>
                      <Input
                        value={config.secretKey}
                        onChange={(e) =>
                          setCloudConfigs((prev) => ({
                            ...prev,
                            [selectedCloudProvider]: {
                              ...prev[selectedCloudProvider],
                              secretKey: e.target.value,
                            },
                          }))
                        }
                        placeholder={`Enter ${selectedCloudProvider} Secret Key`}
                        disabled={mode === "view"}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Access Key</Label>
                      <Input
                        value={config.accessKey}
                        onChange={(e) =>
                          setCloudConfigs((prev) => ({
                            ...prev,
                            [selectedCloudProvider]: {
                              ...prev[selectedCloudProvider],
                              accessKey: e.target.value,
                            },
                          }))
                        }
                        placeholder={`Enter ${selectedCloudProvider} Access Key`}
                        disabled={mode === "view"}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>
                        {selectedCloudProvider === "AWS"
                          ? "Bucket Name"
                          : selectedCloudProvider === "GCP"
                            ? "Storage Name"
                            : "Container Name"}
                      </Label>
                      <Input
                        value={config.bucketName}
                        onChange={(e) =>
                          setCloudConfigs((prev) => ({
                            ...prev,
                            [selectedCloudProvider]: {
                              ...prev[selectedCloudProvider],
                              bucketName: e.target.value,
                            },
                          }))
                        }
                        placeholder={`Enter ${
                          selectedCloudProvider === "AWS"
                            ? "Bucket Name"
                            : selectedCloudProvider === "GCP"
                              ? "Storage Name"
                              : "Container Name"
                        }`}
                        disabled={mode === "view"}
                      />
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </div>

        <DialogFooter className="flex-shrink-0">
          <Button
            onClick={onClose}
            className="text-white bg-primary"
            disabled={mode === "view"}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            className="text-white bg-primary"
            disabled={mode === "view"}
          >
            {type === "schedule" ? "Schedule" : "Download"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeliveryOptionsModal;