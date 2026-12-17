# Mansoub Survey Sheet Contrast Verification

Selected foreground/background pairs from `frontend/shared/tokens.css`, computed using the WCAG 2.1 relative luminance formula. Minimum thresholds: 4.50:1 for normal text (WCAG AA) and 3.00:1 for large text (≥24px or ≥18.67px bold) and non-text UI boundaries.

## Ground, Paper, and Ink

| Role | Foreground | Background | Ratio | Requirement | Result |
| --- | --- | --- | ---: | --- | --- |
| Primary ink on map ground | `#132640` (`--color-ink`) | `#F2F6FB` (`--color-ground`) | 14.03:1 | 4.50:1 AA | PASS |
| Primary ink on margin paper | `#132640` (`--color-ink`) | `#FFFFFF` (`--color-paper`) | 15.23:1 | 4.50:1 AA | PASS |
| Primary ink on subtle surface | `#132640` (`--color-ink`) | `#E7EEF6` (`--color-surface-subtle`) | 13.02:1 | 4.50:1 AA | PASS |
| Primary ink on pressed surface | `#132640` (`--color-ink`) | `#D7E4F2` (`--color-surface-pressed`) | 11.80:1 | 4.50:1 AA | PASS |
| Muted ink on map ground | `#41546B` (`--color-ink-muted`) | `#F2F6FB` (`--color-ground`) | 7.15:1 | 4.50:1 AA | PASS |
| Muted ink on margin paper | `#41546B` (`--color-ink-muted`) | `#FFFFFF` (`--color-paper`) | 7.76:1 | 4.50:1 AA | PASS |
| Muted ink on subtle surface | `#41546B` (`--color-ink-muted`) | `#E7EEF6` (`--color-surface-subtle`) | 6.64:1 | 4.50:1 AA | PASS |
| Subtle ink on map ground | `#53667B` (`--color-ink-subtle`) | `#F2F6FB` (`--color-ground`) | 5.44:1 | 4.50:1 AA | PASS |
| Subtle ink on margin paper | `#53667B` (`--color-ink-subtle`) | `#FFFFFF` (`--color-paper`) | 5.91:1 | 4.50:1 AA | PASS |
| Subtle ink on subtle surface | `#53667B` (`--color-ink-subtle`) | `#E7EEF6` (`--color-surface-subtle`) | 5.05:1 | 4.50:1 AA | PASS |
| Inverse ink on solid ink button | `#FFFFFF` (`--color-ink-inverse`) | `#132640` (`--color-ink`) | 15.23:1 | 4.50:1 AA | PASS |
| Text selection | `#132640` (`--color-selection-fg`) | `#9CC3E6` (`--color-selection-bg`) | 8.24:1 | 4.50:1 AA | PASS |

## Rules, Contours, Links, and Focus

| Role | Foreground | Background | Ratio | Requirement | Result |
| --- | --- | --- | ---: | --- | --- |
| Contour rule on map ground | `#486680` (`--color-rule`) | `#F2F6FB` (`--color-ground`) | 5.55:1 | 3.00:1 UI / 4.50:1 AA | PASS |
| Contour rule on margin paper | `#486680` (`--color-rule`) | `#FFFFFF` (`--color-paper`) | 6.02:1 | 3.00:1 UI / 4.50:1 AA | PASS |
| Contour ink on map ground | `#7A441D` (`--color-contour-ink`) | `#F2F6FB` (`--color-ground`) | 7.24:1 | 4.50:1 AA | PASS |
| Contour ink on margin paper | `#7A441D` (`--color-contour-ink`) | `#FFFFFF` (`--color-paper`) | 7.86:1 | 4.50:1 AA | PASS |
| Link and focus ring on map ground | `#1D4E85` (`--color-water-ink`) | `#F2F6FB` (`--color-ground`) | 7.80:1 | 4.50:1 AA | PASS |
| Link and focus ring on margin paper | `#1D4E85` (`--color-water-ink`) | `#FFFFFF` (`--color-paper`) | 8.47:1 | 4.50:1 AA | PASS |
| Water accent on map ground | `#2E6FB0` (`--color-water`) | `#F2F6FB` (`--color-ground`) | 4.82:1 | 3.00:1 UI / 4.50:1 AA | PASS |
| Primary button | `#FFFFFF` (`--color-paper`) | `#1B5FBF` (`--color-action`) | 6.11:1 | 4.50:1 AA | PASS |
| Field placeholder | `#607086` (`--color-placeholder`) | `#FFFFFF` (`--color-paper`) | 5.05:1 | 4.50:1 AA | PASS |

## Flood Depth Ramp

| Depth Class | Foreground | Background | Ratio | Requirement | Result |
| --- | --- | --- | ---: | --- | --- |
| Dry | `#132640` (`--color-depth-dry-ink`) | `#E7EEF6` (`--color-depth-dry`) | 13.02:1 | 4.50:1 AA | PASS |
| Ankle | `#132640` (`--color-depth-ankle-ink`) | `#9CC3E6` (`--color-depth-ankle`) | 8.24:1 | 4.50:1 AA | PASS |
| Tire | `#132640` (`--color-depth-tire-ink`) | `#5B9BD5` (`--color-depth-tire`) | 5.14:1 | 4.50:1 AA | PASS |
| Knee | `#FFFFFF` (`--color-depth-knee-ink`) | `#2E6FB0` (`--color-depth-knee`) | 5.23:1 | 4.50:1 AA | PASS |
| Car seat | `#FFFFFF` (`--color-depth-car-seat-ink`) | `#1D4E85` (`--color-depth-car-seat`) | 8.47:1 | 4.50:1 AA | PASS |

