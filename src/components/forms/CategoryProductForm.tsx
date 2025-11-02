"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CategoryProduct, CreateCategoryProductRequest, UpdateCategoryProductRequest } from "@/types/management.types";
import { CategoryProductsService } from "@/services/management/category-products.service";
import { useToast } from "@/common/hooks/useToast";

interface CategoryProductFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: CategoryProduct | null;
  onSuccess?: () => void;
}

interface FormData {
  name: string;
  description: string;
  is_active: boolean;
}

const initialFormData: FormData = {
  name: "",
  description: "",
  is_active: true,
};

export function CategoryProductForm({ open, onOpenChange, category, onSuccess }: CategoryProductFormProps) {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const { toast } = useToast();

  const isEditing = !!category;

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || "",
        description: category.description || "",
        is_active: category.is_active !== undefined ? category.is_active : true,
      });
    } else {
      setFormData(initialFormData);
    }
    setErrors({});
  }, [category, open]);

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = "El nombre es requerido";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof FormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Verificar nombre duplicado
      const nameExists = await CategoryProductsService.existsByName(
        formData.name.trim(),
        isEditing ? category.id : undefined
      );

      if (nameExists) {
        setErrors({ name: "Ya existe una categoría con este nombre" });
        setLoading(false);
        return;
      }

      // Preparar datos
      const categoryData = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        is_active: formData.is_active,
      };

      let response;

      if (isEditing) {
        response = await CategoryProductsService.update(category.id, categoryData as UpdateCategoryProductRequest);
      } else {
        response = await CategoryProductsService.create(categoryData as CreateCategoryProductRequest);
      }

      if (response.success) {
        toast({
          title: "Éxito",
          description: response.message,
          variant: "default",
        });

        onOpenChange(false);
        onSuccess?.();
      } else {
        toast({
          title: "Error",
          description: response.error || response.message,
          variant: "error",
        });
      }
    } catch (error) {
      console.error("Error al guardar categoría:", error);
      toast({
        title: "Error",
        description: "Ocurrió un error inesperado",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Categoría" : "Nueva Categoría"}
          </DialogTitle>
          <DialogDescription>
            {isEditing 
              ? "Modifica los datos de la categoría seleccionada."
              : "Completa los datos para crear una nueva categoría."
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {/* Nombre */}
            <div className="grid gap-2">
              <label htmlFor="name" className="text-sm font-medium">
                Nombre <span className="text-red-500">*</span>
              </label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Nombre de la categoría"
                disabled={loading}
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && (
                <span className="text-sm text-red-500">{errors.name}</span>
              )}
            </div>

            {/* Descripción */}
            <div className="grid gap-2">
              <label htmlFor="description" className="text-sm font-medium">
                Descripción
              </label>
              <Input
                id="description"
                type="text"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Descripción de la categoría"
                disabled={loading}
              />
            </div>

            {/* Estado */}
            <div className="flex items-center gap-2">
              <input
                id="is_active"
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => handleInputChange("is_active", e.target.checked)}
                disabled={loading}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="is_active" className="text-sm font-medium">
                Categoría activa
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : isEditing ? "Actualizar" : "Crear"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
