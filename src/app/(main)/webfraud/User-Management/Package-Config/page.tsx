"use client";

import ResizableTable, { Column } from "@/components/mf/ReportingToolTable";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState,useMemo,useEffect } from "react";
import { Button } from "@/components/ui/button";
import { usePackageMappingQuery,useProductListQuery,useDeletePackageMutation ,useCreatePackage,useEditPackageMutation} from '../queries/product-mapping'

import { z } from "zod";
import { useForm } from "react-hook-form";
import ReusableDialog from "@/components/ui/dialogUserMangement"
import Endpoint from "../../common/endpoint";
import ToastContent,{ToastType} from "@/components/mf/ToastContent";
import { useApiCall } from "../../queries/api_base";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import JSZip from "jszip";
import { format, subDays } from "date-fns";
import DeleteDialog from "@/components/ui/deletedialog";


const formSchemaAddPackage = z.object({
  user: z.string().optional(),
  fields: z.object({
    product: z.string().optional(),
  }).optional(),
});
type FormValuesAddPackage = z.infer<typeof formSchemaAddPackage>;

interface UserFormModalsProps {
  onPackageAdded: (user: Omit<FormValuesAddPackage, "password">) => void;
}
 interface PackageCreater{
  message:string;
 }
 interface ProductPackage {
  Product: string;
  Package: string[];
}


