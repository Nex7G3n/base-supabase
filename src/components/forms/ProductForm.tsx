"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Product, CreateProductRequest, UpdateProductRequest, CategoryProduct } from "@/types/management.types";
import { ProductsService } from "@/services/management/products.service";
import { CategoryProductsService } from "@/services/management/category-products.service";
import { useToast } from "@/common/hooks/useToast";

interface ProductFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
  onSuccess?: () => void;
}

interface FormData {
  name: string;
  description: string;
  price: string;
  stock: string;
  image: string;
  category_id: string;
}

const initialFormData: FormData = {
  name: "",
  description: "",
  price: "",
  stock: "",
  image: "",
  category_id: "",
};

export function ProductForm({ open, onOpenChange, product, onSuccess }: ProductFormProps) {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [categories, setCategories] = useState<CategoryProduct[]>([]);
  const { toast } = useToast();

  const isEditing = !!product;

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        description: product.description || "",
        price: product.price?.toString() || "",
        stock: product.stock?.toString() || "",
        image: product.image || "",
        category_id: product.category_id || "",
      });
    } else {
      setFormData(initialFormData);
    }
    setErrors({});
  }, [product, open]);

  const loadCategories = async () => {
    try {
      const response = await CategoryProductsService.getAllActive();
      if (response.success && response.data) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error("Error al cargar categorías:", error);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = "El nombre es requerido";
    }

    if (!formData.price.trim()) {
      newErrors.price = "El precio es requerido";
    } else if (isNaN(Number(formData.price)) || Number(formData.price) < 0) {
      newErrors.price = "El precio debe ser un número válido mayor o igual a 0";
    }

    if (!formData.stock.trim()) {
      newErrors.stock = "El stock es requerido";
    } else if (!Number.isInteger(Number(formData.stock)) || Number(formData.stock) < 0) {
      newErrors.stock = "El stock debe ser un número entero mayor o igual a 0";
    }

    if (formData.image && !isValidUrl(formData.image)) {
      newErrors.image = "La URL de la imagen no es válida";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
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
      const nameExists = await ProductsService.existsByName(
        formData.name.trim(),
        isEditing ? product.id : undefined
      );

      if (nameExists) {
        setErrors({ name: "Ya existe un producto con este nombre" });
        setLoading(false);
        return;
      }

      // Preparar datos
      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        price: Number(formData.price),
        stock: Number(formData.stock),
        image: formData.image.trim() || undefined,
        category_id: formData.category_id || undefined,
      };

      let response;

      if (isEditing) {
        response = await ProductsService.update(product.id, productData as UpdateProductRequest);
      } else {
        response = await ProductsService.create(productData as CreateProductRequest);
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
      console.error("Error al guardar producto:", error);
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
            {isEditing ? "Editar Producto" : "Nuevo Producto"}
          </DialogTitle>
          <DialogDescription>
            {isEditing 
              ? "Modifica los datos del producto seleccionado."
              : "Completa los datos para crear un nuevo producto."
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
                placeholder="Nombre del producto"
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
                placeholder="Descripción del producto"
                disabled={loading}
              />
            </div>

            {/* Precio */}
            <div className="grid gap-2">
              <label htmlFor="price" className="text-sm font-medium">
                Precio <span className="text-red-500">*</span>
              </label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => handleInputChange("price", e.target.value)}
                placeholder="0.00"
                disabled={loading}
                className={errors.price ? "border-red-500" : ""}
              />
              {errors.price && (
                <span className="text-sm text-red-500">{errors.price}</span>
              )}
            </div>

            {/* Stock */}
            <div className="grid gap-2">
              <label htmlFor="stock" className="text-sm font-medium">
                Stock <span className="text-red-500">*</span>
              </label>
              <Input
                id="stock"
                type="number"
                min="0"
                step="1"
                value={formData.stock}
                onChange={(e) => handleInputChange("stock", e.target.value)}
                placeholder="0"
                disabled={loading}
                className={errors.stock ? "border-red-500" : ""}
              />
              {errors.stock && (
                <span className="text-sm text-red-500">{errors.stock}</span>
              )}
            </div>

            {/* Categoría */}
            <div className="grid gap-2">
              <label htmlFor="category_id" className="text-sm font-medium">
                Categoría
              </label>
              <select
                id="category_id"
                value={formData.category_id}
                onChange={(e) => handleInputChange("category_id", e.target.value)}
                disabled={loading}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Sin categoría</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Imagen */}
            <div className="grid gap-2">
              <label htmlFor="image" className="text-sm font-medium">
                URL de Imagen (Opcional)
              </label>
              <Input
                id="image"
                type="text"
                value={formData.image}
                onChange={(e) => handleInputChange("image", e.target.value)}
                placeholder="https://ejemplo.com/imagen.jpg"
                disabled={loading}
                className={errors.image ? "border-red-500" : ""}
              />
              {errors.image && (
                <span className="text-sm text-red-500">{errors.image}</span>
              )}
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
