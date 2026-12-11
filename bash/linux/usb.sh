#!/bin/bash
# OWNER: Richi (Network + Authentication security)
# PURPOSE: Linux: USB devices from /sys
# VIVA: be ready to explain the input, the processing and the output of this file.
set -u
. "$(dirname "$0")/../common/lib.sh"
for d in /sys/bus/usb/devices/*; do
  [ -r "$d/idVendor" ] || continue
  emit linux "$(cat "$d/product" 2>/dev/null || echo -)" "$(cat "$d/idVendor")" "$(cat "$d/idProduct")" "$(cat "$d/serial" 2>/dev/null || echo -)"
done
exit 0
