// Category related attributes
const categoryAttributes = {
  include: ['category_id', 'category_name', 'description', 'created_at', 'created_by', 'updated_at', 'updated_by', 'is_deleted']
};

// Subcategory related attributes
const subcategoryAttributes = {
  include: ['subcategory_id', 'category_id', 'subcategory_name', 'description', 'created_at', 'created_by', 'updated_at', 'updated_by', 'is_deleted']
};

// Auth related attributes
const authAttributes = {
  include: ['employee_id', 'username', 'email', 'full_name', 'contact_number', 'role_id', 'account_status', 'last_login', 'created_at', 'updated_at', 'is_deleted'],
  exclude: ['password']
};

// Role related attributes
const roleMasterAttributes = {
  include: ['role_id', 'role_name', 'permissions', 'description', 'created_at', 'updated_at', 'is_deleted']
};

// Store related attributes
const storeAttributes = {
  include: ['store_id', 'store_name', 'store_code', 'address', 'contact_number', 'email', 'created_at', 'updated_at', 'is_deleted','image']
};
const rateAttributes = {
  include: [
    'rate_id',
    'category_id',
    'rate_per_gram',
    'rate_date',
    'created_at',
    'updated_at',
    'is_deleted'
  ]
};

// Employee related attributes
const employeeAttributes = {
  include: ['employee_id', 'role_id', 'store_id', 'username', 'full_name', 'email', 'phone', 'address', 'date_of_birth', 'joining_date', 'profile_image', 'account_status', 'last_login', 'created_at', 'created_by', 'updated_at', 'updated_by', 'is_deleted'],
  exclude: ['password_hash', 'password_reset_token', 'password_reset_expires']
};


// Product related attributes
const productAttributes = {
  include: ['product_id', 'product_code','hsn_code','product_name','category_id','subcategory_id','weight','purity_percentage','fine_weight','making_charges', 'stone_charges','quantity','product_images', 'created_at', 'created_by', 'updated_at', 'updated_by', 'is_deleted']
};
const inventoryAttributes = {
  include: ['inventory_id', 'product_id','store_id','available_quantity','reserved_quantity', 'created_at', 'created_by', 'updated_at', 'updated_by', 'is_deleted']
};


const financeTransactionAttributes = {
  include: [
    'transaction_id',
    'store_id',
    'transaction_date',
    'type',
    'description',
    'amount',
    'employee_id',
    'created_at',
    'updated_at',
    'created_by',
    'updated_by',
    'is_deleted',
    'deleted_at'
  ]
};
const customerAttributes = {
  include: ['customer_id', 'name', 'phone', 'email', 'address', 'created_at', 'created_by', 'updated_at', 'updated_by', 'is_deleted'],
  exclude: []
};

const saleAttributes = {
  include: [
    'id',
    'customer_id',
    'site_id',
    'task_id',
    'payment_mode',
    'total_amount',
    'discount',
    'final_amount',
    'sale_date',
    'status',
    'remarks',
    'created_at',
    'created_by',
    'updated_at',
    'updated_by',
    'is_deleted'
  ]
};


module.exports = {
  customerAttributes,
  rateAttributes,
  categoryAttributes,
  subcategoryAttributes,
  authAttributes,
  roleMasterAttributes,
  storeAttributes,
  employeeAttributes,
  productAttributes,
  financeTransactionAttributes,
  inventoryAttributes,
  saleAttributes
}; 