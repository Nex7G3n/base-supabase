// ============================================================================
// TIPOS PARA EL SISTEMA DE GESTIÓN
// ============================================================================

export interface User {
  id: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  avatar_url?: string;
  is_active: boolean;
  last_login?: string;
  created_at: string;
  updated_at: string;
  user_roles?: UserRole[];
  user_permissions?: UserPermission[];
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role_id: string;
  assigned_by?: string;
  assigned_at: string;
  is_active: boolean;
  roles?: Role;
}

export interface UserPermission {
  id: string;
  user_id: string;
  permission_id: string;
  granted: boolean;
  assigned_by?: string;
  assigned_at: string;
  expires_at?: string;
  permissions?: Permission;
}

export interface Module {
  id: string;
  name: string;
  description?: string;
  path?: string;
  icon?: string;
  is_active: boolean;
  parent_id?: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
  children?: Module[];
}

export interface Permission {
  id: string;
  name: string;
  description?: string;
  module_id?: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'execute';
  is_active: boolean;
  created_at: string;
  updated_at: string;
  module?: Module;
}

export interface UserRole {
  id: string;
  user_id: string;
  role_id: string;
  assigned_by?: string;
  assigned_at: string;
  is_active: boolean;
  user?: User;
  role?: Role;
  assigned_by_user?: User;
}

export interface RolePermission {
  id: string;
  role_id: string;
  permission_id: string;
  granted: boolean;
  created_at: string;
  role?: Role;
  permission?: Permission;
}

export interface UserPermission {
  id: string;
  user_id: string;
  permission_id: string;
  granted: boolean;
  assigned_by?: string;
  assigned_at: string;
  expires_at?: string;
  user?: User;
  permission?: Permission;
  assigned_by_user?: User;
}

// ============================================================================
// TIPOS DE RESPUESTA PARA APIs
// ============================================================================

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ============================================================================
// TIPOS PARA FORMULARIOS
// ============================================================================

export interface CreateUserRequest {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role_ids?: string[];
}

export interface UpdateUserRequest {
  first_name?: string;
  last_name?: string;
  phone?: string;
  avatar_url?: string;
  is_active?: boolean;
  role_ids?: string[];
}

export interface CreateRoleRequest {
  name: string;
  description?: string;
  permission_ids?: string[];
}

export interface UpdateRoleRequest {
  name?: string;
  description?: string;
  is_active?: boolean;
}

export interface CreateModuleRequest {
  name: string;
  description?: string;
  path?: string;
  icon?: string;
  parent_id?: string;
  sort_order?: number;
}

export interface UpdateModuleRequest {
  name?: string;
  description?: string;
  path?: string;
  icon?: string;
  is_active?: boolean;
  parent_id?: string;
  sort_order?: number;
}

export interface AssignRoleRequest {
  user_id: string;
  role_id: string;
}

export interface AssignPermissionRequest {
  role_id?: string;
  user_id?: string;
  permission_id: string;
  granted: boolean;
  expires_at?: string;
}

// ============================================================================
// TIPOS PARA CONTEXTO DE AUTENTICACIÓN
// ============================================================================

export interface AuthUser {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  roles: Role[];
  permissions: string[];
  avatar_url?: string;
  is_active: boolean;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  permissions: string[];
  roles: string[];
}

// ============================================================================
// TIPOS PARA FILTROS Y BÚSQUEDAS
// ============================================================================

export interface UserFilters {
  search?: string;
  is_active?: boolean;
  role_id?: string;
  created_from?: string;
  created_to?: string;
}

export interface RoleFilters {
  search?: string;
  is_active?: boolean;
}

export interface ModuleFilters {
  search?: string;
  is_active?: boolean;
  parent_id?: string;
}

export interface PermissionFilters {
  search?: string;
  module_id?: string;
  action?: string;
  is_active?: boolean;
}

// ============================================================================
// TIPOS PARA CREACIÓN Y ACTUALIZACIÓN
// ============================================================================

export interface CreateRoleRequest {
  name: string;
  description?: string;
  is_active?: boolean;
  is_default?: boolean;
}

export interface UpdateRoleRequest {
  name?: string;
  description?: string;
  is_active?: boolean;
  is_default?: boolean;
}

export interface CreatePermissionRequest {
  name: string;
  description?: string;
  module_id?: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'execute';
  is_active?: boolean;
}

export interface UpdatePermissionRequest {
  name?: string;
  description?: string;
  module_id?: string;
  action?: 'create' | 'read' | 'update' | 'delete' | 'execute';
  is_active?: boolean;
}

export interface CreateModuleRequest {
  name: string;
  description?: string;
  path?: string;
  icon?: string;
  parent_id?: string;
  sort_order?: number;
  is_active?: boolean;
}

export interface UpdateModuleRequest {
  name?: string;
  description?: string;
  path?: string;
  icon?: string;
  parent_id?: string;
  sort_order?: number;
  is_active?: boolean;
}

// ============================================================================
// TIPOS PARA NAVEGACIÓN Y MENÚS
// ============================================================================

export interface MenuItem {
  id: string;
  label: string;
  path?: string;
  icon?: string;
  children?: MenuItem[];
  permissions?: string[];
  visible: boolean;
}

export interface NavigationConfig {
  items: MenuItem[];
  user: AuthUser;
}

