#!/bin/bash
#one-time vault setup: init, unseal, kv engine, read-only policy, kubernetes auth for ESO
#run from Git Bash in BAW/backend after bootstrap.sh, then scripts/vault-seed.sh
set -euo pipefail

NS=vault
POD=vault-0
APP_NS=baw
SA=vault-reader
ROLE=baw-eso

vexec() { kubectl exec -i -n "$NS" "$POD" -- "$@"; }

echo "Waiting for $POD to be running..."
kubectl wait --for=jsonpath='{.status.phase}'=Running "pod/$POD" -n "$NS" --timeout=180s

#vault status exits 2 when sealed, so its exit code is ignored here
STATUS=$(vexec vault status -format=json || true)

if echo "$STATUS" | grep -q '"initialized": true'; then #if vault is initialized give unseal key and token
  echo "Vault already initialized"
  read -r -s -p "Unseal key: " UNSEAL_KEY; echo
  read -r -s -p "Root token: " ROOT_TOKEN; echo
else #if not vault creates key and token
  echo "Initializing vault (1 key share, local setup)..."
  INIT=$(vexec vault operator init -key-shares=1 -key-threshold=1 -format=json)
  UNSEAL_KEY=$(echo "$INIT" | tr -d '\n ' | sed -E 's/.*"unseal_keys_b64":\["([^"]+)".*/\1/')
  ROOT_TOKEN=$(echo "$INIT" | tr -d '\n ' | sed -E 's/.*"root_token":"([^"]+)".*/\1/')
  unset INIT
  echo
  echo "================ SAVE BOTH VALUES IN YOUR PASSWORD MANAGER NOW ================"
  echo "They are shown only once and are not written to any file."
  echo "Unseal key: $UNSEAL_KEY"
  echo "Root token: $ROOT_TOKEN"
  echo "================================================================================"
  read -r -p "Press Enter after you saved them..." _
  clear || true #remove the values from the visible terminal
fi

echo "Unsealing..."
#values go through stdin, never as kubectl arguments on this machine
printf '%s\n' "$UNSEAL_KEY" | vexec sh -c 'read -r K; vault operator unseal "$K" >/dev/null'

echo "Logging in..."
printf '%s\n' "$ROOT_TOKEN" | vexec sh -c 'read -r T; vault login -no-print "$T"'
unset UNSEAL_KEY ROOT_TOKEN
#the cli token file inside the pod is removed whatever happens next
trap 'vexec sh -c "rm -f ~/.vault-token"' EXIT

echo "KV v2 engine at secret/..."
vexec vault secrets list -format=json | grep -q '"secret/"' || vexec vault secrets enable -path=secret kv-v2

echo "Policy baw-policy (read-only secret/baw/*)..."
vexec vault policy write baw-policy - <<'EOF'
path "secret/data/baw/*" {
  capabilities = ["read"]
}
path "secret/metadata/baw/*" {
  capabilities = ["read", "list"]
}
EOF


echo "Kubernetes auth for ESO..."
vexec vault auth list -format=json | grep -q '"kubernetes/"' || vexec vault auth enable kubernetes
#vault runs in the cluster, it uses its own service account to call TokenReview
vexec vault write auth/kubernetes/config kubernetes_host="https://kubernetes.default.svc:443"
vexec vault write "auth/kubernetes/role/$ROLE" \
  bound_service_account_names="$SA" \
  bound_service_account_namespaces="$APP_NS" \
  audience=vault \
  policies=baw-policy \
  ttl=1h

echo "Policy and role for argo cd (github oauth secret for dex)..."
vexec vault policy write argocd-policy - <<'EOF'
path "secret/data/argocd/*" {
  capabilities = ["read"]
}
path "secret/metadata/argocd/*" {
  capabilities = ["read", "list"]
}
EOF
vexec vault write auth/kubernetes/role/argocd-eso \
  bound_service_account_names="$SA" \
  bound_service_account_namespaces=argocd \
  audience=vault \
  policies=argocd-policy \
  ttl=1h

echo
echo "Done. Next: scripts/vault-seed.sh to write the secret values (once, they persist now)."
