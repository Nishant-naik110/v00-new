"use client"

import ResizableTable, { type Column } from "@/components/mf/ReportingToolTable"
import type React from "react"
import { useState, useEffect,useMemo, useCallback } from "react"
import Endpoint from "../../common/endpoint"
import { useRouter } from "next/navigation"
import ToastContent, { type ToastType } from "@/components/mf/ToastContent"
import ReusableDialog from "@/components/ui/dialogUserMangement";
import DeleteDialog from '@/components/ui/deletedialog';
import { useUserListQuery, useProductListQuery, useRoleListQuery, usePackageListQuery, useCreateUserMutation, useEditUserMutation, useDeleteUserMutation } from '../queries/product-mapping'
import { Switch } from "@/components/ui/switch";
import axios from "axios";
import { AxiosError } from "axios";
import { z } from "zod";
import { type UserData as ApiUserData } from '../queries/product-mapping';
import { useForm } from 'react-hook-form';

// Update type definitions at the top
type FieldType = "input" | "select" | "switch";
type FieldLayout = "half" | "full";

interface Field {
  name: string;
  label: string;
  type: FieldType;
  disabled?: boolean;
  options?: Array<{ value: string; label: string }>;
  onDependencyChange?: (value: string) => void;
  dependsOn?: string;
  layout?: FieldLayout;
  className?: string;
  validation?: {
    pattern?: {
      value: RegExp;
      message: string;
    };
    required?: string;
  };
}

interface RoleData {
  Role: string;
  Product: string;
  Packages: string[];
}

interface UserData {
  _id: string;
  Name: string;
  Email: string;
  Phone?: string;
  Gender?: string;
  Status?: boolean;
  LastLogin?: string;
  Products?: Array<string | SelectOption>;
  Roles?: Array<{
    Role: string | SelectOption;
    Product: string;
    Packages: Array<string | SelectOption>;
  }>;
}

interface AdGrpRowData {
  _id: string;
  Name: string;
  Email: string;
  Phone?: string;
  Gender: string;
  Status: string;
  LastLogin: string;
  isLoading?: boolean;
}

// Add package type
interface PackageUser {
  Package_Name: string;
}

// Add role and package interfaces
interface RoleOption {
  value: string; // Role ID
  label: string; // Role Alias
  _id?: string;
  Alias?: string;
}

interface PackageOption extends SelectOption {
  Package_Name?: string;
}

interface SelectOption {
  value: string;
  label: string;
}

interface ProductOption extends SelectOption {
  Product_Name?: string;
}

interface TableDataType {
  _id: string;
  Name: string;
  Email: string;
  Gender: string;
  Status: string;
  LastLogin: string;
  Products: string;
  Roles: string;
  [key: string]: string; // Add index signature for compatibility
}

interface TableData {
  [key: string]: string | number;
  _id: string;
  Name: string;
  Email: string;
  Phone: string;
  Gender: string;
  Status: string;
  LastLogin: string;
  Products: string;
  Roles: string;
}

interface RoleResponse {
  _id: string;
  Alias: string;
}

interface PackageApiResponse {
  Package_Name: string;
}

interface ProductApiResponse {
  Product_Name: string;
  value?: string;
  label?: string;
}

