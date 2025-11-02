"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Download, Settings2, Package, DollarSign, AlertTriangle, TrendingDown, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ProductForm } from "@/components/forms/ProductForm";
import { CategoryProductForm } from "@/components/forms/CategoryProductForm";
import { ProtectedRoute, ProtectedComponent } from '../../components/ProtectedComponent';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createProductsColumns } from "./columns";
import { createCategoryProductColumns } from "./category-columns"; // Importar las columnas de categoría
import { Product, ProductFilters, CategoryProduct, CategoryProductFilters } from "@/types/management.types";
import { ProductsService } from "@/services/management/products.service";
import { CategoryProductsService } from "@/services/management/category-products.service";
import { useToast } from "@/common/hooks/useToast";
import { useAuthSimple } from "@/auth/application/hooks/useAuthSimple";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [searchTermProducts, setSearchTermProducts] = useState("");
  const [searchTermCategories, setSearchTermCategories] = useState("");
  const [showProductForm, setShowProductForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryProduct | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<CategoryProduct | null>(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("");
  const [showCategoriesView, setShowCategoriesView] = useState(false); // Cambiado a showCategoriesView
  const [visibleProductColumns, setVisibleProductColumns] = useState({
    name: true,
    description: true,
    price: true,
    stock: true,
    category_product: true,
    image: true,
    created_at: true,
    actions: true
  });
  const [visibleCategoryColumns, setVisibleCategoryColumns] = useState({
    name: true,
    description: true,
    is_active: true,
    created_at: true,
    actions: true
  });
  const [productStats, setProductStats] = useState({
    total: 0,
    lowStock: 0,
    outOfStock: 0,
    totalValue: 0
  });
  const [categoryStats, setCategoryStats] = useState({
    total: 0,
    active: 0,
    inactive: 0
  });
  const { toast } = useToast();
  const { } = useAuthSimple();

  useEffect(() => {
    if (!showCategoriesView) {
      loadProducts();
      loadProductStats();
    } else {
      loadCategories();
      loadCategoryStats();
    }
  }, [showCategoriesView]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadProducts = async (filters?: ProductFilters) => {
    setLoadingProducts(true);
    try {
      const response = await ProductsService.getAll(filters);
      
      if (response.success && response.data) {
        setProducts(response.data);
      } else {
        toast({
          title: "Error",
          description: response.error || "Error al cargar productos",
          variant: "error",
        });
      }
    } catch (error) {
      console.error("Error al cargar productos:", error);
      toast({
        title: "Error",
        description: "Error inesperado al cargar productos",
        variant: "error",
      });
    } finally {
      setLoadingProducts(false);
    }
  };

  const loadProductStats = async () => {
    try {
      const response = await ProductsService.getStats();
      if (response.success && response.data) {
        setProductStats(response.data);
      }
    } catch (error) {
      console.error("Error al cargar estadísticas de productos:", error);
    }
  };

  const loadCategories = async (filters?: CategoryProductFilters) => {
    setLoadingCategories(true);
    try {
      const response = await CategoryProductsService.getAll(filters);
      if (response.success && response.data) {
        setCategories(response.data);
      } else {
        toast({
          title: "Error",
          description: response.error || "Error al cargar categorías",
          variant: "error",
        });
      }
    } catch (error) {
      console.error("Error al cargar categorías:", error);
      toast({
        title: "Error",
        description: "Error inesperado al cargar categorías",
        variant: "error",
      });
    } finally {
      setLoadingCategories(false);
    }
  };

  const loadCategoryStats = async () => {
    try {
      const response = await CategoryProductsService.getStats();
      if (response.success && response.data) {
        setCategoryStats(response.data);
      }
    } catch (error) {
      console.error("Error al cargar estadísticas de categorías:", error);
    }
  };

  const handleSearchProducts = (value: string) => {
    setSearchTermProducts(value);
    applyProductFilters(value, selectedCategoryFilter);
  };

  const handleSearchCategories = (value: string) => {
    setSearchTermCategories(value);
    const filters: CategoryProductFilters = {};
    if (value.trim()) {
      filters.search = value.trim();
    }
    loadCategories(filters);
  };

  const handleCategoryFilter = (categoryId: string) => {
    setSelectedCategoryFilter(categoryId);
    applyProductFilters(searchTermProducts, categoryId);
  };

  const applyProductFilters = (search: string, categoryId: string) => {
    const filters: ProductFilters = {};
    
    if (search.trim()) {
      filters.search = search.trim();
    }

    if (categoryId) {
      filters.category_id = categoryId;
    }

    loadProducts(filters);
  };

  const toggleProductColumn = (columnKey: string) => {
    setVisibleProductColumns(prev => ({
      ...prev,
      [columnKey]: !prev[columnKey as keyof typeof prev]
    }));
  };

  const toggleCategoryColumn = (columnKey: string) => {
    setVisibleCategoryColumns(prev => ({
      ...prev,
      [columnKey]: !prev[columnKey as keyof typeof prev]
    }));
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setShowProductForm(true);
  };

  const handleDeleteProduct = (product: Product) => {
    setProductToDelete(product);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;

    try {
      const response = await ProductsService.delete(productToDelete.id);
      
      if (response.success) {
        toast({
          title: "Éxito",
          description: response.message,
          variant: "success",
        });
        
        loadProducts();
        loadProductStats();
      } else {
        toast({
          title: "Error",
          description: response.error || response.message,
          variant: "error",
        });
      }
    } catch (error) {
      console.error("Error al eliminar producto:", error);
      toast({
        title: "Error",
        description: "Error inesperado al eliminar producto",
        variant: "error",
      });
    } finally {
      setProductToDelete(null);
    }
  };

  const handleProductFormSuccess = () => {
    loadProducts();
    loadProductStats();
    setSelectedProduct(null);
    loadCategories(); // Recargar categorías para actualizar el filtro
  };

  const handleCategoryFormSuccess = () => {
    loadCategories();
    loadCategoryStats();
    setSelectedCategory(null);
    loadProducts(); // Recargar productos si una categoría fue modificada
  };

  const handleNewProduct = () => {
    setSelectedProduct(null);
    setShowProductForm(true);
  };

  const handleNewCategory = () => {
    setSelectedCategory(null);
    setShowCategoryForm(true);
  };

  const handleEditCategory = (category: CategoryProduct) => {
    setSelectedCategory(category);
    setShowCategoryForm(true);
  };

  const handleDeleteCategory = (category: CategoryProduct) => {
    setCategoryToDelete(category);
  };

  const confirmDeleteCategory = async () => {
    if (!categoryToDelete) return;

    try {
      const response = await CategoryProductsService.delete(categoryToDelete.id);
      
      if (response.success) {
        toast({
          title: "Éxito",
          description: response.message,
          variant: "success",
        });
        
        loadCategories();
        loadProducts();
      } else {
        toast({
          title: "Error",
          description: response.error || response.message,
          variant: "error",
        });
      }
    } catch (error) {
      console.error("Error al eliminar categoría:", error);
      toast({
        title: "Error",
        description: "Error inesperado al eliminar categoría",
        variant: "error",
      });
    } finally {
      setCategoryToDelete(null);
    }
  };

  const exportToCSV = () => {
    if (products.length === 0) {
      toast({
        title: "Información",
        description: "No hay datos para exportar",
        variant: "info",
      });
      return;
    }

    const headers = ["Nombre", "Descripción", "Precio", "Stock", "Fecha de Registro"];
    const csvContent = [
      headers.join(","),
      ...products.map(product => [
        `"${product.name}"`,
        `"${product.description || ""}"`,
        `"${product.price}"`,
        `"${product.stock}"`,
        `"${new Date(product.created_at).toLocaleDateString("es-ES")}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `productos_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Éxito",
      description: "Archivo CSV descargado correctamente",
      variant: "success",
    });
  };

  // Crear columnas de productos con filtrado por visibilidad
  const allProductColumns = createProductsColumns(handleEditProduct, handleDeleteProduct);
  const productColumns = allProductColumns.filter(column => {
    const accessorKey = (column as any).accessorKey || (column as any).id;
    if (accessorKey === 'actions') return visibleProductColumns.actions;
    return visibleProductColumns[accessorKey as keyof typeof visibleProductColumns] ?? true;
  });

  // Crear columnas de categorías con filtrado por visibilidad
  const allCategoryColumns = createCategoryProductColumns(handleEditCategory, handleDeleteCategory);
  const categoryColumns = allCategoryColumns.filter(column => {
    const accessorKey = (column as any).accessorKey || (column as any).id;
    if (accessorKey === 'actions') return visibleCategoryColumns.actions;
    return visibleCategoryColumns[accessorKey as keyof typeof visibleCategoryColumns] ?? true;
  });

  return (
    <ProtectedRoute permissions={['products_read']}>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {showCategoriesView ? "Gestión de Categorías" : "Gestión de Productos"}
            </h1>
            <p className="mt-2 text-lg text-gray-600">
              {showCategoriesView ? "Administra las categorías de tus productos" : "Administra el inventario de productos de tu organización"}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 mt-4 sm:mt-0">
            <Button
              onClick={() => setShowCategoriesView(!showCategoriesView)}
              variant="outline"
            >
              {showCategoriesView ? "Ver Productos" : "Gestionar Categorías"}
            </Button>
            {!showCategoriesView ? (
              <ProtectedComponent permissions={["products_create"]}>
                <Button
                  onClick={handleNewProduct}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nuevo Producto
                </Button>
              </ProtectedComponent>
            ) : (
              <ProtectedComponent permissions={["products_create"]}> {/* Asumiendo que el permiso de crear categorías es el mismo o similar */}
                <Button
                  onClick={handleNewCategory}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nueva Categoría
                </Button>
              </ProtectedComponent>
            )}
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {!showCategoriesView ? (
            <>
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-blue-500 rounded-lg text-white mr-4">
                      <Package className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-800">{productStats.total}</div>
                      <p className="text-sm text-blue-600">Total Productos</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-green-500 rounded-lg text-white mr-4">
                      <DollarSign className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-800">
                        {new Intl.NumberFormat("es-PE", {
                          style: "currency",
                          currency: "PEN",
                          minimumFractionDigits: 0
                        }).format(productStats.totalValue)}
                      </div>
                      <p className="text-sm text-green-600">Valor Inventario</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-orange-500 rounded-lg text-white mr-4">
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-orange-800">{productStats.lowStock}</div>
                      <p className="text-sm text-orange-600">Stock Bajo</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-red-500 rounded-lg text-white mr-4">
                      <TrendingDown className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-red-800">{productStats.outOfStock}</div>
                      <p className="text-sm text-red-600">Sin Stock</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-blue-500 rounded-lg text-white mr-4">
                      <Package className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-800">{categoryStats.total}</div>
                      <p className="text-sm text-blue-600">Total Categorías</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-green-500 rounded-lg text-white mr-4">
                      <Plus className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-800">{categoryStats.active}</div>
                      <p className="text-sm text-green-600">Categorías Activas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-red-500 rounded-lg text-white mr-4">
                      <Trash2 className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-red-800">{categoryStats.inactive}</div>
                      <p className="text-sm text-red-600">Categorías Inactivas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Filters Section */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Barra de búsqueda */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder={showCategoriesView ? "Buscar categorías por nombre o descripción..." : "Buscar productos por nombre o descripción..."}
                value={showCategoriesView ? searchTermCategories : searchTermProducts}
                onChange={(e) => showCategoriesView ? handleSearchCategories(e.target.value) : handleSearchProducts(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          
          {/* Filtro de categoría (solo para vista de productos) */}
          {!showCategoriesView && (
            <div className="flex-none">
              <select
                value={selectedCategoryFilter}
                onChange={(e) => handleCategoryFilter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
              >
                <option value="">Todas las categorías</option>
                {categories.filter(c => c.is_active).map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          
          {/* Botones de acción */}
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Settings2 className="h-4 w-4" />
                  Columnas
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {!showCategoriesView ? (
                  <>
                    <DropdownMenuCheckboxItem
                      checked={visibleProductColumns.name}
                      onCheckedChange={() => toggleProductColumn('name')}
                    >
                      Nombre
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleProductColumns.description}
                      onCheckedChange={() => toggleProductColumn('description')}
                    >
                      Descripción
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleProductColumns.price}
                      onCheckedChange={() => toggleProductColumn('price')}
                    >
                      Precio
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleProductColumns.stock}
                      onCheckedChange={() => toggleProductColumn('stock')}
                    >
                      Stock
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleProductColumns.category_product}
                      onCheckedChange={() => toggleProductColumn('category_product')}
                    >
                      Categoría
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleProductColumns.image}
                      onCheckedChange={() => toggleProductColumn('image')}
                    >
                      Imagen
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleProductColumns.created_at}
                      onCheckedChange={() => toggleProductColumn('created_at')}
                    >
                      Fecha de Registro
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleProductColumns.actions}
                      onCheckedChange={() => toggleProductColumn('actions')}
                    >
                      Acciones
                    </DropdownMenuCheckboxItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuCheckboxItem
                      checked={visibleCategoryColumns.name}
                      onCheckedChange={() => toggleCategoryColumn('name')}
                    >
                      Nombre
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleCategoryColumns.description}
                      onCheckedChange={() => toggleCategoryColumn('description')}
                    >
                      Descripción
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleCategoryColumns.is_active}
                      onCheckedChange={() => toggleCategoryColumn('is_active')}
                    >
                      Estado
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleCategoryColumns.created_at}
                      onCheckedChange={() => toggleCategoryColumn('created_at')}
                    >
                      Fecha de Creación
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleCategoryColumns.actions}
                      onCheckedChange={() => toggleCategoryColumn('actions')}
                    >
                      Acciones
                    </DropdownMenuCheckboxItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            
            <Button
              variant="outline"
              onClick={exportToCSV}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Exportar
            </Button>
          </div>
        </div>

        {/* Table Section */}
        {!showCategoriesView ? (
          <Card>
            <CardHeader>
              <CardTitle>Lista de Productos</CardTitle>
              <CardDescription>
                Visualiza y administra todos los productos registrados en el sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={productColumns}
                data={products}
                loading={loadingProducts}
              />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Lista de Categorías</CardTitle>
              <CardDescription>
                Visualiza y administra todas las categorías de productos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={categoryColumns}
                data={categories}
                loading={loadingCategories}
              />
            </CardContent>
          </Card>
        )}

      {/* Product Form Dialog */}
      <ProductForm
        open={showProductForm}
        onOpenChange={setShowProductForm}
        product={selectedProduct}
        onSuccess={handleProductFormSuccess}
      />

      {/* Category Form Dialog */}
      <CategoryProductForm
        open={showCategoryForm}
        onOpenChange={setShowCategoryForm}
        category={selectedCategory}
        onSuccess={handleCategoryFormSuccess}
      />

      {/* Delete Product Confirmation Dialog */}
      <ConfirmDialog
        open={!!productToDelete}
        title="Eliminar Producto"
        description={`¿Estás seguro de que deseas eliminar el producto "${productToDelete?.name}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        onConfirm={confirmDeleteProduct}
        onCancel={() => setProductToDelete(null)}
        variant="destructive"
      />

      {/* Delete Category Confirmation Dialog */}
      <ConfirmDialog
        open={!!categoryToDelete}
        title="Eliminar Categoría"
        description={`¿Estás seguro de que deseas eliminar la categoría "${categoryToDelete?.name}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        onConfirm={confirmDeleteCategory}
        onCancel={() => setCategoryToDelete(null)}
        variant="destructive"
      />
        </div>
      </div>
    </ProtectedRoute>
  );
}
