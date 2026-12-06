#!/bin/bash
#reissues kubelet serving certs after docker gave the kind nodes new ips, run from Git Bash in BAW/backend
set -euo pipefail

CLUSTER=baw
SIGNER=kubernetes.io/kubelet-serving

#kubelet asks for a new cert with its current ip only when the old one is gone
for node in $(kind get nodes --name "$CLUSTER"); do
  echo "$node: $(docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' "$node")"
  MSYS_NO_PATHCONV=1 docker exec "$node" sh -c 'rm -f /var/lib/kubelet/pki/kubelet-server-*.pem && systemctl restart kubelet'
done

#approve only pending serving csrs from the cluster nodes
for i in $(seq 1 30); do
  PENDING=$(kubectl get csr --field-selector spec.signerName=$SIGNER --no-headers \
    | awk -v c="system:node:$CLUSTER-" '$NF == "Pending" && index($4, c) == 1 {print $1}')
  [ "$(echo "$PENDING" | grep -c .)" -ge "$(kind get nodes --name "$CLUSTER" | wc -l)" ] && break
  sleep 2
done
echo "$PENDING" | xargs -r kubectl certificate approve
kubectl get csr --field-selector spec.signerName=$SIGNER
