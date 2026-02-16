"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
} from '@tanstack/react-query';
import axios, { AxiosError } from 'axios';
import Endpoint from '../../common/endpoint';
import { UnauthorizedError } from '@/common/errors';
import apiClient from '../../ApiClient/page';

// ---------- Types ----------
export interface RoleData {
  Role: string;
  Product: string;
  Packages: string[];
}
export interface PaginatedUserListResponse {
  data: UserData[];
  total_pages: number;
}
export interface UserData {
  _id?: string;
  Name?: string;
  Email?: string;
  Phone?: string;
  Status?:boolean;
  LastLogin?:string;
  Products?: string[];
  Roles?: RoleData[];
  Package_Name?: string;
  Gender?:string;
}
export interface UserListFilters {
  search?: string;
  page?: number;
  limit?: number;
}
export interface AddUserRolePayload {
  email: string;
  add_role: Array<{
    Role: string;
    Product: string;
    Package: string[];
  }>;
}

export interface UpdateUserPayload {
  email: string;
  name: string;
}

export interface SelectOption {
  value: string;
  label: string;
}
interface UserEmailResponse {
  user_emails: string[];
  status_code: number;
}

// ---------- Utility Functions ----------
const getToken = () =>
  typeof window !== 'undefined' ? sessionStorage.getItem('IDToken') || '' : '';

const handleUnauthorized = () => {
  const currentPath = window.location.pathname;
  if (currentPath !== '/') sessionStorage.setItem('redirectPath', currentPath);
  sessionStorage.clear();
  localStorage.clear();
  window.location.href = '/';
};

// ---------- API Wrapper ----------
const apiCall = async ({
  url,
  method,
  data,
  headers = {},
  params,
}: {
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  headers?: Record<string, string>;
  params?: any;
}) => {
  const token = getToken();
  try {
   const response = await apiClient({ 

      url,
      method,
      data,
      params,
      headers: {
        Authorization: token, 
        'Content-Type': 'application/json',
        ...headers,
      },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError && error.response?.status === 401) {
      handleUnauthorized();
      throw new UnauthorizedError('Session expired');
    }
    throw error;
  }
};

// ---------- Query & Mutation Hooks ----------
export const useAppQuery = <TData = any>(
  key: string[],
  fetchFn: () => Promise<TData>,
  options?: Partial<UseQueryOptions<TData>>
) => {
  return useQuery<TData>({
    queryKey: key,
    queryFn: fetchFn,
    retry: (failureCount, error: any) => {
      if (error instanceof AxiosError && error.response?.status === 401) return false;
      return failureCount < 3;
    },
    ...options,
  });
};

export const useAppMutation = <TData = any, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: Partial<UseMutationOptions<TData, unknown, TVariables>>
) => {
  return useMutation<TData, unknown, TVariables>({
    mutationFn,
    ...options,
  });
};

// ---------- Queries ----------
export const useUserListQuery = ({ search = '', page = 1, limit = 10 }: UserListFilters) =>
  useAppQuery<PaginatedUserListResponse>(
    ['userList', search, page, limit],
    () =>
      apiCall({
        url: `${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.USER_LIST}`,
        method: 'GET',
        params: {
          search,
          page,
          limit,
        },
      }),
    {
      keepPreviousData: true,
    }
  );

export const useListUserQuery = () =>
  useAppQuery<UserEmailResponse>(
    ['listUser'],
    () =>
      apiCall({
        url: `${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.LIST_USER}`,
        method: 'GET',
      }),
    {
      enabled: false,
      retry: (failureCount, error) => {
        if (error instanceof AxiosError && error.response?.status === 401) return false;
        return failureCount < 3;
      },
      select: (res) => (Array.isArray(res) ? res : res),
    }
  );

