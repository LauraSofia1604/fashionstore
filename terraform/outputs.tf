output "resource_group" {
  description = "Resource group created for FashionStore."
  value       = azurerm_resource_group.fashionstore.name
}

output "aks_cluster" {
  description = "AKS cluster name."
  value       = azurerm_kubernetes_cluster.fashionstore.name
}

output "container_registry" {
  description = "ACR login server used to push the Docker images."
  value       = azurerm_container_registry.fashionstore.login_server
}

output "key_vault" {
  description = "Key Vault that stores the application secrets."
  value       = azurerm_key_vault.fashionstore.name
}
