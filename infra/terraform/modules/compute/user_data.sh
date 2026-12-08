#!/usr/bin/env bash
set -euo pipefail

# Bootstrap staging EC2 host with Docker, Docker Compose plugin, and optional k3s
dnf update -y
dnf install -y docker git

systemctl enable --now docker
usermod -aG docker ec2-user

# Install Docker Compose v2 CLI plugin
mkdir -p /usr/local/lib/docker/cli-plugins
curl -fsSL "https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64" \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

%{ if enable_k3s ~}
# Install lightweight k3s for single-node Kubernetes staging
curl -sfL https://get.k3s.io | sh -s - --write-kubeconfig-mode 644
%{ endif ~}

echo "b2b-oms staging host bootstrap complete."
