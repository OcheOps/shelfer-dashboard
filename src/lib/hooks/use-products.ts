import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "@/lib/api/endpoints";
import { getApiError } from "@/lib/api/client";
import { toast } from "sonner";

export function useProducts(page = 1, perPage = 20) {
  return useQuery({
    queryKey: ["products", page, perPage],
    queryFn: async () => {
      const res = await productsApi.list({ page, per_page: perPage });
      return res.data;
    },
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Parameters<typeof productsApi.create>[0]) => {
      const res = await productsApi.create(data);
      return res.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product created");
    },
    onError: (err) => {
      const { message } = getApiError(err);
      toast.error(message);
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const res = await productsApi.update(id, data as Parameters<typeof productsApi.update>[1]);
      return res.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product updated");
    },
    onError: (err) => {
      const { message } = getApiError(err);
      toast.error(message);
    },
  });
}

export function useDeactivateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productsApi.deactivate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product deactivated");
    },
    onError: (err) => {
      const { message } = getApiError(err);
      toast.error(message);
    },
  });
}
