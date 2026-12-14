variable "name_prefix" {
  description = "Prefix used for all Azure resource names."
  type        = string
  default     = "fashionstore-dev"
}

variable "location" {
  description = "Azure region for the resource group."
  type        = string
  default     = "East US"
}

variable "tenant_id" {
  description = "Azure AD tenant ID where Key Vault is created."
  type        = string
  sensitive   = true
}

variable "node_count" {
  description = "Number of nodes in the AKS default pool."
  type        = number
  default     = 1
}

variable "vm_size" {
  description = "VM size for the AKS nodes."
  type        = string
  default     = "Standard_DS2_v2"
}

variable "mongodb_uri" {
  description = "MongoDB connection string. Supply it through a tfvars file or environment variable; never commit it."
  type        = string
  sensitive   = true
}

variable "jwt_secret" {
  description = "Secret used to sign JWT tokens."
  type        = string
  sensitive   = true
}

variable "admin_password" {
  description = "Initial admin password for the FashionStore seed."
  type        = string
  sensitive   = true
}
