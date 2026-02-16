"use client";
import { useTheme } from "./theme-context";
import {
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  Settings,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import Link from "next/link";
import { Button } from "../ui/button";
import { MFSingleSelect } from "./MFSingleSelect";
import { MFDateRangePicker } from "./MFDateRangePicker";
import SignOutButton from "./SignOut";
import { usePathname } from "next/navigation";
import { getToken } from "@/lib/token";
import { useEffect, useState } from "react";
// import { useApiCall } from "@/app/(main)/webfraud/queries/api_base";
import { usePackage } from "@/components/mf/PackageContext";

type ErrorResponse = {
  message: string;
};

type PackageResponse = string[];

type MFTopBarType = {
  isExpanded: boolean;
  onToggle: () => void;
  isCalender?: boolean;
};

const enable: string[] = [
  "app/dashboard/install",
  "/webfraud/Dashboard/overall-summary",
  "/webfraud/Dashboard/analysis-insights",
  "/webfraud/Dashboard/traffic-insights",
  "/webfraud/Dashboard/actionable-insights",
  "/webfraud/Configuration/WhiteListing-IVT-Category",
  "/webfraud/Configuration/Real-Time-Protection",
  "/webfraud/Download-Ivt-Report/LandingPage-wise",
  "/webfraud/Download-Ivt-Report/Campaign-wise",
  "/webfraud/Configuration/Call-Recommendation",
  // "/webfraud/User-Management/Users-Config",
  // "/webfraud/User-Management/Package-Config",
  //"/webfraud/User-Management/User-Package-Config",
  "/webfraud/ReportingTool/Report",
  "/webfraud/ReportingTool/generate",
  "/AppFraud/Publisher",
  "/AppFraud/Dashboard/overall-summary",
  "/AppFraud/contributing-publishers/original",
  "/AppFraud/contributing-publishers/reattribution",
 
  "/webfraud/Configuration/Ad-manager-apiAccess",

  "/AppFraud/ReportingTool/Generate",
  "/AppFraud/ReportingTool/Report",
  "/AppFraud/ReportingTool/Mail",
];

export function MFTopBar({
  isExpanded,
  onToggle,
  isCalender = true,
}: MFTopBarType) {
  const pathname = usePathname();
  const { isDarkMode, toggleTheme } = useTheme();

  // Add console.log to debug the actual pathname
  // console.log('Current pathname:', pathname);

  // Check specifically for WhiteListing-IVT-Category page
  const isWhiteListingPage =
    pathname === "/webfraud/Configuration/WhiteListing-IVT-Category";
    const isRealtimeProtection =
     pathname ===  "/webfraud/Configuration/Real-Time-Protection";
  const isCallRecommendationPage =
    pathname === "/webfraud/Configuration/Call-Recommendation";
  const isGeneratePage = pathname === "/webfraud/ReportingTool/generate";
  // Check if the current path is enabled
  const isEnabled = enable.some((path) => pathname.includes(path));

  return (
    <div className="shadow-blue-gray-900/5 col-span-2 h-auto bg-background dark:bg-gray-900 dark:text-white w-full p-2">
      <div className="flex flex-col sm:flex-row items-center gap-2 w-full">
        <Button
          title="Toggle Menu"
          variant="ghost"
          className="w-full sm:w-14 rounded-md border text-center dark:bg-gray-900 dark:text-white"
          size="icon"
          onClick={onToggle}
        >
          {isExpanded ? <PanelLeftOpen /> : <PanelLeftClose />}
        </Button>

        {isEnabled && (
          <div className="flex flex-col sm:flex-row gap-2 w-full">
            {/* Package Select - Always show for enabled pages */}
            <div className="w-full sm:w-auto">
              <PackageSelect />
            </div>

            {/* Date Range Picker - Hide for WhiteListing and CallRecommendation pages */}
            {!isWhiteListingPage && !isCallRecommendationPage && !isGeneratePage && !isRealtimeProtection && (
              <div className="w-full sm:w-auto">
                <MFDateRangePicker className="rounded-md border text-body dark:bg-background  w-full" />
              </div>
            )}
          </div>
        )}

        <div className="ml-auto flex items-center gap-2 w-full sm:w-auto justify-between">
          {/* Theme Toggle Button */}
          <Button
            onClick={toggleTheme}
            variant="ghost"
            size="icon"
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="rounded-md border"
          >
            {isDarkMode ? <Moon /> : <Sun />}
          </Button>

          {/* User PopUp */}
          <UserPopUp />
        </div>
      </div>
    </div>
  );
}

function UserPopUp() {
  const [Uname, setUname] = useState("");

  useEffect(() => {
    const { username } = getToken();
    setUname(username);
  }, []);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          className="ml-auto mr-2 rounded-md border"
          variant="ghost"
          size="icon"
          title="User"
        >
          <User />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="mr-4 w-fit overflow-clip p-0">
        <div className="flex flex-col">
          <div className="bg-slate-200 p-4 dark:bg-slate-700">
            <p className="text-header">{Uname}</p>
            <p className="text-body">mail@mfilterit.com</p>
          </div>
          <ul className="flex justify-between gap-2 px-4 py-2">
            <li>
              <Link href="/user-details">
                <Button title="Settings" variant="ghost" size="icon">
                  <Settings />
                </Button>
              </Link>
            </li>
            <li className="hover:text-red-500">
              <SignOutButton />
            </li>
          </ul>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function PackageSelect({ compact = false }: { compact?: boolean }) {
  const [packages, setPackages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { selectedPackage, setSelectedPackage } = usePackage();

  useEffect(() => {
    const fetchPackages = async () => {
      setIsLoading(true);
      try {
        const token = sessionStorage.getItem("IDToken");
        const response = await fetch(
          "https://central-apis-dev.mfilterit.net/dev/api/v1/web/performance/filters/packages",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: token || "",
            },
            body: JSON.stringify({}),
          }
        );
        const data = await response.json();

        // if (Array.isArray(data)) {
        //   setPackages(data);

        //   if (!selectedPackage) {
        //     const savedPackage = localStorage.getItem("selectedPackage");
        //     const packageToSelect =
        //       savedPackage && data.includes(savedPackage)
        //         ? savedPackage
        //         : data[0];

        //     setSelectedPackage(packageToSelect);
        //   }
       // }
       // Hard coded value
        if (Array.isArray(data)) {
       const hardcodedPackages = [
  "com.test_deepshikha__master__config",
  "com.test_1"
];

        // ✅ Add the hardcoded package if not already present
        const uniquePackages = data.includes(hardcodedPackages)
          ? data
          : [...data, ...hardcodedPackages];
//console.log("formatted ",uniquePackages);

        setPackages(uniquePackages);

        if (!selectedPackage) {
          const savedPackage = localStorage.getItem("selectedPackage");
          const packageToSelect =
            savedPackage && uniquePackages.includes(savedPackage)
              ? savedPackage
              : uniquePackages[0];
           
          setSelectedPackage(packageToSelect);
        }
      }
      } catch (error) {
        console.error("Error fetching packages:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const items = packages.map((pkg) => ({
    title: pkg,
    value: pkg,
  }));

  const handlePackageChange = (value: string) => {
    console.log("Package changed to:", value);
    setSelectedPackage(value);
    localStorage.setItem("selectedPackage", value);
  };

  return (
    <MFSingleSelect
      items={items}
      placeholder={isLoading ? "Loading..." : "Select Package"}
      title={<> {compact ? selectedPackage?.slice(0, 8) + "..." : selectedPackage}</>}
      className="max-w-40"
      value={selectedPackage}
      onValueChange={handlePackageChange}
    />
  );
}