const CampaignOverviewPage: React.FC = (): React.ReactNode => {
  const router = useRouter()
  const [RowCount, setRowCount] = useState(0);
  const [rowToDelete, setRowToDelete] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Record<string, string>>({})
  const [dialogMode, setDialogMode] = useState<"create" | "edit" | "view">("create")
  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedReport, setSelectedReport] = useState<Record<string, string | number> | null>(null)
  const [tableData, setTableData] = useState<AdGrpRowData[]>([])
  const [productList, setProductList] = useState<SelectOption[]>([])
  const [roleList, setRoleList] = useState<SelectOption[]>([])
  const [packageList, setPackageList] = useState<SelectOption[]>([])
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEditProduct, setSelectedEditProduct] = useState("");
  const [viewProduct, setViewProduct] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchText, setSearchText] = useState('');
       const [page, setPage] = useState(1);
       const [limit, setLimit] = useState(10);
   const toQueryString = (params: Record<string, string>) =>
  new URLSearchParams(params).toString();
  const [toastData, setToastData] = useState<{
    type: ToastType
    title: string
    description?: string
    variant?: "default" | "destructive" | null
  } | null>(null)

  // Replace useApiCall with the new query hooks
   const userListQuery = useUserListQuery({ search: searchText,
    page,
    limit,});
  const { data: userList, refetch, isLoading } = useUserListQuery({
    search: searchText,
    page,
    limit,
  });   const productListQuery = useProductListQuery();
  const roleListQuery = useRoleListQuery(selectedEditProduct);
  const packageListQuery = usePackageListQuery(selectedEditProduct);
  const editUserMutation = useEditUserMutation();
  const deleteUserMutation = useDeleteUserMutation();
  const createUserMutation = useCreateUserMutation();
  // Update userData state to use the imported type
  const [userData, setUserData] = useState<{
    users: ApiUserData[];
    totalUsers: number;
    hasError: boolean;
    errorMessage: string;
  }>({
    users: [],
    totalUsers: 0,
    hasError: false,
    errorMessage: ''
  });

  // Update handleAddUser to transform product data correctly
  const handleAddUser = () => {
    console.log("handleAddUser called");
    
    // Set dialog mode and open immediately
    setDialogMode("create");
    setSelectedUser({
      name: "",
      email: "",
      gender: "",
      phone: "",
       status: "false",
      products: "",
      roles: "",
      Package_Name: ""
    });
    setDialogOpen(true);

    // Fetch and transform products list
    productListQuery.refetch().then((result) => {
      if (result.data && Array.isArray(result.data)) {
        // Transform string array to SelectOption format
        const transformedProducts = result.data.map(product => {
          const value = typeof product === 'string' ? product : (product.value || '');
          const label = typeof product === 'string' ? product : (product.label || '');
          return { 
            value: String(value), 
            label: String(label) 
          };
        });
        console.log("Transformed products:", transformedProducts);
        setProductList(transformedProducts);
      }
    }).catch(error => {
      console.error("Error fetching products:", error);
      setToastData({
        type: "error",
        title: "Error",
        description: "Failed to fetch products"
      });
    });
  };

  // Update handleProductChange to only clear dependent fields
 const handleProductChange = async (productName: string) => {
  // Always clear role and package when product changes
// setSelectedUser(prev => {
//   const updated = {
//     ...prev, // Should keep all existing fields
//     products: productName,
//     roles: "",
//     Package_Name: ""
//   };
//   console.log("Updated selectedUser:", updated);
//   return updated;
// });
  // Clear dropdown options
  setRoleList([]);
  setPackageList([]);

  if (!productName) return; // Exit early if empty

  try {
    const token = sessionStorage.getItem("IDToken") || "";

    // Parallel fetch for role and package options
    const [roles, packages] = await Promise.all([
      axios.post(`${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.ROLE_LIST}`,
        { product_name: productName },
        { headers: { Authorization: token } }
      ),
      axios.post(`${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.PACKAGE}`,
        { product_name: productName },
        { headers: { Authorization: token } }
      )
    ]);

    setRoleList(roles.data.map(role => ({
      value: role._id,
      label: role.Alias || role._id
    })));

    setPackageList(packages.data.map(pkg => ({
      value: typeof pkg === 'string' ? pkg : pkg.Package_Name,
      label: typeof pkg === 'string' ? pkg : pkg.Package_Name
    })));

  } catch (error) {
    console.error("Failed to load dependencies:", error);
    setToastData({
      type: "error",
      title: "Load Error",
      description: "Failed to load role/package options"
    });
  }
};


