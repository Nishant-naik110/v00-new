"use client";
import clsx from "clsx";
import { ChevronDown, Dot, Globe,LayoutDashboard,Settings,Download,NotebookPen,NotepadText,Mails } from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import React, { useState } from "react";
import { Button } from "../ui/button";

type MenuItem = {
  title: string;
  icon: React.ReactNode;
  subMenu?: MenuItem[];
  route?: string;
};

const menu: MenuItem[] = [
    {
      title: "Web Fraud",
      icon: <Globe size={18} />,
      subMenu: [
        {
          title: "Dashboard",
          icon: "",
          subMenu: [
            {
              title: "Overall-Summary",
              icon: "",
              subMenu: [],
              route:
                "/webfraud/Dashboard/overall-summary",
            },
            {
              title: "Overall-Summary1",
              icon: "",
              subMenu: [],
              route:
                "/webfraud/Dashboard/overall-summary1",
            },
            {
              title: "Validation Insight",
              icon: "",
              subMenu: [],
              route:
                "/webfraud/Dashboard/validation-insight",
            },
            {
              title: "Analysis Insights",
              icon: "",
              subMenu: [],
              route:
                "/webfraud/Dashboard/analysis-insights",
            },
            {
              title: "Traffic Insights",
              icon: "",
              subMenu: [],
              route:
                "/webfraud/Dashboard/traffic-insights",
            },
            {
              title: "Actionable Insights",
              icon: "",
              subMenu: [],
              route:
                "/webfraud/Dashboard/actionable-insights",
            },
          ],
        },
        {
          title: "Configuration",
          icon:"" ,
          subMenu: [
            {
              title: "WhiteListing IVT Category",
              icon: "",
              subMenu: [],
              route:
                "/webfraud/Configuration/WhiteListing-IVT-Category",
            },
            {
              title: "Real Time Protection",
              icon: "",
              subMenu: [],
              route:
                "/webfraud/Configuration/Real-Time-Protection",
            },
            {
              title: "Call Recommendation",
              icon: "",
              subMenu: [],
              route:
                "/webfraud/Configuration/Call-Recommendation",
            },
            {
              title: "AD Manager",
              icon: "",
              subMenu: [],
              route:
                "/webfraud/Configuration/Ad-manager-apiAccess",
            }
          ],
        },
            {
              title: "Download IVT Report",
              icon: "",
              subMenu: [
            {
              title: "Campaign Wise",
              icon: "",
              subMenu: [],
              route:
                "/webfraud/Download-Ivt-Report/Campaign-wise",
            },
            {
              title: "Landing Page Wise",
              icon: "",
              subMenu: [],
              route:
                "/webfraud/Download-Ivt-Report/LandingPage-wise",
            },
        ]
      },
      {
      title: "User Management",
              icon: "",
              subMenu: [
                {
                  title: "Users Config",
                  icon: "",
                  subMenu: [],
                  route:
                    "/webfraud/User-Management/Users-Config",
                },
                {
                  title: "Package Config",
                  icon: "",
                  subMenu: [],
                  route:
                    "/webfraud/User-Management/Package-Config",
                },
                // {
                //   title: "User Package Config",
                //   icon: "",
                //   subMenu: [],
                //   route:
                //     "/webfraud/User-Management/User-Package-Config",
                // },

              ],
            
      }
    ],
  },
  {
    title: "Reporting Tool",
    icon: "",
    subMenu: [
      {
        title: "Report",
        icon: "",
        subMenu: [],
        route:
          "/webfraud/ReportingTool/Report",
      },
      {
        title: "Mail",
        icon: "",
        subMenu: [],
        route:
          "/webfraud/ReportingTool/Mail",
      },
     
    //   {
    //     title: "Ad Group Overview",
    //     icon: "",
    //     subMenu: [],
    //     route:
    //       "/unified-ad-manager/insights-and-performance/ad-group-overview",
    //   },
    //   {
    //     title: "Keyword Overview",
    //     icon: "",
    //     subMenu: [],
    //     route:
    //       "/unified-ad-manager/insights-and-performance/keyword-overview",
    //   },
    //   {
    //     title: "Product Overview",
    //     icon: "",
    //     subMenu: [],
    //     route:
    //       "/unified-ad-manager/insights-and-performance/product-overview",
    //   },
    ],
  },
  {
    title: "App Analytics",
    icon: <Globe size={18} />,
    subMenu: [
      {
        title: "Dashboard",
        icon: "",
        subMenu: [
          
          {
            title: "Overall Summary",
            icon: "",
            subMenu: [],
            route:
              "/AppFraud/Dashboard/overall-summary",
          },
          // {
          //   title: "Validation Insight",
          //   icon: "",
          //   subMenu: [],
          //   route:
          //     "/AppFraud/Dashboard/validation-insight",
          // },
        
        
        ],

      },
     
      {
        title: "Contributing Publishers",
        icon: "",
        subMenu: [
          
          // {
          //   title: "Overall-Summary1",
          //   icon: "",
          //   subMenu: [],
          //   route:
          //     "/webfraud/Dashboard/overall-summary1",
          // },
          // {
          //   title: "Validation Insight",
          //   icon: "",
          //   subMenu: [],
          //   route:
          //     "/webfraud/Dashboard/validation-insight",
          // },
          {
            title: "Original ",
            icon: "",
            subMenu: [],
            route:
              "/AppFraud/contributing-publishers/original",
          },
          {
            title: "Reattribution ",
            icon: "",
            subMenu: [],
            route:
              "/AppFraud/contributing-publishers/reattribution",
          },
        
        ],

      },
      // {
      //   title: "Publisher",
      //   icon: "",
      //   subMenu: [],
      //   route: "/AppFraud/Publisher",
      // },
      {
        title: "Reporting Tool",
        icon: "",
        subMenu: [
          
          {
            title: "Report",
            icon: "",
            subMenu: [],
            route:
              "/AppFraud/ReportingTool/Report",
          },
          {
            title: "Mail",
            icon: "",
            subMenu: [],
            route:
              "/AppFraud/ReportingTool/Mail",
          },
          // {
          //   title: "Generate Report",
          //   icon: "",
          //   subMenu: [],
          //   route:
          //     "/AppFraud/ReportingTool/Generate",
          // }
        
        
        ],

      },
    ],
   
  },
];