## Semantic Status

| Role | Foreground | Background | Ratio | Requirement | Result |
| --- | --- | --- | ---: | --- | --- |
| Fault stamp on map ground | `#C3302A` (`--color-fault`) | `#F2F6FB` (`--color-ground`) | 5.12:1 | 4.50:1 AA | PASS |
| Fault stamp on margin paper | `#C3302A` (`--color-fault`) | `#FFFFFF` (`--color-paper`) | 5.56:1 | 4.50:1 AA | PASS |
| Fault chip ink on fault fill | `#FFFFFF` (`--color-fault-on-fill`) | `#C3302A` (`--color-fault`) | 5.56:1 | 4.50:1 AA | PASS |
| Fault text on fault notice surface | `#A8241F` (`--color-fault-ink`) | `#F8E2E0` (`--color-fault-bg`) | 5.77:1 | 4.50:1 AA | PASS |
| Fault text on map ground | `#A8241F` (`--color-fault-ink`) | `#F2F6FB` (`--color-ground`) | 6.59:1 | 4.50:1 AA | PASS |
| OK chip ink on survey green fill | `#132640` (`--color-ok-on-fill`) | `#6E9B4F` (`--color-ok`) | 4.69:1 | 4.50:1 AA | PASS |
| OK text on map ground | `#31541B` (`--color-ok-ink`) | `#F2F6FB` (`--color-ground`) | 8.01:1 | 4.50:1 AA | PASS |
| OK text on margin paper | `#31541B` (`--color-ok-ink`) | `#FFFFFF` (`--color-paper`) | 8.70:1 | 4.50:1 AA | PASS |
| OK text on OK notice surface | `#31541B` (`--color-ok-ink`) | `#E1ECD6` (`--color-ok-bg`) | 7.11:1 | 4.50:1 AA | PASS |
| Warning chip ink on amber fill | `#132640` (`--color-warn-on-fill`) | `#E0A526` (`--color-warn`) | 6.95:1 | 4.50:1 AA | PASS |
| Warning text on map ground | `#6E4100` (`--color-warn-ink`) | `#F2F6FB` (`--color-ground`) | 8.00:1 | 4.50:1 AA | PASS |
| Warning text on margin paper | `#6E4100` (`--color-warn-ink`) | `#FFFFFF` (`--color-paper`) | 8.68:1 | 4.50:1 AA | PASS |
| Warning text on warning notice surface | `#6E4100` (`--color-warn-ink`) | `#F5E6BF` (`--color-warn-bg`) | 7.01:1 | 4.50:1 AA | PASS |
| Warning border on map ground | `#8C5500` (`--color-warn-border`) | `#F2F6FB` (`--color-ground`) | 5.67:1 | 3.00:1 UI | PASS |
| Info text on info notice surface | `#143A64` (`--color-info-ink`) | `#D8E7F5` (`--color-info-bg`) | 9.16:1 | 4.50:1 AA | PASS |

## Council Agents

| Agent | Foreground | Background | Ratio | Requirement | Result |
| --- | --- | --- | ---: | --- | --- |
| Hydrologist monogram | `#FFFFFF` (`--color-agent-ink`) | `#1D4E85` (`--color-agent-hydrologist`) | 8.47:1 | 4.50:1 AA | PASS |
| Network Engineer monogram | `#FFFFFF` (`--color-agent-ink`) | `#7A441D` (`--color-agent-network`) | 7.86:1 | 4.50:1 AA | PASS |
| Field Ops Lead monogram | `#FFFFFF` (`--color-agent-ink`) | `#315821` (`--color-agent-field`) | 8.24:1 | 4.50:1 AA | PASS |
| Risk Auditor monogram | `#FFFFFF` (`--color-agent-ink`) | `#3B4856` (`--color-agent-auditor`) | 9.34:1 | 4.50:1 AA | PASS |
| Incident Commander monogram | `#FFFFFF` (`--color-agent-ink`) | `#B02620` (`--color-agent-commander`) | 6.68:1 | 4.50:1 AA | PASS |

## Provenance Legend Chips

| Provenance | Foreground | Background | Ratio | Border vs Paper | Result |
| --- | --- | --- | ---: | ---: | --- |
| Sourced | `#1F3B12` (`--color-prov-sourced-ink`) | `#DCE8D2` (`--color-prov-sourced-bg`) | 9.76:1 | 7.20:1 | PASS |
| Derived | `#143A64` (`--color-prov-derived-ink`) | `#D8E7F5` (`--color-prov-derived-bg`) | 9.16:1 | 5.23:1 | PASS |
| Assumed | `#5C3600` (`--color-prov-assumed-ink`) | `#F6E8C3` (`--color-prov-assumed-bg`) | 8.70:1 | 6.15:1 | PASS |
| Calibrated | `#5B3010` (`--color-prov-calibrated-ink`) | `#F0DFCE` (`--color-prov-calibrated-bg`) | 8.61:1 | 5.37:1 | PASS |
| Reconstructed | `#23303D` (`--color-prov-reconstructed-ink`) | `#DFE4E9` (`--color-prov-reconstructed-bg`) | 10.51:1 | 7.08:1 | PASS |