// Usage in your component
// useEffect(() => {
//   if (dialogMode === "create") {
//     resetForm(); // Clear all fields when in create mode
//   }
// }, [dialogMode]);

  // Add helper function to safely transform data
  const transformToSelectOptions = (data: unknown): SelectOption[] => {
    if (!Array.isArray(data)) return [];
    
    return data.map(item => {
      if (typeof item === 'object' && item !== null) {
        if ('_id' in item && 'Alias' in item) {
          return {
            value: String(item._id || ''),
            label: String(item.Alias || '')
          };
        }
        if ('Package_Name' in item) {
          const pkgName = String(item.Package_Name || '');
          return {
            value: pkgName,
            label: pkgName
          };
        }
      }
      return null;
    })
    .filter((option): option is SelectOption => 
      option !== null && 
      typeof option.value === 'string' && 
      typeof option.label === 'string' &&
      option.value !== '' && 
      option.label !== ''
    );
  };

  // Update effects with proper type handling
  useEffect(() => {
    if (roleListQuery.data) {
      console.log("Role List Data:", roleListQuery.data);
      const transformedRoles = (roleListQuery.data as unknown as RoleResponse[]).map(role => ({
        value: role._id || '',
        label: role.Alias || role._id || ''
      }));
      setRoleList(transformedRoles);
    } else {
      setRoleList([]);
    }
  }, [roleListQuery.data]);

  useEffect(() => {
    if (packageListQuery.data) {
      console.log("Package List Data:", packageListQuery.data);
      const transformedPackages = (packageListQuery.data as unknown as string[]).map(pkg => ({
        value: pkg,
        label: pkg
      }));
      setPackageList(transformedPackages);
    } else {
      setPackageList([]);
    }
  }, [packageListQuery.data]);

  // Add a helper function to safely convert values to string
  const safeToString = (value: any): string => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (Array.isArray(value)) {
      return value.map(v => safeToString(v)).join(', ');
    }
    if (typeof value === 'object') {
      if (value.Alias) return value.Alias;
      if (value.name) return value.name;
      if (value.label) return value.label;
      return JSON.stringify(value);
    }
    return String(value);
  };

  // Helper function to safely join array or return string
  const safeJoin = (value: string | string[]): string => {
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    return value || '-';
  };

  // Update processUserData to handle user list changes and maintain consistency
  const processUserData = useCallback(() => {
    try {
      if (!userListQuery.data) {
        console.warn("No user data available from query");
        setUserData(prev => ({ ...prev, hasError: true }));
        setTableData([]);
        return;
      }

      const data = userListQuery.data;
      console.log("Raw user data received:", data);

      if (!Array.isArray(data)) {
        console.warn("User data is not an array:", data);
        setUserData(prev => ({ 
          ...prev, 
          hasError: true,
        }));
        setTableData([]);
        return;
      }

      // Sort data by creation time (assuming _id contains timestamp)
      const sortedData = [...data].sort((a, b) => {
        // MongoDB ObjectIDs contain a timestamp in the first 4 bytes
        const timestampA = parseInt(a._id.substring(0, 8), 16);
        const timestampB = parseInt(b._id.substring(0, 8), 16);
        return timestampB - timestampA; // Most recent first
      });

      // Transform the user data to match table format
      const transformedData = sortedData.map(user => {
        const transformed = {
          _id: user._id,
          Name: user.Name || "-",
          Email: user.Email || "-",
          Phone: user.Phone || "-",
          Gender: "-",
          Status: "false",
          LastLogin: "-"
        };
        return transformed;
      });

      console.log("Transformed and sorted table data:", transformedData);
      setTableData(transformedData);
      
      setUserData({
        users: sortedData,
        totalUsers: sortedData.length,
        hasError: false,
        errorMessage: ''
      });

    } catch (error) {
      console.error("Error processing user data:", error);
      setUserData(prev => ({
        ...prev,
        hasError: true,
      }));
      setTableData([]);
    }
  }, [userListQuery.data]);

  // Add effect to ensure data is loaded on mount and handle refetching
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        // Force a fresh fetch on mount
        await userListQuery.refetch();
      } catch (error) {
        console.error("Error loading initial data:", error);
      }
    };

    loadInitialData();
  }, []); // Run only on mount

  // Add effect to process data when query result changes
  useEffect(() => {
    if (userListQuery.data) {
    processUserData();
    }
  }, [userListQuery.data, processUserData]);

  // Update getDialogFields to ensure view mode fields are correct
  const getDialogFields = (): Field[] => {
    const baseFields: Field[] = [
      { 
        name: "name", 
        label: "User Name", 
        type: "input" as FieldType,
        disabled: dialogMode === "view",
        validation: {
          required: "User Name is required"
        }
      },
      { 
        name: "email", 
        label: "Email", 
        type: "input" as FieldType,
        disabled: dialogMode === "edit" || dialogMode === "view",
        validation: {
          required: "Email is required"
        }
      },
      { 
        name: "phone", 
        label: "Phone", 
        type: "input" as FieldType,
        disabled: dialogMode === "view",
        validation: {
          pattern: {
            value: /^[0-9]{10}$/,
            message: "Phone number must be exactly 10 digits"
          },
          required: "Phone number is required"
        }
      },
      { 
        name: "gender", 
        label: "Gender", 
        type: "select" as FieldType,
        options: [
          { value: "Male", label: "Male" },
          { value: "Female", label: "Female" }
        ],
        disabled: dialogMode === "view",
        validation: {
          required: "Gender is required"
        }
      },
      { 
        name: "status", 
        label: "Status", 
        type: "switch" ,
        disabled: dialogMode === "view"
      }
    ];

    // Add product fields only for create mode
    const productFields: Field[] = dialogMode === "create" ? [
      { 
        name: "products", 
        label: "Products", 
        type: "select" as FieldType,
        options: productList.map(item => ({
          value: item.value.toString(),
          label: item.label.toString()
        })),
        onDependencyChange: handleProductChange,
        validation: {
          required: "Product is required"
        }
      },
      { 
        name: "roles", 
        label: "Roles", 
        type: "select" as FieldType,
        options: roleList.map(item => ({
          value: item.value.toString(),
          label: item.label.toString()
        })),
        dependsOn: "products",
        validation: {
          required: "Role is required"
        }
      },
      { 
        name: "Package_Name", 
        label: "Package Name", 
        type: "select" as FieldType,
        options: packageList.map(item => ({
          value: item.value.toString(),
          label: item.label.toString()
        })),
        dependsOn: "products",
        validation: {
          required: "Package is required"
        }
      }
    ] : [];

    if (dialogMode === "create") {
      return [...baseFields, ...productFields];
    } else if (dialogMode === "edit") {
      return baseFields; // Only return base fields for edit mode
    } else { // view mode
      return baseFields; // Only return base fields for view mode
    }
  };

  // Update table data transformation to ensure all fields are strings or numbers
  const transformTableData = (data: AdGrpRowData[]): Record<string, string | number>[] => {
    return data.map(item => ({
      _id: item._id,
      Name: item.Name,
      Email: item.Email,
      Phone: typeof item.Phone === 'boolean' ? '-' : (item.Phone || "-"),
      Gender: item.Gender || "-",
      Status: item.Status,
      LastLogin: item.LastLogin || "-",
      isLoading: item.isLoading ? "true" : "false" // Convert boolean to string
    }));
  };

  // Update table columns to show all fields
  const adgrpcolumns: Column<Record<string, string | number>>[] = [
    {
      title: "Name",
      key: "Name",
      render: (data) => <div className="text-left">{data.Name}</div>,
    },
    {
      title: "Email",
      key: "Email",
      render: (data) => <div className="text-left">{data.Email}</div>,
    },
    {
      title: "Phone",
      key: "Phone",
      render: (data) => <div className="text-center">{data.Phone || "-"}</div>,
    },
    {
      title: "Gender",
      key: "Gender",
      render: (data) => <div className="text-center">{data.Gender || "-"}</div>,
    },
    {
      title: "Last Login",
      key: "LastLogin",
      render: (data) => <div className="text-center">{data.LastLogin || "-"}</div>,
    },
    {
      title: "Status",
      key: "Status",
      render: (data) => (
        <div className="text-center">
          <Switch 
            checked={data.Status === "true"} 
            disabled={true}
            className="data-[state=checked]:bg-green-500"
          />
        </div>
      ),
    }
  ];

 const handleDelete = (item: Record<string, string | number>) => {
  
  setRowToDelete( item._id as string);
  setDeleteDialogOpen(true);
};