export const useProductListQuery = () =>
  useAppQuery<SelectOption[]>(
    ['productList'],
    () =>
      apiCall({
        url: `${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.PRODUCT}`,
        method: 'GET',
      }).then((res) =>
        res.map((product: string) => ({ value: product, label: product }))
      ),
    {
      enabled: false
    }
  );

export const useRoleListQuery = (productName: string) =>
  useAppQuery<SelectOption[]>(
    ['roleList', productName],
    () =>
      apiCall({
        url: `${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.ROLE_LIST}`,
        method: 'POST',
        data: { product_name: productName },
      }).then((res) =>
        res.map((role: { _id: string; Alias: string }) => ({
          value: role._id,
          label: role.Alias,
        }))
      ),
    {
      enabled: !!productName,
    }
  );

export const usePackageListQuery = (productName: string) =>
  useAppQuery<SelectOption[]>(
    ['packageList', productName],
    () =>
      apiCall({
        url: `${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.PACKAGE}`,
        method: 'POST',
        data: { product_name: productName },
      }).then((res) =>
        res.map((pkg: string) => ({ value: pkg, label: pkg }))
      ),
    {
      enabled: !!productName,
    }
  );

// ---------- Mutations ----------
export const useAddUserRoleMutation = () => {
  const queryClient = useQueryClient();
  return useAppMutation(
    (payload: AddUserRolePayload) =>
      apiCall({
        url: `${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.ADD_USER}`,
        method: 'POST',
        data: payload,
      }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['userList'] });
        //queryClient.invalidateQueries({ queryKey: ['listUser'] });
      },
      meta: { mutationName: 'addUserRole' }
    }
  );
};

export const useEditUserRoleMutation = () => {
  const queryClient = useQueryClient();
  return useAppMutation(
    (payload: AddUserRolePayload) =>
      apiCall({
        url: `${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.EDIT_USERROLES}`,
        method: 'PUT',
        data: payload,
      }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['userList'] });
        //queryClient.invalidateQueries({ queryKey: ['listUser'] });
      },
    }
  );
};

export const useDeleteUserMutation = () => {
  const queryClient = useQueryClient();
  return useAppMutation(
    (userId: string) =>
      apiCall({
        url: `${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.DELETE_PRODUCTUSER}/${userId}`,
        method: 'DELETE',
      }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['userList'] });
        queryClient.invalidateQueries({ queryKey: ['listUser'] });
      },
    }
  );
};

export const useUpdateUserMutation = () => {
  const queryClient = useQueryClient();
  return useAppMutation(
    (payload: UpdateUserPayload) =>
      apiCall({
        url: `${process.env.NEXT_PUBLIC_USER_MANAGEMENT}/access_control/editUser`,
        method: 'PUT',
        data: payload,
      }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['userList'] });
        queryClient.invalidateQueries({ queryKey: ['listUser'] });
      },
    }
  );
};

//User -config api
export const useCreateUserMutation = () => {
  const queryClient = useQueryClient();

  return useAppMutation(
    (data: any) =>
      apiCall({
        url: `${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.CREATE_USER}`,
        method: 'POST',
        data,
      }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['userList'] });
      },
    }
  );
};
export const useEditUserMutation = () => {
  const queryClient = useQueryClient();

  return useAppMutation(
    ({ id, payload }: { id: string; payload: any }) =>
      apiCall({
        url: `${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.EDIT_USER}/${id}`, // ✅ correct
        method: 'PUT',
        data: payload,
      }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['userList'] });
      },
    }
  );
};

// export const useEditUserRoleMutation = () => {
//   const queryClient = useQueryClient();

//   return useAppMutation(
//     (data: AddUserRolePayload) =>
//       apiCall({
//         url: `${process.env.NEXT_PUBLIC_USER_MANAGEMENT}${Endpoint.EDIT_USER}`,
//         method: 'PUT',
//         data,
//       }),
//     {
//       onSuccess: () => {
//         queryClient.invalidateQueries({ queryKey: ['userList'] });
//       },
//     }
//   );
// };
