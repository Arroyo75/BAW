#!/bin/bash
#vault starts sealed after every cluster or docker restart, run this from Git Bash to unlock it
set -euo pipefail

NS=vault
POD=vault-0

echo "Waiting for $POD to be running..."
kubectl wait --for=jsonpath='{.status.phase}'=Running "pod/$POD" -n "$NS" --timeout=180s

STATUS=$(kubectl exec -n "$NS" "$POD" -- vault status -format=json || true)
if echo "$STATUS" | grep -q '"sealed": false'; then
  echo "Vault is already unsealed"
  exit 0
fi

read -r -s -p "Unseal key: " KEY; echo
#key goes through stdin, never as kubectl argument on this machine
printf '%s\n' "$KEY" | kubectl exec -i -n "$NS" "$POD" -- sh -c 'read -r K; vault operator unseal "$K" >/dev/null'
unset KEY

kubectl exec -n "$NS" "$POD" -- vault status | grep -E "Sealed|Initialized"
echo "Vault unsealed. ESO resumes syncing secrets on its own."
