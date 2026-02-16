"use client"

import { useToast } from "@/hooks/use-toast"
import { useUserListQuery, useProductListQuery, useRoleListQuery, useListUserQuery, usePackageListQuery, useAddUserRoleMutation, useEditUserRoleMutation, useDeleteUserProductMutation } from '../queries/product-mapping'
import ToastContent from "@/components/mf/ToastContent"
import ResizableTable, { type Column } from "@/components/mf/ReportingToolTable"
import { useState, useEffect, useCallback, useMemo } from "react"
import DynamicFormDialog from "@/components/mf/RowAddingDialog"
import DeleteDialog from "@/components/ui/deletedialog"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import ReusableDialog from "@/components/ui/dialogUserMangement"

interface TableDataType {
  _id: string;
  Name: string;
  Email: string;
  Products: string;
  Role: string;
  Package: string;
  [key: string]: string;
}

interface ToastData {
  type: "success" | "error";
  title: string;
  description: string;
  variant?: 'default' | 'destructive';
}

interface RoleResponse {
  Role: string;
  Alias: string;
  _id: string;
}

interface SelectOption {
  value: string;
  label: string;
}

// Update product query type to match actual response
type ProductQueryData = SelectOption[];

const editFormSchema = z.object({
  Products: z.string().min(1, "Product is required"),
  Role: z.string().min(1, "Role is required"),
  Package: z.string().min(1, "Package is required")
})

interface RowState {
  productSelected: boolean;
  roleSelected: boolean;
  packageSelected: boolean;
  isLoading: boolean;
}

interface RowData {
  product: string;
  roleData: any[];
  packageData: any[];
}

