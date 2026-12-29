#!/bin/bash
#creates kind cluster and installs BAW infrastructure, run from Git Bash in BAW/backend
set -euo pipefail #stop if error

cd "$(dirname "$0")/.." #always running in proper folder

CLUSTER=baw #variables
GATEWAY_API_VERSION=v1.6.3
CILIUM_VERSION=1.20.5
CERT_MANAGER_VERSION=v1.21.3
METRICS_SERVER_VERSION=3.14.0
VAULT_VERSION=0.35.0
ESO_VERSION=2.15.0
ARGOCD_VERSION=10.20.2
PROMETHEUS_STACK_VERSION=94.4.0
KYVERNO_VERSION=3.10.0
TRIVY_OPERATOR_VERSION=0.38.1
FALCO_VERSION=9.2.2

step() { echo; echo "=== $1 ==="; } #util function for printing header

step "kind cluster"
if kind get clusters | grep -qx "$CLUSTER"; then #look for our cluster
  echo "cluster $CLUSTER already exists, skipping" #if cluster exist skip creating
else
  # if no etcd encryption key file, generate it once, git-ignored
  if [ ! -f cluster/node/encryption-config.yaml ]; then
    umask 077 #read only by owner privilege
    cat > cluster/node/encryption-config.yaml <<EOC #creates key file
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources: ["secrets"]
    providers:
      - secretbox:
          keys:
            - name: key1
              secret: $(head -c 32 /dev/urandom | base64)
      - identity: {}
EOC
    umask 022
  fi
  #kind needs an absolute host path for the node mount
  NODE_DIR="$(cd cluster/node && (pwd -W 2>/dev/null || pwd))"
  sed "s|__NODE_DIR__|$NODE_DIR|" cluster/kind-config.yaml > cluster/node/kind-config.rendered.yaml #changes path in the template
  kind create cluster --config cluster/node/kind-config.rendered.yaml
fi
kubectl config use-context "kind-$CLUSTER" #kubectl talks with cluster

step "node file hardening (cis 1.1.12, 4.1.1, 4.1.9)"
#kind images ship kubelet files as 644 and etcd data owned by root
for node in $(kind get nodes --name "$CLUSTER"); do #loop all nodes
  MSYS_NO_PATHCONV=1 docker exec "$node" sh -c \
    'chmod 600 /var/lib/kubelet/config.yaml /etc/systemd/system/kubelet.service.d/*.conf "$(readlink -f /etc/systemd/system/kubelet.service)"'
done #only owner changes and modifies kubelet files
MSYS_NO_PATHCONV=1 docker exec "$CLUSTER-control-plane" sh -c \
  'id etcd >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin etcd; chown -R etcd:etcd /var/lib/etcd' #if no etcd user create him without home catalogue and ability to log in, pass him etcd data

step "kubelet serving certificates"
#serverTLSBootstrap: each kubelet asks for a cert signed by the cluster ca
for i in $(seq 1 30); do #30 attempts every 2 sec
  [ "$(kubectl get csr --field-selector spec.signerName=kubernetes.io/kubelet-serving -o name | wc -l)" -ge 3 ] && break
  sleep 2
done #confirms
kubectl get csr --field-selector spec.signerName=kubernetes.io/kubelet-serving -o name | xargs -r kubectl certificate approve

step "helm repos"
helm repo add cilium https://helm.cilium.io/ >/dev/null 2>&1 || true
helm repo add jetstack https://charts.jetstack.io >/dev/null 2>&1 || true
helm repo add metrics-server https://kubernetes-sigs.github.io/metrics-server/ >/dev/null 2>&1 || true
helm repo add hashicorp https://helm.releases.hashicorp.com >/dev/null 2>&1 || true
helm repo add external-secrets https://charts.external-secrets.io >/dev/null 2>&1 || true
helm repo add argo https://argoproj.github.io/argo-helm >/dev/null 2>&1 || true
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts >/dev/null 2>&1 || true
helm repo add kyverno https://kyverno.github.io/kyverno/ >/dev/null 2>&1 || true
helm repo add aqua https://aquasecurity.github.io/helm-charts/ >/dev/null 2>&1 || true
helm repo add falcosecurity https://falcosecurity.github.io/charts >/dev/null 2>&1 || true
helm repo update cilium jetstack metrics-server hashicorp external-secrets argo prometheus-community kyverno aqua falcosecurity

