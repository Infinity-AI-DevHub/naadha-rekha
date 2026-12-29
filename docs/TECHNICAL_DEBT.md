# Technical debt

NR-002 owns removal of the static markup bridge and migration of embedded assets and script behavior. Remove the bridge after visual and functional parity is verified. NR-005 owns release hardening and operational automation.

Review the two scoped Prisma CLI dependency overrides when upgrading Prisma. They address [deepmerge-ts](https://github.com/advisories/GHSA-ggr8-5vv4-36mx) and [Effect](https://github.com/advisories/GHSA-7589-6fvf-x4pw). Re-run migration and dependency checks before removing them.
