#!/bin/bash
#issues a short-lived client certificate for one person and writes their kubeconfig
#kubernetes cannot revoke client certificates, so they expire quickly instead
#usage (Git Bash, BAW/backend, current context kind-baw): bash cluster/rbac-user.sh <name> <baw-viewers|baw-developers|baw-admins> [hours, default 24]
set -euo pipefail

NAME=${1:?usage: rbac-user.sh <name> <group> [hours]}
GROUP=${2:?usage: rbac-user.sh <name> <group> [hours]}
HOURS=${3:-24}

case "$GROUP" in
  baw-viewers|baw-developers|baw-admins) ;;
  *) echo "Unknown group $GROUP (baw-viewers, baw-developers, baw-admins)"; exit 1 ;;
esac

OUT=kubeconfigs #ignored by git, holds private keys
mkdir -p "$OUT"
umask 077
#relative temp dir: git bash would otherwise have to translate /tmp paths for windows binaries
TMP=$(mktemp -d "$OUT/tmp.XXXXXX")
trap 'rm -rf "$TMP"; kubectl delete csr "$NAME" --ignore-not-found >/dev/null' EXIT

#private key never leaves this machine, only the signing request goes to the cluster
openssl genrsa -out "$TMP/key.pem" 2048 2>/dev/null
MSYS_NO_PATHCONV=1 openssl req -new -key "$TMP/key.pem" -subj "/CN=$NAME/O=$GROUP" -out "$TMP/req.csr"

kubectl delete csr "$NAME" --ignore-not-found >/dev/null
kubectl apply -f - <<EOF
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: $NAME
spec:
  request: $(base64 -w0 < "$TMP/req.csr")
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: $((HOURS * 3600))
  usages:
    - client auth
EOF
kubectl certificate approve "$NAME"

CERT=""
for _ in $(seq 1 15); do
  CERT=$(kubectl get csr "$NAME" -o jsonpath='{.status.certificate}')
  [ -n "$CERT" ] && break
  sleep 1
done
[ -n "$CERT" ] || { echo "Certificate was not issued"; exit 1; }
echo "$CERT" | base64 -d > "$TMP/cert.pem"

SERVER=$(kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}')
kubectl config view --raw --minify -o jsonpath='{.clusters[0].cluster.certificate-authority-data}' | base64 -d > "$TMP/ca.pem"

KC="$OUT/$NAME.kubeconfig"
rm -f "$KC"
kubectl config --kubeconfig="$KC" set-cluster baw --server="$SERVER" --certificate-authority="$TMP/ca.pem" --embed-certs=true >/dev/null
kubectl config --kubeconfig="$KC" set-credentials "$NAME" --client-certificate="$TMP/cert.pem" --client-key="$TMP/key.pem" --embed-certs=true >/dev/null
kubectl config --kubeconfig="$KC" set-context "$NAME@baw" --cluster=baw --user="$NAME" --namespace=baw >/dev/null
kubectl config --kubeconfig="$KC" use-context "$NAME@baw" >/dev/null

echo "Kubeconfig for $NAME ($GROUP), valid ${HOURS}h: $KC"
echo "Test: kubectl --kubeconfig $KC auth can-i --list -n baw"
