# OVH private staging

Build `Dockerfile.ovh` from the repository root with BuildKit. Supply required `NEXT_PUBLIC_*` values as build arguments and other variables as runtime secrets. For server-only build variables use the optional BuildKit secret `build_env`. Keep the service private and disable outbound integrations during tests.

Verify the build, routes, authentication, database access and storage before any DNS change. Keep the current production deployment available for rollback. This configuration has not been built on OVH.
