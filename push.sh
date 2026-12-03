#!/usr/bin/env bash
set -Eeuo pipefail

# Replace the contents of a Git repository with the contents of this folder.
# Usage: ./push.sh <repo-url> [branch]
# Example: ./push.sh https://github.com/2zer011/REPO.git main

SOURCE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_URL="${1:-}"
BRANCH="${2:-main}"

if [[ -z "$REPO_URL" ]]; then
  echo "Usage: $0 <repo-url> [branch]"
  echo "Example: $0 https://github.com/2zer011/REPO.git main"
  exit 2
fi
command -v git >/dev/null 2>&1 || { echo "Error: git is not installed."; exit 1; }

TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/2zer011-push.XXXXXX")"
trap 'rm -rf -- "$TMP_DIR"' EXIT

echo "Source folder: $SOURCE_DIR"
echo "Destination:   $REPO_URL"
echo "Branch:        $BRANCH"
echo "WARNING: this replaces the contents of the destination branch."
read -r -p 'Type PUSH to continue: ' CONFIRM
[[ "$CONFIRM" == "PUSH" ]] || { echo "Cancelled."; exit 0; }

echo "[1/4] Cloning destination..."
if ! git clone --quiet --single-branch --branch "$BRANCH" "$REPO_URL" "$TMP_DIR/repo"; then
  echo "Could not clone branch '$BRANCH'; initializing an empty checkout."
  mkdir -p "$TMP_DIR/repo"
  git -C "$TMP_DIR/repo" init --quiet -b "$BRANCH"
  git -C "$TMP_DIR/repo" remote add origin "$REPO_URL"
fi
DEST="$TMP_DIR/repo"

echo "[2/4] Removing old repository contents..."
find "$DEST" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf -- {} +

echo "[3/4] Copying this folder (excluding its .git metadata)..."
tar --exclude='./.git' --exclude='./.git/*' -C "$SOURCE_DIR" -cf - . | tar -C "$DEST" -xf -

git -C "$DEST" add -A
if git -C "$DEST" diff --cached --quiet; then
  echo "No changes to push; destination already matches this folder."
  exit 0
fi

git -C "$DEST" -c user.name="2zer011" -c user.email="2zer011@users.noreply.github.com" commit -m "Replace repository contents"

echo "[4/4] Pushing..."
git -C "$DEST" push -u origin "HEAD:$BRANCH"
echo "Done. Repository contents replaced successfully."