const CampaignOverviewPage: React.FC = () => {
  
  //const [activeTab, setActiveTab] = useState<string>("Campaign Overview Logs");
  const [rowCount, setRowCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<string | null>(null);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailTo, setEmailTo] = useState("");
  const [addPackageOpen, setAddPackageOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string>("");  
  const [dialogMode, setDialogMode] = useState<"create" | "edit" | "view">("create");
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<Record<string, string>>({})
    const [isSubmitting, setIsSubmitting] = useState(false);
  
   const [searchText, setSearchText] = useState('');
       const [page, setPage] = useState(1);
       const [limit, setLimit] = useState(10);

   const {
  data: packagelist,
  refetch: refetchPackageMapping,
  isLoading,
} = usePackageMappingQuery({
  search: searchText,
  page,
  limit,
});

      const productListQuery = useProductListQuery() ;
      const deletePackageQuery =  useDeletePackageMutation();
      const editPackageQuery = useEditPackageMutation();
      const createPackageQuery = useCreatePackage();

    const [toastData, setToastData] = useState<{
    type: ToastType;
    title: string;
    description?: string;
    variant?: "default" | "destructive" | null;
  } | null>(null);
  const [selectedReport, setSelectedReport] = useState<Record<
    string,
    string | number
  > | null>(null);

    const totalPages = packagelist?.total_pages || 0;
    const tableDatas = useMemo(() => {
      return (packagelist?.data ?? []).map((entry) => ({
        Product: entry?.ProductName?.[0] || "-",
        Package: entry?.PackageName || "-"
      }));
    }, [packagelist]);
  
  const formAddPackage = useForm<FormValuesAddPackage>({
    resolver: zodResolver(formSchemaAddPackage),
    defaultValues: {
      user: "",
      fields: {
        product: "",
      },
    },
  });
  // ... rest of your code continues unchanged
  const packageName = formAddPackage.getValues("fields.product");
  // console.log("package name:",packageName);

  const onSubmitPackage = async(data: FormValuesAddPackage) => {
   // console.log("Submitted Successfully",data);
    setIsSubmitting(true);
  try {
    const payload = {
      PackageName: data.user, // probably from state, or passed separately
      ProductName: [data.fields?.product || ''], // get product safely
    };
   const result = await createPackageQuery.mutateAsync(payload);
        await refetchPackageMapping();
    setPage(1);
    setToastData({
      type: "success",
      title: "Success",
      description: result.message,
      variant: "default"
    });
    setDialogOpen(false);
  } catch (error) {
  //  console.error("Edit package failed:", error);
    setToastData({
      type: "error",
      title: "Error",
      description: error?.response?.data?.error?.message ,
      variant: "default"
    });
    formAddPackage.reset({
      user: "",
      fields: {
        product: "",
      },
    });
    setAddPackageOpen(false);
  }
}

  const handleAddPackage = () => {
    setAddPackageOpen(true);
    refetchPackageMapping();
    productListQuery.refetch();
  };


 const handleDelete = (item: Record<string, string | number>) => {
  // Assuming item.packageName or similar holds the package name  
  setRowToDelete( item.Package as string);
  setDeleteDialogOpen(true);
};

  
  const handleEdit = (item: Record<string, string | number>) => {
    setDialogMode("edit");
    setSelectedUser({
    product:String(item.Product ||""),
    package:String(item.Package ||""),
    })
    if (!productListQuery.data && !productListQuery.isFetching) {
    productListQuery.refetch();
  }
    setDialogOpen(true)
  }

  const handleView = (item: Record<string, string | number>) => {
  //  console.log("handle view",item);
    
    setDialogMode("view")
    setSelectedUser({
    product:String(item.Product ||""),
    package:String(item.Package ||""),
    })
    setDialogOpen(true)
  }
const handleSubmit = async (data: Record<string, string>) => {
//  console.log("handle submit ",data);
  setIsSubmitting(true);
  try {
     const payload = {
      PackageName: data.package,             
      ProductName: [data.product],         
    };
 // console.log("handle submit payload",payload);

   const result= await editPackageQuery.mutateAsync(payload);

    // After success, refetch package mapping
    await refetchPackageMapping();
    setPage(1);
    setToastData({
      type: "success",
      title: "Success",
      description: result.message,
      variant: "default"
    });
    setDialogOpen(false);
  } catch (error) {
  //  console.error("Edit package failed:", error);
    setToastData({
      type: "error",
      title: "Error",
      description: error.message,
      variant: "default"
    });
  }
};

const confirmDelete = async () => {
 // console.log("delete:",rowToDelete);
  
  if (!rowToDelete) return;

   try {
      const result = await deletePackageQuery.mutateAsync(rowToDelete)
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

  const handleSend = (item: Record<string, string | number>) => {
    setSelectedReport(item);
    setEmailModalOpen(true);
  };


 const getDialogFields = () => {
    if (dialogMode === "edit") {
    //  console.log("edit values product",productListQuery.data);
      
 
      return [
        { name: "product", label: "Product", type: "select" ,options:productListQuery.data},
        { name: "package", label: "Package", type: "input" , disabled:true},
      ]
    } 
     else if (dialogMode === "view") {
      return [
       { name: "product", label: "Product", type: "input",  disabled: true},
        { name: "package", label: "Package", type: "input" , disabled: true},
      ]
    }
    return []
  }



  const adgrpcolumns: Column<ProductPackage>[] = [
    {
      title: "Product",
      key: "Product",
      render: (data: ProductPackage) => (
        <div className="text-left font-">{data.Product}</div>
      ),
    },
    {
      title: "Package  Name",
      key: "Package",
      render: (data: ProductPackage) => (
        <div className="text-left">{data.Package}</div>
      ),
    },
  ];

  

  const handleRefetch = (params?: { startDate?: Date; endDate?: Date }) => {
    if (params?.startDate && params?.endDate) {
      // console.log(
      //   "Refetching data for range:",
      //   params.startDate,
      //   params.endDate
      // );
    }
  };
 



 
  return (
      <div className="relative">
         {toastData && (
        <ToastContent
          type={toastData.type}
          title={toastData.title}
          description={toastData.description}
          variant={toastData.variant}
        />
      )}
        <div className="p-4 [&_td]:text-[14px] [&_th]:text-[14px]">
          <ResizableTable
            columns={adgrpcolumns ?? []}
            isgenerateTable={false}
            isUserTable={false}
            isUserPackage={true}
            isMappingPackage={false}
            data={tableDatas}
            isTableDownload={false}
            isLoading={isLoading}
             isDownload={false}
            headerColor="#DCDCDC"
            itemCount={setRowCount}
            isSearchable={true}
             setSearchTerm={setSearchText}
            SearchTerm={searchText}
            isRefetch={false}
            onRefetch={handleRefetch}
            handleAddPackage={handleAddPackage}
            isEdit={true}
            onEdit={handleEdit}
            isSend={false}
            isView={true}
             onLimitChange={(newLimit: number) => {
              console.log("New limit selected:", newLimit);
              setLimit(newLimit);
            }}
            onPageChangeP={(newPage: number) => {
              setPage(newPage);
            }}
            totalPages={totalPages} 
            onView={handleView}
            onSend={handleSend}
            isClone={false}
            isSelectable={false}
            isDelete={true}
            onDelete={handleDelete}
          />
        <ReusableDialog
           open={dialogOpen}
           setOpen={setDialogOpen}
           onSubmit={handleSubmit}
           DialogTitles={
             dialogMode === "edit" ? "Edit User" : dialogMode === "view" ? "User Details" : "Add User"
           }
           fields={getDialogFields()}
           defaultValues={selectedUser}
           dialogMode={dialogMode} // "add" | "edit" | "view"
           isSubmitting={isSubmitting}
           isViewMode={dialogMode === "view"} // ✅ pass isViewMode directly
            />
        </div>
           <DeleteDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                onConfirm={confirmDelete}
                title="Delete Package"
                description={`Are you sure you want to delete "${rowToDelete}"?`}
              />
      


        {/* add user form */}
        <Dialog open={addPackageOpen} onOpenChange={setAddPackageOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader className="font-semibold">
              
            </DialogHeader>
            <Form {...formAddPackage}>
              <form
                onSubmit={formAddPackage.handleSubmit(onSubmitPackage)}
                className="space-y-10"
              >
                <div className="space-y-0">
                  {/* Fixed width table-like layout with headers */}
                  <div className="flex mb-2">
                    {/* User column header */}
                    <div className="w-1/2 mr-2">
                      <FormLabel className="text-m text-start font-semibold block ml-2">
                        Product
                      </FormLabel>
                    </div>
                    <div className="w-1/2 mx-1">
                      <FormLabel className="text-m text-start font-semibold block ml-2">
                        Package
                      </FormLabel>
                    </div>
                  </div>
                  
                  <div className="flex">
                    <div className="w-1/2 mr-2">
                      <FormField
                        control={formAddPackage.control}
                        name="user"
                        render={({ field }) => (
                          <FormItem className="mb-0">
                            <FormControl>
                              <Select
                                       onValueChange={(value) => {
                                        field.onChange(value);
                                        setSelectedProduct(value);
                                      }}
                                value={field.value}
                              >
                                <SelectTrigger className="text-s h-9">
                                  <SelectValue placeholder="Select Product" />
                                </SelectTrigger>
                                <SelectContent>
                                  {/* {LoadingProduct && (
                                    <div className="px-2 py-1 text-sm text-muted-foreground">
                                      Loading...
                                    </div>
                                  )} */}
                                 {productListQuery.data && productListQuery.data.length > 0 ? (
                                      productListQuery.data.map((product, index) => {
                                        const rawName = product.label ?? "";
                                        const value = rawName.trim() === "" ? `no-product-${index}` : rawName;
                                        return (
                                          <SelectItem key={index} value={value}>
                                            {rawName.trim() === "" ? "No Product" : rawName}
                                          </SelectItem>
                                        );
                                      })
                                    ) : (
                                      <div className="px-2 py-1 text-sm text-muted-foreground">
                                        No Products Found
                                      </div>
                                    )}
                                </SelectContent>
                              </Select>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="w-1/2 mx-1">
                      <FormField
                        control={formAddPackage.control}
                        name="fields.product"
                        render={({ field }) => (
                          <FormItem className="mb-0">
                            <FormControl>
                              <Input
                                type="text"
                                placeholder="Enter package name"
                                className="h-9"
                                {...field}
                              />
                              
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>
                
                <DialogFooter className="align items-center">
                  <DialogClose asChild>
                    <Button type="button" variant="default"
              className="pr-2bg-primary text-white hover:bg-secondary">
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button
                    type="submit"
                   variant="default"
              className="pr-2bg-primary text-white hover:bg-secondary"
                  >
                    Submit
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
  );
};

export default CampaignOverviewPage;