const Product_Mapping = () => {
  const { toast } = useToast()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [rowToDelete, setRowToDelete] = useState<string | null>(null)
  const [addUserOpen, setAddUserOpen] = useState(false)
  const [tableData, setTableData] = useState<TableDataType[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [toastData, setToastData] = useState<ToastData | null>(null)
  const [selectedProduct, setSelectedProduct] = useState("")
  const [selectedUser, setSelectedUser] = useState<Record<string, string>>({})
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<"create" | "edit" | "view">("create")
  const [rowData, setRowData] = useState<Record<number, { Products: string }>>({ 0: { Products: "" } })
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [currentRowIndex, setCurrentRowIndex] = useState<number | null>(null)
  const [selectedProducts, setSelectedProducts] = useState<Record<number, string>>({})
  const [rowQueryData, setRowQueryData] = useState<Record<number, { roles: any[], packages: any[] }>>({})
  const [isLoadingRolePackage, setIsLoadingRolePackage] = useState(false)
    const [searchText, setSearchText] = useState('');
     const [page, setPage] = useState(1);
     const [limit, setLimit] = useState(10);
  // Query hooks
   const userListQuery = useUserListQuery({ search: searchText,
    page,
    limit,});
  const { data: userList, refetch, isLoading } = useUserListQuery({
    search: searchText,
    page,
    limit,
  });  
  const listUserQuery = useListUserQuery()
  const productListQuery = useProductListQuery() 
  const roleListQuery = useRoleListQuery(selectedProduct,false)
  const packageListQuery = usePackageListQuery(selectedProduct,false)
  const addUserRoleMutation = useAddUserRoleMutation()
  const editUserRoleMutation = useEditUserRoleMutation()
  const deleteUserMutation = useDeleteUserProductMutation()
 

  const editFormSchema = z.object({
  _id: z.string().optional(),      // if used internally
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  Products: z.string().min(1, "Product is required"),
  Role: z.string().min(1, "Role is required"),
  Package: z.string().optional()
});


const tableDatas = useMemo(() => {
  return (userList?.data ?? []).flatMap((user) => {
    if (!user.Roles || user.Roles.length === 0) {
      return [{
        _id: user._id,
        Name: user.Name || '-',
        Email: user.Email || '-',
        Products: '-',
        Role: '-',
        Package: '-'
      }];
    }

    return user.Roles.map((role) => ({
      _id: user._id,
      Name: user.Name || '-',
      Email: user.Email || '-',
      Products: role.Product || '-',  // singular 'Product', adjust if your data uses 'Products'
      Role: role.Role || '-',
      Package: Array.isArray(role.Packages) && role.Packages.length > 0
        ? role.Packages.join(', ')
        : role.Packages || '-' // if Packages is string, fallback else '-'
    }));
  });
}, [userList]);



  // Effect to store role and package data per row
  useEffect(() => {
    if (currentRowIndex !== null && selectedProducts[currentRowIndex]) {
      if (roleListQuery.data || packageListQuery.data) {
        setRowQueryData(prev => ({
          ...prev,
          [currentRowIndex]: {
            roles: roleListQuery.data || [],
            packages: packageListQuery.data || []
          }
        }));
      }
    }
  }, [currentRowIndex, roleListQuery.data, packageListQuery.data]);

  const handleDelete = (item: TableDataType) => {
    setRowToDelete(item._id)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!rowToDelete) return

    try {
      const result = await deleteUserMutation.mutateAsync(rowToDelete)
      setToastData({
        type: "success",
        title: "Success",
        description: result.message,
        variant: "default"
      })
      setDeleteDialogOpen(false)
      setRowToDelete(null)
    } catch (error: any) {
      setToastData({
        type: "error",
        title: "Error",
        description: error.response?.data?.message || error.message
      })
    }
  }

const editForm = useForm<z.infer<typeof editFormSchema>>({
  resolver: zodResolver(editFormSchema),
  defaultValues: {
    _id: "",
    name: "",
    email: "",
    Products: "",
    Role: "",
    Package: ""
  }
});

const { watch, register, setValue } = editForm;

const handleEdit = async (item) => {
  setDialogMode("edit");
  setDialogOpen(true);

  const userData = {
    _id: String(item._id),
    name: String(item.Name || ""),
    email: String(item.Email || ""),
    Products: String(item.Products || ""),
    Role: String(item.Role || ""),
    Package: String(item.Package || "")
  };

  setSelectedUser(userData);

  setSelectedProduct(userData.Products);

  try {
    await productListQuery.refetch();
  } catch (error) {
    console.error(error);
  } finally {
    setIsLoadingRolePackage(false);
  }

  editForm.reset(userData);
};
useEffect(() => {
  console.log("selectedproduct",selectedProduct);
  
  if (!selectedProduct) return;

  const fetchRoleAndPackage = async () => {
    try {
      await Promise.all([
        roleListQuery.refetch(),
        packageListQuery.refetch()
      ]);
    } catch (error) {
      console.error(error);
    }
  };

  fetchRoleAndPackage();
}, [selectedProduct]);

useEffect(() => {
  if (dialogOpen) {
    productListQuery.refetch();
  }
}, [dialogOpen]);

// Optimized product options with deduplication and type safety
const productOptions = useMemo(() => {
  const options: SelectOption[] = [];

  if (selectedUser?.Products) {
    const existingLabel = productListQuery.data?.find(p => p.value === selectedUser.Products)?.label;
    options.push({
      value: selectedUser.Products,
      label: existingLabel || selectedUser.Products
    });
  }

  if (productListQuery.data) {
    options.push(...productListQuery.data);
  }

  return options.filter(
    (item, index, self) => index === self.findIndex(t => t.value === item.value)
  );
}, [productListQuery.data, selectedUser?.Products]);

const roleOptions = useMemo(() => {
  const options: SelectOption[] = [];

  if (selectedUser?.Role) {
    const existingLabel = roleListQuery.data?.find(role => role.value === selectedUser.Role)?.label;
    options.push({
      value: selectedUser.Role,
      label: existingLabel || selectedUser.Role
    });
  }

  if (roleListQuery.data) {
    options.push(...roleListQuery.data);
  }

  return options.filter(
    (item, index, self) =>
      index === self.findIndex(t => t.value === item.value)
  );
}, [roleListQuery.data, selectedUser?.Role]);


const packageOptions = useMemo(() => {
  const options: SelectOption[] = [];

  if (selectedUser?.Package) {
    const existingLabel = packageListQuery.data?.find(pkg => pkg.value === selectedUser.Package)?.label;
    options.push({
      value: selectedUser.Package,
      label: existingLabel || selectedUser.Package
    });
  }

  if (packageListQuery.data) {
    options.push(...packageListQuery.data);
  }

  return options.filter(
    (item, index, self) =>
      index === self.findIndex(t => t.value === item.value)
  );
}, [packageListQuery.data, selectedUser?.Package]);


// Handle product change
const handleProductChange = async (value: string) => {
  setIsLoadingRolePackage(true);
  
  // Update form values
  editForm.setValue("Products", value);
  editForm.setValue("Role", "");
  editForm.setValue("Package", "");

  // Update selected product (will trigger role/package queries)
  setSelectedProduct(value);

  // Update selected user
  setSelectedUser(prev => ({
    ...prev,
    Products: value,
    Role: "",
    Package: ""
  }));

  // No need for manual refetch - queries will auto-update
  setIsLoadingRolePackage(false);
};
// Remove the separate useEffect for form reset - we're handling it in handleEdit


  const handleView = (item: Record<string, string | number>) => {
    setDialogMode("view");
    setSelectedUser({
      name: String(item.Name || ""),
      email: String(item.Email || ""),
      product: String(item.Products || ""),
      role: String(item.Role || ""),
      package: String(item.Package || "")
    });
    setDialogOpen(true)
  }

  
  const handleDynamicFieldChange = (fieldName: string, value: string, rowIndex: number, formSetValue: any) => {
    if (fieldName === "Products") {
      console.log(`Product Change - Row ${rowIndex}:`, {
        newValue: value,
        currentProducts: selectedProducts,
        currentRowIndex: rowIndex
      });
      
      setCurrentRowIndex(rowIndex);
      
      setSelectedProducts(prev => {
        const newProducts = { ...prev };
        console.log(`Checking product change for row ${rowIndex}:`, {
          previousProduct: newProducts[rowIndex],
          newProduct: value,
          willClear: newProducts[rowIndex] !== value
        });
        
        if (newProducts[rowIndex] !== value) {
          formSetValue(`fields.${rowIndex}.Role`, "");
          formSetValue(`fields.${rowIndex}.Package`, "");
          // Clear stored query data for this row when product changes
          setRowQueryData(prev => {
            const newData = { ...prev };
            delete newData[rowIndex];
            return newData;
          });
        }
        newProducts[rowIndex] = value;
        return newProducts;
      });
    }
  };

  const getDynamicData = () => {
    const data: any = {
      Products: {},
      Role: {},
      Package: {}
    };

    Object.keys(rowData).forEach((rowIndex) => {
      const index = Number(rowIndex);
      data.Products[index] = productListQuery.data?.map(p => ({ value: p.value, label: p.label })) || [];
      
      // Use stored query data for this row if available
      const rowData = rowQueryData[index] || { roles: [], packages: [] };
      data.Role[index] = rowData.roles?.map(r => ({ value: r.value, label: r.label })) || [];
      data.Package[index] = rowData.packages?.map(p => ({ value: p.value, label: p.label })) || [];
      
      console.log(`Row ${index} Data:`, {
        product: selectedProducts[index],
        roleOptions: data.Role[index],
        packageOptions: data.Package[index],
        storedData: rowQueryData[index]
      });
    });

    // Add data for new row
    const newRowIndex = Object.keys(rowData).length;
    data.Products[newRowIndex] = productListQuery.data?.map(p => ({ value: p.value, label: p.label })) || [];
    data.Role[newRowIndex] = [];
    data.Package[newRowIndex] = [];

    return data;
  };

  const handleAddField = () => {
    const newIndex = Object.keys(rowData).length;
    console.log('Adding new field:', {
      newIndex,
      currentProducts: selectedProducts,
      currentRowData: rowData
    });
    
    setRowData(prev => ({
      ...prev,
      [newIndex]: { Products: "" }
    }));
    productListQuery.refetch();
  };
  const handleAddProductMapping = () => {
    listUserQuery.refetch();
    productListQuery.refetch();
    setAddUserOpen(true);
  }
const totalPages = userList?.total_pages ?? 1;
 const handleSubmit = async (formData: any) => {
  try {
    const result = await addUserRoleMutation.mutateAsync({
      email: formData.user,
      add_role: formData.fields.map((field: any) => ({
        Role: field.Role,
        Product: field.Products,
        Package: field.Package ? [field.Package] : []
      }))
    });

    await userListQuery.refetch();

 
    // ✅ Clear local UI state
    setSelectedProducts({});
    setRowData({ 0: { Products: "" } });
    setSelectedProduct("");

    setToastData({
      type: "success",
      title: "Success",
      description: result.message,
      variant: "default"
    });

    setAddUserOpen(false);
  } catch (error: any) {
    setToastData({
      type: "error",
      title: "Error",
      description: error.response?.data?.message || error.message
    });
  }

  //setSelectedUser(null);
};
const deduplicatedProductOptions = [
  ...(selectedUser?.Products ? [{
    value: selectedUser.Products,
    label: selectedUser.Products
  }] : []),
  ...(productListQuery.data?.map(p => ({
    value: typeof p === 'string' ? p : p.value,
    label: typeof p === 'string' ? p : p.label
  })) || [])
].filter((item, index, self) =>
  index === self.findIndex(t => t.value === item.value)
);
 const getDialogFields = () => {
  if (dialogMode === "edit") {
    return [
      {
        name: "name",
        label: "User Name",
        type: "input" as const
      },
      {
        name: "email",
        label: "Email",
        type: "input" as const,
        disabled: true
      },
      {
        name: "Products",
        label: "Product",
        type: "select" as const,
        options: productOptions,
        value: watch("Products"),
        onChange: handleProductChange,
        loading: productListQuery.isLoading
      },
      {
        name: "Role",
        label: "Role",
        type: "select" as const,
        options: roleOptions,
        value: watch("Role"),
        disabled: !watch("Products") || isLoadingRolePackage || roleListQuery.isLoading
      },
      {
        name: "Package",
        label: "Package",
        type: "select" as const,
        options: packageOptions,
        value: watch("Package"),
        disabled: !watch("Products") || isLoadingRolePackage || packageListQuery.isLoading
      }
    ];
  }else if (dialogMode === "view") {
    return [
      {
        name: "name",
        label: "User Name",
        type: "input" as const,
        disabled: true
      },
      {
        name: "email",
        label: "Email",
        type: "input" as const,
        disabled: true
      },
      {
        name: "Products",
        label: "Product",
        type: "input" as const,
        disabled: true
      },
      {
        name: "Role",
        label: "Role",
        type: "input" as const,
        disabled: true
      },
      {
        name: "Package",
        label: "Package",
        type: "input" as const,
        disabled: true
      }
    ];
  }

  return [];
};


  const columns: Column<TableDataType>[] = [
    {
      title: "Name",
      key: "Name",
      render: (data: TableDataType) => <div className="text-left whitespace-normal break-words">{data.Name || "-"}</div>,
    },
    {
      title: "Email",
      key: "Email",
      render: (data: TableDataType) => <div className="text-left whitespace-normal break-words">{data.Email || "-"}</div>,
    },
    {
      title: "Products",
      key: "Products",
      render: (data: TableDataType) => <div className="text-left whitespace-normal break-words">{data.Products || "-"}</div>,
    },
    {
      title: "Role",
      key: "Role",
      render: (data: TableDataType) => <div className="text-left whitespace-normal break-words">{data.Role || "-"}</div>,
    },
    {
      title: "Package",
      key: "Package",
      render: (data: TableDataType) => <div className="text-left whitespace-normal break-words">{data.Package || "-"}</div>,
    }
  ]

  const validationConfig = {
    userField: {
      name: "user",
      message: "Please select a user"
    },
    dynamicFields: {
      name: "fields",
      minItems: 1,
      message: "At least one field is required",
      fields: {
        Products: { message: "Select a product" },
        Role: { message: "Select a role" },
        Package: { message: "Select a package" }
      }
    }
  };

  const onDialogSubmit = (data: Record<string, string>) => {
    if (dialogMode === "edit") {
      return handleEditSubmit(data);
    }
  };

  const handleEditSubmit = async (data: Record<string, any>) => {
  setIsSubmitting(true);

  try {
    if (!selectedUser) {
      throw new Error("No user selected for editing");
    }

    // Create the dynamic add_role array
    const addRolePayload = (data.roles || []).map((item: any) => ({
      Role: data.Role,
      Package: data.Package ? [data.Package] : [],
      Product: data.Products,
    }));

    // 1. First update basic user info
    const editPayload = {
      email: data.email,
      add_role: addRolePayload
    };
    console.log("edit values ", editPayload);
    
    await editUserRoleMutation.mutateAsync(editPayload);

    const { data: updatedUserList } = await userListQuery.refetch(); 
    // 5. Show success message
    setToastData({
      type: "success",
      title: "Success",
      description: data.message || "User roles updated successfully",
      variant: "default"
    });

    // 6. Reset form and close dialog
    setDialogOpen(false);

  } catch (error: any) {
    console.error("Error in handleEditSubmit:", error);
    setToastData({
      type: "error",
      title: "Error",
      description: error?.response?.data?.message || 
                 error.message || 
                 "Failed to update user roles"
    });
  } finally {
    setIsSubmitting(false);
  }
};


  return (
    <div className="flex flex-col h-full">
      {toastData && (
        <ToastContent
          type={toastData.type}
          title={toastData.title}
          description={toastData.description}
          variant={toastData.variant}
        />
      )}
      
      <div className="p-4">
        <div className="min-h-[500px] relative">
          <ResizableTable
            columns={columns}
            data={tableDatas} 
            isPaginated={true}
            isLoading={isLoading}
            headerColor="#DCDCDC"
            isSearchable={true}
            isUserTable={false}
            isDelete={true}
            onDelete={(item: Record<string, string | number>) => handleDelete(item as unknown as TableDataType)}
            isEdit={true}
            isView={true}
            setSearchTerm={setSearchText}
            SearchTerm={searchText}
            onView={handleView}
            onEdit={handleEdit}
            isMappingPackage={true}
            handleAddProductMapping={handleAddProductMapping}
            height={400}
            isTableDownload={false}
            onLimitChange={(newLimit: number) => {
              setLimit(newLimit);
            }}
            onPageChangeP={(newPage: number) => {
              setPage(newPage);
            }}
            totalPages={totalPages}        
              />
        </div>
      </div>

     
      <DynamicFormDialog
        open={addUserOpen}
        onOpenChange={setAddUserOpen}
        title="Add Product Mapping"
        userFieldConfig={{
          name: "user",
          label: "User",
          placeholder: "Select User",
          required: true,
          showOnlyForFirstRow: true,
          width: "w-full",
          disabled: false
        }}
        dynamicFieldsConfig={[
          {
            name: "Products",
            label: "Products",
            placeholder: "Select Products",
            required: true,
            width: "w-full",
            disabled: false,
            dependsOn: "user"
          },
          {
            name: "Role",
            label: "Role",
            placeholder: "Select Role",
            required: true,
            width: "w-full",
            disabled: false,
            dependsOn: "Products"
          },
          {
            name: "Package",
            label: "Package",
            placeholder: "Select Package",
            required: true,
            width: "w-full",
            disabled: false,
            dependsOn: "Products"
          }
        ]}
        validationConfig={validationConfig}
        staticData={{
          user: Array.from(new Set(listUserQuery.data?.user_emails || [])).map((email: string) => ({
            value: email,
            label: email,
          })) || []
        }}
        dynamicData={getDynamicData()}
        onFieldChange={handleDynamicFieldChange}
        handleAddField={handleAddField}
        loadingStates={{}}
        globalLoading={listUserQuery.isLoading || productListQuery.isLoading}
        onSubmit={handleSubmit}
        labels={{
          cancel: "Cancel",
          submit: "Submit",
          loading: "Loading...",
          noDataFound: "No Data Found",
          actions: "Actions"
        }}
      />


      <ReusableDialog
        open={dialogOpen}
         setOpen={(open) => {
        setDialogOpen(open);
          if (!open) {
            //resetForm();
          }
        }}  
        fields={getDialogFields()}
        DialogTitles={dialogMode === "edit" ? "Edit User" : "User Details"}
        defaultValues={selectedUser}
        dialogMode={dialogMode}
        isViewMode={dialogMode === "view"}
        onSubmit={onDialogSubmit}
        isSubmitting={isSubmitting}
      />

      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete User"
        description="Are you sure you want to delete?"
      />
    </div>
  )
}

export default Product_Mapping