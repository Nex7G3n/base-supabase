import { supabase } from '@/common/supabaseClient';
import { 
  Product, 
  CreateProductRequest, 
  UpdateProductRequest, 
  ProductFilters,
  ApiResponse 
} from '@/types/management.types';

export class ProductsService {
  /**
   * Obtiene todos los productos con filtros opcionales
   */
 static async getAll(filters?: ProductFilters): Promise<ApiResponse<Product[]>> {
    try {
      let query = supabase
        .from('products')
        .select('*, category_product(*)')
        .order('created_at', { ascending: false });

      // Aplicar filtros
      if (filters?.search) {
        query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      if (filters?.category_id) {
        query = query.eq('category_id', filters.category_id);
      }

      if (filters?.min_price !== undefined) {
        query = query.gte('price', filters.min_price);
      }

      if (filters?.max_price !== undefined) {
        query = query.lte('price', filters.max_price);
      }

      if (filters?.min_stock !== undefined) {
        query = query.gte('stock', filters.min_stock);
      }

      if (filters?.max_stock !== undefined) {
        query = query.lte('stock', filters.max_stock);
      }

      if (filters?.created_from) {
        query = query.gte('created_at', filters.created_from);
      }

      if (filters?.created_to) {
        query = query.lte('created_at', filters.created_to);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error al obtener productos:', error);
        return {
          success: false,
          error: error.message,
          message: 'Error al obtener la lista de productos'
        };
      }

      return {
        success: true,
        data: data || [],
        message: 'Productos obtenidos exitosamente'
      };
    } catch (error) {
      console.error('Error inesperado al obtener productos:', error);
      return {
        success: false,
        error: 'Error inesperado',
        message: 'Error inesperado al obtener los productos'
      };
    }
  }

  /**
   * Obtiene un producto por ID
   */
  static async getById(id: string): Promise<ApiResponse<Product>> {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error al obtener producto:', error);
        return {
          success: false,
          error: error.message,
          message: 'Error al obtener el producto'
        };
      }

      return {
        success: true,
        data,
        message: 'Producto obtenido exitosamente'
      };
    } catch (error) {
      console.error('Error inesperado al obtener producto:', error);
      return {
        success: false,
        error: 'Error inesperado',
        message: 'Error inesperado al obtener el producto'
      };
    }
  }

  /**
   * Crea un nuevo producto
   */
  static async create(productData: CreateProductRequest): Promise<ApiResponse<Product>> {
    try {
      const { data, error } = await supabase
        .from('products')
        .insert([productData])
        .select()
        .single();

      if (error) {
        console.error('Error al crear producto:', error);
        return {
          success: false,
          error: error.message,
          message: 'Error al crear el producto'
        };
      }

      return {
        success: true,
        data,
        message: 'Producto creado exitosamente'
      };
    } catch (error) {
      console.error('Error inesperado al crear producto:', error);
      return {
        success: false,
        error: 'Error inesperado',
        message: 'Error inesperado al crear el producto'
      };
    }
  }

  /**
   * Actualiza un producto existente
   */
  static async update(id: string, productData: UpdateProductRequest): Promise<ApiResponse<Product>> {
    try {
      const { data, error } = await supabase
        .from('products')
        .update(productData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error al actualizar producto:', error);
        return {
          success: false,
          error: error.message,
          message: 'Error al actualizar el producto'
        };
      }

      return {
        success: true,
        data,
        message: 'Producto actualizado exitosamente'
      };
    } catch (error) {
      console.error('Error inesperado al actualizar producto:', error);
      return {
        success: false,
        error: 'Error inesperado',
        message: 'Error inesperado al actualizar el producto'
      };
    }
  }

  /**
   * Elimina un producto
   */
  static async delete(id: string): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error al eliminar producto:', error);
        return {
          success: false,
          error: error.message,
          message: 'Error al eliminar el producto'
        };
      }

      return {
        success: true,
        message: 'Producto eliminado exitosamente'
      };
    } catch (error) {
      console.error('Error inesperado al eliminar producto:', error);
      return {
        success: false,
        error: 'Error inesperado',
        message: 'Error inesperado al eliminar el producto'
      };
    }
  }

  /**
   * Verifica si existe un producto con el nombre especificado
   */
  static async existsByName(name: string, excludeId?: string): Promise<boolean> {
    try {
      let query = supabase
        .from('products')
        .select('id')
        .eq('name', name);

      if (excludeId) {
        query = query.neq('id', excludeId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error al verificar nombre:', error);
        return false;
      }

      return (data && data.length > 0);
    } catch (error) {
      console.error('Error inesperado al verificar nombre:', error);
      return false;
    }
  }

  /**
   * Obtiene estadísticas básicas de productos
   */
  static async getStats(): Promise<ApiResponse<{
    total: number;
    lowStock: number;
    outOfStock: number;
    totalValue: number;
  }>> {
    try {
      // Total de productos
      const { count: total } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });

      // Productos con stock bajo (menos de 10 unidades)
      const { count: lowStock } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .lt('stock', 10)
        .gt('stock', 0);

      // Productos sin stock
      const { count: outOfStock } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('stock', 0);

      // Valor total del inventario
      const { data: products } = await supabase
        .from('products')
        .select('price, stock');

      const totalValue = products?.reduce((sum, product) => {
        return sum + (product.price * product.stock);
      }, 0) || 0;

      return {
        success: true,
        data: {
          total: total || 0,
          lowStock: lowStock || 0,
          outOfStock: outOfStock || 0,
          totalValue: totalValue
        },
        message: 'Estadísticas obtenidas exitosamente'
      };
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      return {
        success: false,
        error: 'Error inesperado',
        message: 'Error al obtener las estadísticas'
      };
    }
  }
}