function MFWebFraudAsideMenu({
  isExpanded = true,
  onHover = (e: boolean) => console.log(e),
  theme = "light", // Default theme
}) {

  const router = useRouter();

  return (
    <div
      className={clsx(
        "z-49 flex h-full flex-col bg-clip-border text-gray-300 shadow-xl transition-all",
        {
          "bg-gray-900": theme === "dark",
          "bg-secondary": theme === "light",
          "fixed bottom-0 left-0 top-14 w-[14rem] max-w-[14rem] p-2 md:relative md:top-auto": // Changed absolute to fixed
            isExpanded,
          "w-0 max-w-[4rem] md:w-full md:p-1": !isExpanded,
        },
      )}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      <nav className="text-blue-gray-700 flex flex-col gap-1 overflow-auto font-sans text-base font-normal">
        {menu.map((v, i) => (
          <MenuItem key={i} {...v} isExpanded={isExpanded} theme={theme} />
        ))}
      </nav>

      <div className="mx-auto mt-auto">
        {/* {isExpanded && <Button className="mb-4" onClick={() => router.push('/unified-ad-manager/campaign')}>Unified Ad Manager</Button>} */}
        <h5 className="text-blue-gray-900 block font-sans text-xl font-semibold leading-snug tracking-normal antialiased delay-300">
          {isExpanded && (
            <Image
              src="https://infringementportalcontent.mfilterit.com/images/media/logos/mfilterit-white-logo.png"
              alt="logo"
              width={200}
              height={30}
            />
          )}
          {!isExpanded && (
            <Image
              src="https://infringementportalcontent.mfilterit.com/images/Icon.png"
              alt="logo"
              width={50}
              height={30}
            />
          )}
        </h5>
      </div>
    </div>
  );
}

export default MFWebFraudAsideMenu;

type MenuItemProps = MenuItem & { isExpanded?: boolean; theme?: string };

function MenuItem({
  title = "Dashboard",
  icon = "",
  route,
  subMenu = [],
  isExpanded,
  theme,
}: MenuItemProps) {
  const [Open, setOpen] = useState(true);
  const pathName = usePathname();
  const router = useRouter();

  return (
    <div className="relative my-1 block w-full">
      <div
        role="button"
        className="flex overflow-hidden rounded-lg p-0 text-start leading-tight outline-none transition-all hover:bg-primary hover:bg-opacity-80"
      >
        <button
          type="button"
          className={clsx(
            "flex w-full select-none items-center border-b-0 p-1 text-left font-sans text-xl font-semibold leading-snug antialiased transition-colors",
            { "justify-start": isExpanded },
            { "justify-center": !isExpanded },
            {
              "bg-gray-700 hover:bg-primary": theme === "dark",
              "bg-secondary hover:bg-primary": theme === "light",
            },
            { "bg-primary": pathName === route },
          )}
          onClick={() => {
            if (route) router.push(route);
            setOpen(!Open);
          }}
        >
          <div className="mr-2 grid w-[18px] place-items-center">
            {icon && icon}
            {!icon && <Dot size={18} />}
          </div>
          {isExpanded && (
            <p
              title={title}
              className="mr-auto block overflow-hidden text-ellipsis whitespace-nowrap font-sans text-base font-normal leading-relaxed antialiased"
            >
              {title}
            </p>
          )}
          {subMenu.length > 0 && isExpanded && (
            <span
              className={clsx("ml-4 transition-all", { "rotate-180": !Open })}
            >
              <ChevronDown size={18} />
            </span>
          )}
        </button>
      </div>
      {subMenu.length > 0 && isExpanded && (
        <div
          className={clsx("overflow-hidden transition-all", { "h-0": Open })}
        >
          <div className="ml-2 block py-1 font-sans text-sm font-light leading-normal antialiased">
            {subMenu.map((v, i) => (
              <MenuItem key={i} {...v} isExpanded={isExpanded} theme={theme} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}