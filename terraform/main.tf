terraform {
  required_version = ">= 1.5.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.100"
    }
  }
}

provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "fashionstore" {
  name     = "${var.name_prefix}-rg"
  location = var.location

  tags = {
    project = "FashionStore"
    course  = "Ingenieria Web II"
  }
}

resource "azurerm_container_registry" "fashionstore" {
  name                = "${replace(var.name_prefix, "-", "")}acr"
  resource_group_name = azurerm_resource_group.fashionstore.name
  location            = azurerm_resource_group.fashionstore.location
  sku                 = "Basic"
  admin_enabled       = false
}

resource "azurerm_key_vault" "fashionstore" {
  name                       = "${var.name_prefix}-kv"
  location                   = azurerm_resource_group.fashionstore.location
  resource_group_name        = azurerm_resource_group.fashionstore.name
  tenant_id                  = var.tenant_id
  sku_name                   = "standard"
  purge_protection_enabled   = false
  soft_delete_retention_days = 7
}

resource "azurerm_kubernetes_cluster" "fashionstore" {
  name                = "${var.name_prefix}-aks"
  location            = azurerm_resource_group.fashionstore.location
  resource_group_name = azurerm_resource_group.fashionstore.name
  dns_prefix          = var.name_prefix

  default_node_pool {
    name       = "default"
    node_count = var.node_count
    vm_size    = var.vm_size
  }

  identity {
    type = "SystemAssigned"
  }

  network_profile {
    network_plugin = "azure"
  }
}

# Secrets are injected from variables (never hardcoded) and stored in Key Vault.
resource "azurerm_key_vault_secret" "mongo_uri" {
  name         = "FashionStore-MongoUri"
  value        = var.mongodb_uri
  key_vault_id = azurerm_key_vault.fashionstore.id
}

resource "azurerm_key_vault_secret" "jwt_secret" {
  name         = "FashionStore-JwtSecret"
  value        = var.jwt_secret
  key_vault_id = azurerm_key_vault.fashionstore.id
}

resource "azurerm_key_vault_secret" "admin_password" {
  name         = "FashionStore-AdminPassword"
  value        = var.admin_password
  key_vault_id = azurerm_key_vault.fashionstore.id
}

resource "azurerm_key_vault_access_policy" "aks" {
  key_vault_id = azurerm_key_vault.fashionstore.id
  tenant_id    = azurerm_kubernetes_cluster.fashionstore.kubelet_identity[0].tenant_id
  object_id    = azurerm_kubernetes_cluster.fashionstore.kubelet_identity[0].object_id

  secret_permissions = ["get", "list"]
}