const confirmDelete = async () => {
  if (!rowToDelete) return;

  try {
    const result = await deleteUserMutation.mutateAsync(rowToDelete);
    
    setToastData({
      type: "success",
      title: "Success",
      description: result.message || "User deleted successfully",
      variant: "default"
    });

    setDeleteDialogOpen(false);
    setRowToDelete(null);
    
    // Refetch user list
    await refetchUserList();
  } catch (error: any) {
    console.error("Delete error:", error);
    setToastData({
      type: "error",
      title: "Error",
      description: error.message || "Failed to delete user"
    });
  }
};
  // Replace CreateUserApi with proper mutation

  const resetForm = () => {
    setSelectedUser({
      name: "",
      email: "",
      phone: "",
      gender: "",
      status: "false",
      lastLogin: "",
      products: "",
      roles: "",
      Package_Name: ""
    });
    setSelectedEditProduct("");
    setRoleList([]);
    setPackageList([]);
    //setViewProduct(false);
  };

  // Memoized table data
const tableDatas = useMemo(() => {
return (userList?.data ?? []).map((user) => ({
_id: user._id,
Name: user.Name || '-',
Email: user.Email || '-',
Phone: user.Phone || '-',
Gender: user.Gender || '-',
Status: typeof user.Status === "boolean" && user.Status ? "true" : "false",
Products: user.Products?.join(', ') || '-',
Package_Name: user.Packages || '-',
Roles: user.Roles?.map((r) => r.Role).join(', ') || '-'
}));
}, [userList]);

