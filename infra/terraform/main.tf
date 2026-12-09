module "vpc" {
  source = "./modules/vpc"

  project_name         = var.project_name
  environment          = var.environment
  vpc_cidr             = var.vpc_cidr
  public_subnet_cidrs  = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs
}

module "security" {
  source = "./modules/security"

  project_name     = var.project_name
  environment      = var.environment
  vpc_id           = module.vpc.vpc_id
  allowed_ssh_cidr = var.allowed_ssh_cidr
}

module "compute" {
  source = "./modules/compute"

  project_name        = var.project_name
  environment         = var.environment
  subnet_id           = module.vpc.public_subnet_ids[0]
  security_group_id   = module.security.app_security_group_id
  instance_type       = var.instance_type
  ssh_key_name        = var.ssh_key_name
  enable_k3s          = var.enable_k3s
  ecr_repository_name = var.ecr_repository_name
}
