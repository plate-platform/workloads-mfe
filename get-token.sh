#!/bin/bash

# Get token for workloads-mfe standalone testing
cd /Users/bramha/development/workspace/plate/workloads

TOKEN=$(./gettoken.sh)

if [ -n "$TOKEN" ]; then
  echo "Token obtained successfully!"
  echo ""
  echo "To use in browser console:"
  echo "localStorage.setItem('plate_auth_token', '$TOKEN')"
  echo ""
  echo "Then refresh the page (Cmd+R)"
else
  echo "Failed to get token"
  exit 1
fi