const totalPages = userList?.total_pages ?? 1;
// Form handling
const formMethods = useForm({
defaultValues: {
name: '',
email: '',
phone: '',
gender: '',
status: false,
products: '',
roles: '',
Package_Name: ''
}
});


   const handleSubmit = async (data: Record<string, any>) => {
setIsSubmitting(true);

try {
if (dialogMode === 'create') {
 const userPayload = {
          Name: data.name,
          Email: data.email,
          Phone: data.phone,
          Gender: data.gender,
           Status: data.status ? "" : "true",
          Roles: [{
            Role: data.roles,
            Package: data.Package_Name ? [data.Package_Name] : [],
            Product: data.products
          }]
        };
     //   console.log("payload of user",userPayload);


await createUserMutation.mutateAsync(userPayload);
setPage(1);
setToastData({
type: "success",
title: "Success",
description: "User created successfully",
variant: "default"
});

} else if (dialogMode === 'edit' && selectedUser._id) {
const editPayload = {
id: selectedUser._id,
payload: {
Email: data.email,
Name: data.name,
Phone: data.phone,
Gender: data.gender
}
};


await editUserMutation.mutateAsync(editPayload);
setToastData({
type: "success",
title: "Success",
description: "User updated successfully",
variant: "default"
});
}

await refetch();
setDialogOpen(false);
resetForm();
} catch (error: any) {
setToastData({
type: "error",
title: "Error",
description: error?.response?.data?.message || error.message
});
} finally {
setIsSubmitting(false);
}
};
  // ✅ USER CONFIG - Product Mapping Button (just navigate)
  // const handleProductMapping = () => {
  //   router.push('/webfraud/User-Management/Product_Mapping');
  // };

  // Update handleEdit to original version
  const handleEdit = (item: Record<string, string | number>) => {
    setDialogMode("edit");
    console.log("Edit clicked - Row data:", item);
    
    // Transform the data to match the field names in the form
    const editData = {
      _id: item._id?.toString() || '',
      name: item.Name?.toString() || '',
      email: item.Email?.toString() || '',
      phone: item.Phone?.toString() || '',
      gender: item.Gender?.toString() || '',
      status: item.Status?.toString() || 'inactive'
    };

    //console.log("Processed edit data:", editData);
    setSelectedUser(editData);
    setDialogOpen(true);
  };

  // Update handleView function
  const handleView = (item: Record<string, string | number>) => {
  //  console.log("View clicked - Raw data:", item);
    setDialogMode("view");
    setViewProduct(false);
    
    // Transform the data to match the field names in the form
    const viewData = {
      _id: item._id?.toString() || '',
      name: item.Name?.toString() || '',
      email: item.Email?.toString() || '',
      phone: item.Phone?.toString() || '',
      gender: item.Gender?.toString() || '',
      status: item.Status?.toString() || 'inactive',
      lastLogin: item.LastLogin?.toString() || '-',
    };

 //   console.log("Transformed view data:", viewData);
    setSelectedUser(viewData);
    setDialogOpen(true);
  };

  // Add effect to monitor dialog state and data
  useEffect(() => {
    if (dialogOpen && dialogMode === "view") {
   //   console.log("Dialog opened with data:", selectedUser);
    }
  }, [dialogOpen, dialogMode, selectedUser]);

  // Add effect to handle viewProduct toggle
  useEffect(() => {
    if (viewProduct && selectedEditProduct) {
      // Fetch roles and packages when viewProduct is enabled
      handleProductChange(selectedEditProduct);
    }
  }, [viewProduct, selectedEditProduct]);

  // Add effect to monitor selectedUser changes
  useEffect(() => {
  //  console.log("Selected user data:", selectedUser);
  }, [selectedUser]);

  const handleSend = (item: Record<string, string | number>) => {
    setSelectedReport(item)
    setEmailModalOpen(true)
  }

  // Update handleRefetch to use query refetch
  const refetchUserList = async () => {
    await userListQuery.refetch();
  };

  // Add effect to monitor userListQuery state
  useEffect(() => {
  //  console.log("UserListQuery state:", {
    //   isLoading: userListQuery.isLoading,
    //   isError: userListQuery.isError,
    //   dataLength: userListQuery.data?.length || 0
    // });
  }, [userListQuery.isLoading, userListQuery.isError, userListQuery.data]);

  // Add effect to monitor table data changes
  useEffect(() => {
    // console.log("Table data updated:", {
    //   length: tableData.length,
    //   lastItem: tableData[tableData.length - 1]
    // });
  }, [tableData]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-4">
        <div className="min-h-[500px] relative">
          <ResizableTable
             columns={adgrpcolumns}
             data={tableDatas}
             isPaginated={true}
             isLoading={isLoading}
             headerColor="#DCDCDC"
             isSearchable={true}
             setSearchTerm={setSearchText}
             SearchTerm={searchText}
             isDelete={true}
             onDelete={handleDelete}
             isEdit={true}
             onLimitChange={(newLimit: number) => setLimit(newLimit)}
             onPageChangeP={(newPage: number) => setPage(newPage)}
             totalPages={totalPages}
             onEdit={handleEdit}
             isView={true}
             onView={handleView}
             isTableDownload={false}
             isUserTable={true}
             handleAddUser={handleAddUser}
             handleProductMapping={() => router.push('/webfraud/User-Management/Product_Mapping')}
             height={400}
                   />
        </div>
      </div>
        {toastData && (
        <ToastContent
          type={toastData.type}
          title={toastData.title}
          description={toastData.description}
          variant={toastData.variant}
        />
      )}
      <ReusableDialog
        open={dialogOpen}
        setOpen={(open) => {
        setDialogOpen(open);
          if (!open) {
            resetForm();
          }
        }}        
        onSubmit={handleSubmit}
        DialogTitles={dialogMode === "create" ? "Create User" : dialogMode === "edit" ? "Edit User" : "User Details"}
        fields={getDialogFields()}
        defaultValues={selectedUser}
        dialogMode={dialogMode}
        isViewMode={dialogMode === "view"}
        viewProduct={!viewProduct}
        setViewProduct={setViewProduct}
        isSubmitting={isSubmitting}
        buttonClass="bg-primary hover:bg-primary text-white"
      />
        <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete User"
        description="Are you sure you want to delete.?"
      />
    </div>
  )
}

export default CampaignOverviewPage
