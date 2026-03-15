"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import type { Product } from "@/types/models";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  sku: z.string().min(1, "SKU is required"),
  barcode: z.string().optional(),
  category: z.string().optional(),
  base_price: z.number().min(0, "Price must be positive"),
  cost_price: z.number().min(0, "Cost must be positive"),
  reorder_level: z.number().int().min(0),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ProductFormValues) => void;
  isLoading?: boolean;
  product?: Product | null;
}

export function ProductFormDialog({
  open,
  onClose,
  onSubmit,
  isLoading,
  product,
}: ProductFormProps) {
  const isEdit = !!product;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          name: product.name,
          sku: product.sku,
          barcode: product.barcode,
          category: product.category,
          base_price: product.base_price,
          cost_price: product.cost_price,
          reorder_level: product.reorder_level,
        }
      : {
          name: "",
          sku: "",
          barcode: "",
          category: "",
          base_price: 0,
          cost_price: 0,
          reorder_level: 0,
        },
  });

  const handleFormSubmit = (data: ProductFormValues) => {
    onSubmit(data);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Product" : "New Product"}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Name *</Label>
              <Input {...register("name")} />
              {errors.name && (
                <p className="text-xs text-red-500">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>SKU *</Label>
              <Input {...register("sku")} />
              {errors.sku && (
                <p className="text-xs text-red-500">{errors.sku.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Barcode</Label>
              <Input {...register("barcode")} />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Input {...register("category")} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Base Price</Label>
              <Input type="number" step="0.01" {...register("base_price", { valueAsNumber: true })} />
              {errors.base_price && (
                <p className="text-xs text-red-500">
                  {errors.base_price.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Cost Price</Label>
              <Input type="number" step="0.01" {...register("cost_price", { valueAsNumber: true })} />
            </div>
            <div className="space-y-1.5">
              <Label>Reorder Level</Label>
              <Input type="number" {...register("reorder_level", { valueAsNumber: true })} />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700"
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? "Save Changes" : "Create Product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
