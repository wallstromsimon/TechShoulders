#!/bin/sh
set -eu

# The build hook runs for both "wrangler deploy" and "wrangler preview".
# Both are reported as WRANGLER_COMMAND=deploy by the pinned Wrangler.
run_wrangler() {
  exec pnpm dlx --allow-build=workerd --allow-build=esbuild wrangler@4.176.1 "$@"
}

requested=${1:-}
case "$requested" in
  dev) shift; run_wrangler dev "$@" ;;
  dry-run) export WORKER_PUBLISH_MODE=dry-run; run_wrangler deploy --dry-run ;;
  check)
    case "${WRANGLER_COMMAND:-}" in
      dev|types) exit 0 ;;
    esac
    requested=${WORKER_PUBLISH_MODE:-}
    if [ "$requested" = dry-run ]; then exit 0; fi
    ;;
esac

branch=${WORKERS_CI_BRANCH:-}
if [ "${WORKERS_CI:-}" != 1 ] || [ -z "$branch" ]; then
  echo "Push a branch for a Worker Preview or merge to main for production." >&2
  exit 1
fi

# Fail closed even if the two Workers Builds commands are swapped.
mode=preview
if [ "$branch" = main ]; then
  mode=deploy
fi
if [ "$requested" != "$mode" ]; then
  echo "Expected $mode for branch $branch. Only main can deploy." >&2
  exit 1
fi

if [ "$1" = check ]; then exit 0; fi
export WORKER_PUBLISH_MODE="$mode"
run_wrangler "$mode"