step "gateway api crds $GATEWAY_API_VERSION"
#required by cilium before install, below is url
GW_URL="https://raw.githubusercontent.com/kubernetes-sigs/gateway-api/$GATEWAY_API_VERSION/config/crd/standard"
for crd in gatewayclasses gateways httproutes referencegrants grpcroutes backendtlspolicies tlsroutes; do #installs 7 types of Gateway API objects
  kubectl apply --server-side -f "$GW_URL/gateway.networking.k8s.io_$crd.yaml"
done

step "cilium $CILIUM_VERSION" #install/update
helm upgrade --install cilium cilium/cilium --version "$CILIUM_VERSION" \
  --namespace kube-system -f cluster/cilium-values.yaml --wait --timeout 10m
kubectl wait --for=condition=Ready nodes --all --timeout=5m #wait until nodes ready

step "cert-manager $CERT_MANAGER_VERSION" #same as above
helm upgrade --install cert-manager jetstack/cert-manager --version "$CERT_MANAGER_VERSION" \
  --namespace cert-manager --create-namespace --set crds.enabled=true --wait
kubectl apply -f k8s/cert-manager/cluster-issuer.yaml #applies cluster issuer

step "metrics-server $METRICS_SERVER_VERSION"
#kubelet certs are signed by the cluster ca, so no --kubelet-insecure-tls
helm upgrade --install metrics-server metrics-server/metrics-server --version "$METRICS_SERVER_VERSION" \
  --namespace kube-system --wait

step "vault $VAULT_VERSION (standalone, persistent)"
#no --wait: a fresh vault is sealed and never reports ready until cluster/vault-init.sh runs
helm upgrade --install vault hashicorp/vault --version "$VAULT_VERSION" \
  --namespace vault --create-namespace -f cluster/vault-values.yaml

step "external-secrets $ESO_VERSION" #default settings
helm upgrade --install external-secrets external-secrets/external-secrets --version "$ESO_VERSION" \
  --namespace external-secrets --create-namespace --wait

step "kyverno $KYVERNO_VERSION"
#admission policies in the chart (image signatures, trusted registries) need kyverno crds first
helm upgrade --install kyverno kyverno/kyverno --version "$KYVERNO_VERSION" \
  --namespace kyverno --create-namespace --wait

step "kube-prometheus-stack $PROMETHEUS_STACK_VERSION"
#release name must stay "monitoring", ServiceMonitor selects on it
helm upgrade --install monitoring prometheus-community/kube-prometheus-stack --version "$PROMETHEUS_STACK_VERSION" \
  --namespace monitoring --create-namespace --wait --timeout 10m

step "argo cd $ARGOCD_VERSION"
helm upgrade --install argocd argo/argo-cd --version "$ARGOCD_VERSION" \
  --namespace argocd --create-namespace -f cluster/argocd-values.yaml --wait --timeout 10m

step "argo cd route and github oauth secret"
#secret syncs once vault is initialized and seeded
kubectl apply -f cluster/argocd/

step "argo cd application" #which repo should argo follow
kubectl apply -f k8s/argocd/baw-application.yaml

step "trivy operator $TRIVY_OPERATOR_VERSION"
#last, so the first scan burst does not overlap heavy installs
#scans running workloads: vulnerabilities, misconfigurations, exposed secrets, rbac
helm upgrade --install trivy-operator aqua/trivy-operator --version "$TRIVY_OPERATOR_VERSION" \
  --namespace trivy-system --create-namespace -f cluster/trivy-operator-values.yaml --wait

step "falco $FALCO_VERSION"
#falcosidekick ui login, random password generated once, never stored in git
kubectl create namespace falco --dry-run=client -o yaml | kubectl apply -f -
if ! kubectl get secret falcosidekick-ui-auth -n falco >/dev/null 2>&1; then
  kubectl create secret generic falcosidekick-ui-auth -n falco \
    --from-literal=FALCOSIDEKICK_UI_USER="admin:$(head -c 18 /dev/urandom | base64 | tr -d '/+=')"
fi
#runtime detection with the modern ebpf probe (needs btf, works on the wsl2 kernel)
helm upgrade --install falco falcosecurity/falco --version "$FALCO_VERSION" \
  --namespace falco --create-namespace -f cluster/falco-values.yaml --wait --timeout 10m

step "network policies for infrastructure namespaces"
#default deny with explicit exceptions, applied last so installs are not affected
kubectl apply -f cluster/netpol/

echo
echo "Done. Next: cluster/vault-init.sh (once), scripts/vault-seed.sh (once), then watch: kubectl get pods -n baw -w"
