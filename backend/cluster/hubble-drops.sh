#!/bin/bash
#recent dropped flows from all nodes, optionally only for given namespaces: hubble-drops.sh vault argocd
NS_ARGS=()
for ns in "$@"; do NS_ARGS+=(--namespace "$ns"); done

for p in $(kubectl get pods -n kube-system -l k8s-app=cilium -o name); do
  kubectl exec -n kube-system "$p" -c cilium-agent -- \
    hubble observe --last 4000 --verdict DROPPED "${NS_ARGS[@]}" -o compact 2>/dev/null
done | sed -E 's/^[A-Z][a-z]{2} +[0-9]+ [0-9:.]+: //; s/:(3[2-9]|[4-6][0-9])[0-9]{3} / /g' | sort | uniq -c | sort -rn | head -40
