import { supabase } from '@/common/supabaseClient';
import { 
  CategoryProduct, 
  CreateCategoryProductRequest, 
  UpdateCategoryProductRequest, 
  CategoryProductFilters,
  ApiResponse 
} from '@/types/management.types';

export class CategoryProductsService {
  /**
   * Obtiene todas las categorías con filtros opcionales
   */
  static async getAll(filters?: CategoryProductFilters): Promise<ApiResponse<CategoryProduct[]>> {
    try {
      let query = supabase
        .from('category_product')
        .select('*')
        .order('name', { ascending: true });

      // Aplicar filtros
      if (filters?.search) {
        query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      if (filters?.is_active !== undefined) {
        query = query.eq('is_active', filters.is_active);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error al obtener categorías:', error);
        return {
          success: false,
          error: error.message,
          message: 'Error al obtener la lista de categorías'
        };
      }

      return {
        success: true,
        data: data || [],
        message: 'Categorías obtenidas exitosamente'
      };
    } catch (error) {
      console.error('Error inesperado al obtener categorías:', error);
      return {
        success: false,
        error: 'Error inesperado',
        message: 'Error inesperado al obtener las categorías'
      };
    }
  }

  /**
   * Obtiene solo las categorías activas
   */
  static async getAllActive(): Promise<ApiResponse<CategoryProduct[]>> {
    return this.getAll({ is_active: true });
  }

  /**
   * Obtiene una categoría por ID
   */
  static async getById(id: string): Promise<ApiResponse<CategoryProduct>> {
    try {
      const { data, error } = await supabase
        .from('category_product')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error al obtener categoría:', error);
        return {
          success: false,
          error: error.message,
          message: 'Error al obtener la categoría'
        };
      }

      return {
        success: true,
        data,
        message: 'Categoría obtenida exitosamente'
      };
    } catch (error) {
      console.error('Error inesperado al obtener categoría:', error);
      return {
        success: false,
        error: 'Error inesperado',
        message: 'Error inesperado al obtener la categoría'
      };
    }
  }

  /**
   * Crea una nueva categoría
   */
  static async create(categoryData: CreateCategoryProductRequest): Promise<ApiResponse<CategoryProduct>> {
    try {
      const { data, error } = await supabase
        .from('category_product')
        .insert([{
          ...categoryData,
          is_active: categoryData.is_active !== undefined ? categoryData.is_active : true
        }])
        .select()
        .single();

      if (error) {
        console.error('Error al crear categoría:', error);
        return {
          success: false,
          error: error.message,
          message: 'Error al crear la categoría'
        };
      }

      return {
        success: true,
        data,
        message: 'Categoría creada exitosamente'
      };
    } catch (error) {
      console.error('Error inesperado al crear categoría:', error);
      return {
        success: false,
        error: 'Error inesperado',
        message: 'Error inesperado al crear la categoría'
      };
    }
  }

  /**
   * Actualiza una categoría existente
   */
  static async update(id: string, categoryData: UpdateCategoryProductRequest): Promise<ApiResponse<CategoryProduct>> {
    try {
      const { data, error } = await supabase
        .from('category_product')
        .update(categoryData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error al actualizar categoría:', error);
        return {
          success: false,
          error: error.message,
          message: 'Error al actualizar la categoría'
        };
      }

      return {
        success: true,
        data,
        message: 'Categoría actualizada exitosamente'
      };
    } catch (error) {
      console.error('Error inesperado al actualizar categoría:', error);
      return {
        success: false,
        error: 'Error inesperado',
        message: 'Error inesperado al actualizar la categoría'
      };
    }
  }

  /**
   * Elimina una categoría
   */
  static async delete(id: string): Promise<ApiResponse<void>> {
    try {
      // Verificar si hay productos usando esta categoría
      const { count } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('category_id', id);

      if (count && count > 0) {
        return {
          success: false,
          error: 'No se puede eliminar una categoría que tiene productos asociados',
          message: `Esta categoría tiene ${count} producto(s) asociado(s)`
        };
      }

      const { error } = await supabase
        .from('category_product')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error al eliminar categoría:', error);
        return {
          success: false,
          error: error.message,
          message: 'Error al eliminar la categoría'
        };
      }

      return {
        success: true,
        message: 'Categoría eliminada exitosamente'
      };
    } catch (error) {
      console.error('Error inesperado al eliminar categoría:', error);
      return {
        success: false,
        error: 'Error inesperado',
        message: 'Error inesperado al eliminar la categoría'
      };
    }
  }

  /**
   * Verifica si existe una categoría con el nombre especificado
   */
  static async existsByName(name: string, excludeId?: string): Promise<boolean> {
    try {
      let query = supabase
        .from('category_product')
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
   * Activa o desactiva una categoría
   */
  static async toggleStatus(id: string, is_active: boolean): Promise<ApiResponse<CategoryProduct>> {
    try {
      const { data, error } = await supabase
        .from('category_product')
        .update({ is_active })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error al cambiar estado de categoría:', error);
        return {
          success: false,
          error: error.message,
          message: 'Error al cambiar el estado de la categoría'
        };
      }

      return {
        success: true,
        data,
        message: `Categoría ${is_active ? 'activada' : 'desactivada'} exitosamente`
      };
    } catch (error) {
      console.error('Error inesperado al cambiar estado:', error);
      return {
        success: false,
        error: 'Error inesperado',
        message: 'Error inesperado al cambiar el estado de la categoría'
      };
    }
  }

  /**
   * Obtiene estadísticas de categorías
   */
  static async getStats(): Promise<ApiResponse<{
    total: number;
    active: number;
    inactive: number;
  }>> {
    try {
      // Total de categorías
      const { count: total } = await supabase
        .from('category_product')
        .select('*', { count: 'exact', head: true });

      // Categorías activas
      const { count: active } = await supabase
        .from('category_product')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      // Categorías inactivas
      const { count: inactive } = await supabase
        .from('category_product')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', false);

      return {
        success: true,
        data: {
          total: total || 0,
          active: active || 0,
          inactive: inactive || 0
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