// ============================================================================
// CONSTANTES
// ============================================================================

export const ROLE_NAMES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MANAGER: 'manager',
  USER: 'user'
} as const;

export const PERMISSION_ACTIONS = {
  CREATE: 'create',
  READ: 'read',
  UPDATE: 'update',
  DELETE: 'delete',
  EXECUTE: 'execute'
} as const;

export const MODULE_NAMES = {
  DASHBOARD: 'dashboard',
  USERS: 'users',
  ROLES: 'roles',
  PERMISSIONS: 'permissions',
  MODULES: 'modules',
  REPORTS: 'reports',
  SETTINGS: 'settings',
  SUPPLIERS: 'suppliers',
  PURCHASE_ORDERS: 'purchase_orders',
  CLIENTS: 'clients'
} as const;



// ============================================================================
// TIPOS PARA PROVEEDORES
// ============================================================================

export interface Supplier {
  id: string;
  name: string;
  business_name?: string;
  ruc?: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by: string;
  created_by_user?: User;
}

export interface CreateSupplierRequest {
  name: string;
  business_name?: string;
  ruc?: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  is_active?: boolean;
}

export interface UpdateSupplierRequest {
  name?: string;
  business_name?: string;
  ruc?: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  is_active?: boolean;
}

export interface SupplierFilters {
  search?: string;
  is_active?: boolean;
  city?: string;
  country?: string;
  created_from?: string;
  created_to?: string;
}

// ============================================================================
// TIPOS PARA ÓRDENES DE COMPRA
// ============================================================================

export interface PurchaseOrder {
  id: string;
  order_number: string;
  supplier_id: string;
  order_date: string;
  expected_delivery_date?: string;
  status: 'draft' | 'pending' | 'approved' | 'received' | 'cancelled';
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  notes?: string;
  created_by: string;
  approved_by?: string;
  received_by?: string;
  created_at: string;
  updated_at: string;
  supplier?: Supplier;
  created_by_user?: User;
  approved_by_user?: User;
  received_by_user?: User;
  purchase_order_items?: PurchaseOrderItem[];
}

export interface PurchaseOrderItem {
  id: string;
  purchase_order_id: string;
  product_name: string;
  description?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  received_quantity?: number;
  created_at: string;
  updated_at: string;
}

export interface CreatePurchaseOrderRequest {
  supplier_id: string;
  order_date: string;
  expected_delivery_date?: string;
  status?: PurchaseOrder['status'];
  notes?: string;
  items: CreatePurchaseOrderItemRequest[];
}

export interface CreatePurchaseOrderItemRequest {
  product_name: string;
  description?: string;
  quantity: number;
  unit_price: number;
}

export interface UpdatePurchaseOrderRequest {
  supplier_id?: string;
  order_date?: string;
  expected_delivery_date?: string;
  status?: PurchaseOrder['status'];
  notes?: string;
  items?: UpdatePurchaseOrderItemRequest[];
}

export interface UpdatePurchaseOrderItemRequest {
  id?: string;
  product_name?: string;
  description?: string;
  quantity?: number;
  unit_price?: number;
  received_quantity?: number;
}

export interface PurchaseOrderFilters {
  search?: string;
  supplier_id?: string;
  status?: PurchaseOrder['status'];
  order_date_from?: string;
  order_date_to?: string;
  created_by?: string;
  approved_by?: string;
}

// ============================================================================
// TIPOS PARA REPORTES DE COMPRAS
// ============================================================================

export interface PurchaseReport {
  supplier_id: string;
  supplier_name: string;
  total_orders: number;
  total_amount: number;
  average_order_amount: number;
  last_order_date?: string;
  orders_by_status: {
    draft: number;
    pending: number;
    approved: number;
    received: number;
    cancelled: number;
  };
}

export interface PurchaseReportFilters {
  supplier_id?: string;
  date_from: string;
  date_to: string;
  status?: PurchaseOrder['status'];
}

export interface PurchaseReportRequest {
  filters: PurchaseReportFilters;
  group_by?: 'supplier' | 'month' | 'status';
  include_items?: boolean;
}

// ============================================================================
// TIPOS PARA CLIENTES
// ============================================================================

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  tax_id?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateClientRequest {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  tax_id?: string;
}

export interface UpdateClientRequest {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  tax_id?: string;
}

export interface ClientFilters {
  search?: string;
  created_from?: string;
  created_to?: string;
}

// ============================================================================
// TIPOS PARA PRODUCTOS
// ============================================================================

export interface CategoryProduct {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  image?: string;
  category_id?: string;
  created_at: string;
  updated_at: string;
  category_product?: CategoryProduct;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  stock: number;
  image?: string;
  category_id?: string;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
  image?: string;
  category_id?: string;
}

export interface ProductFilters {
  search?: string;
  min_price?: number;
  max_price?: number;
  min_stock?: number;
  max_stock?: number;
  category_id?: string;
  created_from?: string;
  created_to?: string;
}

export interface CreateCategoryProductRequest {
  name: string;
  description?: string;
  is_active?: boolean;
}

export interface UpdateCategoryProductRequest {
  name?: string;
  description?: string;
  is_active?: boolean;
}

export interface CategoryProductFilters {
  search?: string;
  is_active?: boolean;
}
