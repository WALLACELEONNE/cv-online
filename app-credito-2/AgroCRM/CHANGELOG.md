# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.0.2] - 2025-11-16

### Added
- Comprehensive documentation of credit analysis flow system
- Horizontal scrollable menu component with infinite scroll functionality
- Visual cards with icons and titles for navigation menu
- Integration of horizontal menu into dashboard screen

### Changed
- Transformed navigation from bottom tab bar to horizontal carousel menu
- Updated dashboard layout to accommodate new horizontal menu
- Removed quick actions section from dashboard
- Converted AppNavigator to stack-only navigation structure

### Fixed
- Resolved TypeScript compilation errors across multiple files
- Fixed duplicate style property definitions in DashboardScreen
- Added missing properties to Property and Visit interfaces
- Fixed navigation parameter type errors
- Removed undefined producersError references
- Fixed date arithmetic operations in ReportScreen
- Fixed typography references using non-existent h4 size

### Documentation
- Added detailed credit analysis flow documentation (DOCUMENTACAO_ANALISE_CREDITO.md)
- Added visual flow diagrams and system architecture (DIAGRAMA_FLUXO_ANALISE_CREDITO.md)
- Documented 6-step credit analysis process with business rules
- Documented 5-factor scoring system and risk classification criteria

## [0.0.1] - 2025-11-16

### Added
- Initial mobile app structure with React Native + TypeScript + Expo
- Authentication system with test mode
- Complete tab navigation system
- Producer and property management
- Visit system with photos and GPS
- Timeline reports
- Offline-first architecture
- Modern custom selectors
- Enhanced visit cards
- Responsive and accessible design

[Unreleased]: https://github.com/your-repo/compare/v0.0.2...HEAD
[0.0.2]: https://github.com/your-repo/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/your-repo/releases/tag/v0.0.1