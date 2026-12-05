## [1.7.1](https://github.com/Arroyo75/BAW/compare/v1.7.0...v1.7.1) (2026-12-05)

### Bug Fixes

* frontend base image from the maintained nginx/nginx-unprivileged namespace, limit config sarif ([c9eeb91](https://github.com/Arroyo75/BAW/commit/c9eeb91332c67e5ebd03acfe42c49a17fe50d5c9))

# [1.7.0](https://github.com/Arroyo75/BAW/compare/v1.6.0...v1.7.0) (2026-12-05)

### Bug Fixes

* apply alpine security updates in runtime images, limit trivy sarif to high and critical ([35800af](https://github.com/Arroyo75/BAW/commit/35800af5e4f3f51d5e0f62689d6927ec02ee3ba3))

### Features

* cis hardened control plane, audit log, etcd encryption, trivy operator and falco ([b0ff771](https://github.com/Arroyo75/BAW/commit/b0ff7712d0687239cc06bf2f5e91c130c7a991c1))
* enforce kyverno image policies (deny unsigned and untrusted images) ([7f9a928](https://github.com/Arroyo75/BAW/commit/7f9a9287316ed6b82322e6dbc64169389092fe16))

# [1.6.0](https://github.com/Arroyo75/BAW/compare/v1.5.3...v1.6.0) (2026-12-05)

### Features

* argo cd github sso via dex, local admin disabled ([57bb135](https://github.com/Arroyo75/BAW/commit/57bb135739310124b36d67723434a0e2b10da2b0))
* enforce pod security restricted on the baw namespace ([3677c84](https://github.com/Arroyo75/BAW/commit/3677c842f77ea4edf0c82647d8a9cb7c50f09785))
* keyless image signing and kyverno admission policies ([4d74b0e](https://github.com/Arroyo75/BAW/commit/4d74b0ec1ebbebf2fadd495f835350a5f1e29a40))
* namespace rbac for viewers, developers and admins ([09a91ff](https://github.com/Arroyo75/BAW/commit/09a91ff751e6c729919cc0f70ee0e4ac105eb4a7))
* pod hardening and pod security admission ([3e7fe52](https://github.com/Arroyo75/BAW/commit/3e7fe520049582394d6dfb09513c49dd4f20a3fd))
* public images without pull secret, gitleaks pre-commit hook ([4128c26](https://github.com/Arroyo75/BAW/commit/4128c266066e8b093f8af4f4a03d6c9282f7edbb))
* vault in standalone mode with kubernetes auth for eso ([242e066](https://github.com/Arroyo75/BAW/commit/242e0669f8af916eaba5bc3c2b7c70c6816ad0ee))

## [1.5.3](https://github.com/Arroyo75/BAW/compare/v1.5.2...v1.5.3) (2026-12-02)

### Bug Fixes

* **deps-dev:** bump the maven-plugins group across 4 directories with 1 update ([#2](https://github.com/Arroyo75/BAW/issues/2)) ([4b3a799](https://github.com/Arroyo75/BAW/commit/4b3a79976023c1bde6d2e8025f194b4437819678))

## [1.5.2](https://github.com/Arroyo75/BAW/compare/v1.5.1...v1.5.2) (2026-12-02)

### Bug Fixes

* **deps:** bump the maven-wrapper group across 4 directories with 1 update ([#3](https://github.com/Arroyo75/BAW/issues/3)) ([c156ce7](https://github.com/Arroyo75/BAW/commit/c156ce72865f70b0ca029c1b0d38e70343a93533))

## [1.5.1](https://github.com/Arroyo75/BAW/compare/v1.5.0...v1.5.1) (2026-12-02)

### Bug Fixes

* **deps-dev:** bump the lint group across 1 directory with 4 updates ([#4](https://github.com/Arroyo75/BAW/issues/4)) ([fe0ebe2](https://github.com/Arroyo75/BAW/commit/fe0ebe2a273d985a5a450056b0ce8818582c745b))

# [1.5.0](https://github.com/Arroyo75/BAW/compare/v1.4.0...v1.5.0) (2026-12-02)

### Features

* add frontend from existing private repo ([0298018](https://github.com/Arroyo75/BAW/commit/0298018208dfac92192618b5d71540cef52f4a80))

# [1.4.0](https://github.com/Arroyo75/BAW-backend/compare/v1.3.2...v1.4.0) (2026-12-01)


### Bug Fixes

* drop explicit port from https redirect ([091f177](https://github.com/Arroyo75/BAW-backend/commit/091f177a075d5aa03768cd68fd6ffe682b28d74a))
* upgrade dependencies to spring boot 4.2.0 ([c4448e3](https://github.com/Arroyo75/BAW-backend/commit/c4448e35c426181396a43412b53a7ad266a0d757))


### Features

* migrate to kind with cilium and gateway api ([a705d2e](https://github.com/Arroyo75/BAW-backend/commit/a705d2eec7464acbc415df01e8708470e1c0695d))

## [1.3.2](https://github.com/Arroyo75/BAW-backend/compare/v1.3.1...v1.3.2) (2026-12-01)


### Bug Fixes

* harden auth flow and gateway rate limiting ([12c8945](https://github.com/Arroyo75/BAW-backend/commit/12c8945216e2de3b4fe7932bff130e643029fd61))

## [1.3.1](https://github.com/Arroyo75/BAW-backend/compare/v1.3.0...v1.3.1) (2026-06-14)


### Bug Fixes

* update ExternalSecret apiVersion to v1 ([1e9ace2](https://github.com/Arroyo75/BAW-backend/commit/1e9ace2055ceb8e929cb3e640a4848aec6bffd83))

# [1.3.0](https://github.com/Arroyo75/BAW-backend/compare/v1.2.0...v1.3.0) (2026-06-14)


### Features

* replace Sealed Secrets with HashiCorp Vault and External Secrets Operator ([52094ab](https://github.com/Arroyo75/BAW-backend/commit/52094abfe19f890f065871aa5dc12bf36fa0482d))

# [1.2.0](https://github.com/Arroyo75/BAW-backend/compare/v1.1.0...v1.2.0) (2026-06-14)


### Features

* test semantic release attempt 2 ([89e05cf](https://github.com/Arroyo75/BAW-backend/commit/89e05cf95690a7039280c3d27f2127abbf4cbe74))

# [1.1.0](https://github.com/Arroyo75/BAW-backend/compare/v1.0.1...v1.1.0) (2026-06-14)


### Features

* test semantic release version propagation ([783f350](https://github.com/Arroyo75/BAW-backend/commit/783f3503f6914b702ecd6f145bf89632bc2f5640))

## [1.0.1](https://github.com/Arroyo75/BAW-backend/compare/v1.0.0...v1.0.1) (2026-06-14)


### Bug Fixes

* disable semantic-release issue comments ([8279bf9](https://github.com/Arroyo75/BAW-backend/commit/8279bf95f33f49b1a234c8151f7059cd12b72b74))

# 1.0.0 (2026-06-14)


### Features

* add semantic release ([fdc5839](https://github.com/Arroyo75/BAW-backend/commit/fdc58390a0d6725f4792b088724f906818bc5941))
