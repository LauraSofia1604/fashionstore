# Infrastructure as Code — FashionStore (English)

This folder contains a **Terraform** example that provisions the infrastructure required by FashionStore on Azure. It is intentionally a template: no real credentials, subscription IDs or tenant IDs are committed.

## What it creates

| Resource | Purpose | Cloud model |
|---|---|---|
| Resource Group | Logical container for all resources | Management |
| Container Registry (ACR) | Stores the backend and frontend Docker images | PaaS |
| Kubernetes Cluster (AKS) | Runs the pods defined in `../k8s/` | PaaS on IaaS nodes |
| Key Vault | Stores MongoDB URI, JWT secret and admin password | Secrets management |
| Key Vault Access Policy | Grants the AKS kubelet identity read access to secrets | Security |

## Secrets management

All sensitive values are declared as `sensitive` variables in `variables.tf`. They are **not** written in `main.tf` and must be provided at runtime:

```powershell
$env:TF_VAR_tenant_id      = "00000000-0000-0000-0000-000000000000"
$env:TF_VAR_mongodb_uri    = "mongodb://user:password@host:27017/fashionstore?authSource=admin"
$env:TF_VAR_jwt_secret     = "replace-with-a-long-random-value"
$env:TF_VAR_admin_password = "replace-with-a-strong-password"

terraform init
terraform fmt -check
terraform validate
terraform plan
terraform apply
```

For a real deployment, store the Terraform state in an encrypted remote backend (for example an Azure Storage Account with versioning and CMK) and restrict who can read it. Never commit `terraform.tfstate`, `*.tfvars` or `.env` files.

## Deploying the application after `apply`

```powershell
az acr login --name <acr-name>
docker build -t <acr-name>.azurecr.io/fashionstore-backend:latest ../backend/backend2
docker build -t <acr-name>.azurecr.io/fashionstore-frontend:latest ../frontend/frontend2
docker push <acr-name>.azurecr.io/fashionstore-backend:latest
docker push <acr-name>.azurecr.io/fashionstore-frontend:latest

az aks get-credentials --resource-group fashionstore-dev-rg --name fashionstore-dev-aks
kubectl apply -k ../k8s
```

The Kubernetes manifests already consume the secrets created by Terraform (`fashionstore-secret`) or the values injected by `../k8s/deploy.ps1`.

## Clean up

```powershell
terraform destroy
```
