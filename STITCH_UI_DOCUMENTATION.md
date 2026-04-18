# Wali Nagari Digital Attendance - UI Documentation


## ATURAN KERJA
- **PENGGUNAAN CODINGAN** WAJIB TANYA KE CONTEXT7 TANPA ASUSMSI SENDIRI
- **TECH**  REACT NATIVE CLI 0.85.1 DI TAHUN 2026
- **STANDART PROJECT** PROJECT HARUS STANDART INDUSTRI
- **STRUKTUR** WAJIB DI PISAH DAN TIDAK BOLEH MENUMPUK DALAM 1 FILE ATAU FOLDER
- **KEBERSIHAN** TIDAK BOLEH MEMBUAT FILE MD DAN COMENTAR // DI CODINGAN

> Dokumentasi lengkap dari Stitch MCP Project  
> Project ID: `3029433417509497490`  
> Last Updated: 2026-04-18  
> Status: Production Ready with Camera & GPS Integration

---

## 📱 Project Overview

**Project Name:** Wali Nagari Digital Attendance  
**Device Type:** Mobile (390x884px base, responsive up to 780px)  
**Design Philosophy:** "The Modern Legacy" - Fusion of West Sumatra's Minangkabau cultural heritage with high-end editorial digital experience

---

## 🎨 Design System

### Color Palette

#### Primary Colors
- **Primary:** `#0d631b` (Emerald Green - Sumatran landscape)
- **Primary Container:** `#2e7d32` (Main brand color)
- **Primary Fixed:** `#a3f69c`
- **Primary Fixed Dim:** `#88d982`

#### Secondary Colors (Marawa Gold)
- **Secondary:** `#705d00`
- **Secondary Container:** `#fdd400` (Golden Key - Primary CTA)
- **Secondary Fixed:** `#ffe170`
- **Secondary Fixed Dim:** `#e9c400`

#### Tertiary Colors
- **Tertiary:** `#ab1118` (Alert/Error states)
- **Tertiary Container:** `#cf2f2d`
- **Tertiary Fixed:** `#ffdad6`

#### Surface Colors
- **Background:** `#f9faf5` (Base canvas)
- **Surface:** `#f9faf5`
- **Surface Container Lowest:** `#ffffff` (Highest elevation cards)
- **Surface Container Low:** `#f4f4ef` (Primary sectioning)
- **Surface Container:** `#eeeeea`
- **Surface Container High:** `#e8e8e4`
- **Surface Container Highest:** `#e2e3de` (High-priority focus areas)
- **Surface Dim:** `#dadad6`
- **Surface Bright:** `#f9faf5`

#### Text Colors
- **On Surface:** `#1a1c1a` (Main text - never pure black)
- **On Surface Variant:** `#40493d` (Secondary text)
- **On Background:** `#1a1c1a`
- **On Primary:** `#ffffff`
- **On Secondary:** `#ffffff`

#### Outline Colors
- **Outline:** `#707a6c`
- **Outline Variant:** `#bfcaba` (Ghost borders at 15% opacity)

### Typography

**Font Family:** Plus Jakarta Sans (Headline, Body, Label)

#### Scale
- **Display Large:** 3.5rem (56px) - Hero stats (e.g., "08:00 AM")
- **Display Medium:** 2.75rem (44px) - Major headings
- **Title Large:** 1.375rem (22px) - Section headers
- **Body Large:** 1rem (16px) - Main content
- **Label Medium:** 0.875rem (14px) - Labels and captions

#### Guidelines
- Use tight letter-spacing (-2%) for headlines (machined feel)
- Pair Bold headlines with Regular body for visual rhythm
- High-contrast weights to guide user's eye without dividers

### Shape & Roundness

**Roundness:** `ROUND_EIGHT` (8px / 0.5rem)
- **Buttons:** `lg` (1rem) or `xl` (1.5rem) for soft, approachable feel
- **Cards:** `lg` (1rem)
- **Bottom Navigation:** `9999px` (Full) for floating glass container

### Spacing Scale

**Base Scale:** 2 (8px base unit)
- `spacing-1`: 8px
- `spacing-2`: 16px
- `spacing-3`: 24px
- `spacing-4`: 32px
- `spacing-6`: 48px
- `spacing-8`: 64px

---

## 🎯 Design Principles

### 1. The "No-Line" Rule
**PROHIBITED:** Using 1px solid borders to section content.

**Instead, use:**
- Tonal Shifts: Place `surface-container-low` element against `surface` background
- Soft Shadows: Ambient light to define edges (blur: 24px, opacity: 6%)
- Negative Space: Leverage spacing scale to create mental boundaries

### 2. Tonal Layering (Elevation)
Treat UI as physical layers of fine paper or frosted glass:
- **Level 0:** `surface` (#f9faf5) - Background
- **Level 1:** `surface-container-low` (#f4f4ef) - Sectioning
- **Level 2:** `surface-container-lowest` (#ffffff) - Active cards

**Ghost Border Fallback:** If accessibility requires, use `outline-variant` at 15% opacity

### 3. Signature Textures & Glassmorphism

#### The Ukie Overlay
Every `surface-container` card must feature:
- Ghosted woodcarving pattern (Minangkabau Ukie motifs)
- 3-5% opacity
- Anchored to top-right or bottom-left for asymmetrical balance

#### The Glass Rule
Floating elements (Bottom Nav, Tooltips):
- `surface-container-lowest` at 80% opacity
- 12px Backdrop Blur (Glassmorphism)
- Integrated with background patterns

### 4. Intentional Asymmetry
- Break rigid grids with off-center elements
- Use asymmetry to create dynamic, modern feel
- Let layout breathe with generous white space

---

## 📱 Screens Implementation Status

### 1. Login Screen ✅ IMPLEMENTED
**File:** `src/screens/Auth/LoginScreen.tsx`

**Implementation:**
- Username & password input fields
- Login button with loading state
- Error handling with Alert
- AsyncStorage for token storage
- Auto-redirect after successful login
- Design sesuai theme Minangkabau

**Components Used:**
- TextInput (username, password)
- Button (primary variant)
- Container
- ActivityIndicator

**Features:**
- Form validation
- Secure password input
- Loading state during authentication
- Error messages
- Footer with copyright

---

### 2. Absen Kamera & Dashboard ✅ IMPLEMENTED
### 2. Absen Kamera & Dashboard ✅ IMPLEMENTED
**Screen ID:** `369cd296b820437889a308d1242658ef`  
**Dimensions:** 780x2208px  
**File:** `src/screens/Absen/AbsenScreen.tsx`
**Screenshot:** [View Image](https://lh3.googleusercontent.com/aida/ADBb0ujiZ_vTorbYy8E2303v2VG9MmOiU6K_pIXhtV4x5zSBmc53UfedT8EB3a92Sr0TF9RyWXXuO2KMLm9QisS6GX_E4D3S5tGuUXVk5VPMeknbaneF830pIDV-Ocie7cCo1hDNPYmJtcAv8SQGTJXKEfe8ZBi7NRCYt0aBpqBjbcjgnkut9MrNCxfBIvqRO2rWcrBELL7tQWdoX45RIasiLDLZDvCOJ_1JvfkIhABuOFQkH5z34jGmHzyO_08)

**Purpose:** Main attendance screen with camera integration and dashboard overview

**Implementation:**
- ProfileHeader with avatar, greeting "Selamat Pagi", notification bell
- ClockDisplay with real-time WIB timezone (UTC+7)
- Date display format: "Senin, 12 Agustus 2024"
- **LocationStatusCard with real GPS tracking & accuracy**
- **CameraView with react-native-vision-camera integration**
- **Real-time location validation (100m radius)**
- **Check In/Out functionality with photo capture**
- **Status absensi hari ini (masuk/keluar times)**
- **Pull-to-refresh for data updates**
- Dynamic button "Absen Masuk/Keluar/Selesai"
- ScrollView with proper padding

**Components Used:**
- ProfileHeader
- ClockDisplay
- **LocationStatusCard (GPS real-time)**
- **CameraView (front camera with face frame)**
- Button (secondary variant)
- Container
- **CustomAlert (error handling)**

**New Features:**
- **Camera permissions handling**
- **GPS permissions & real-time tracking**
- **Photo capture for attendance verification**
- **Location radius validation**
- **Attendance API integration**

**Navigation:** Primary screen in Bottom Nav (Absen icon)

---

### 3. Menu Dinas (Field Duty) ✅ IMPLEMENTED
### 3. Menu Dinas (Field Duty) ✅ IMPLEMENTED
**Screen ID:** `08bcd87e55324b57b98e38e86f3b3fe7`  
**Dimensions:** 780x2888px  
**File:** `src/screens/Dinas/DinasScreen.tsx`
**Screenshot:** [View Image](https://lh3.googleusercontent.com/aida/ADBb0uixRwOvk-3zcOxfp_bGnsVx5QPr266j3eAaoLOIZcOSjqcaEcIIjXZJKjg0k0r5rlLyntm33okd13kRCzFmzQh1tlTX-HXFV_ZHNg-JGw8N8PUUfzlJbNwFI7WKelizhXAzZdfYMVCuL6gg-KHmseowHUfxw9f4Sz3Ee60W-jcjYvaAlNKwOCrF3cHIctABTP6tWr9XesB9Jw-EPI_DMTXm3-Qzgrx6LLM-2Fewb8-SXJ0WkuJmkc0RmCA)

**Purpose:** Field duty request form and status tracking

**Implementation:**
- ProfileHeader with user name
- Form "Pengajuan Dinas Luar" with 4 fields:
  - Periode Dinas (DateRangePicker)
  - Tujuan Dinas (TextInput)
  - Maksud & Tujuan (TextArea)
  - Dokumen Surat Tugas (File picker - PDF/JPG, max 5MB)
- DateRangePicker modal with visual range selection
- Auto-calculate total days
- Info card: "Absensi otomatis nonaktif selama X hari"
- Button "Ajukan Dinas" with arrow icon
- Status Pengajuan Dinas (3 data terbaru)
  - Menunggu (kuning)
  - Disetujui (hijau)
  - Ditolak (merah)

**Components Used:**
- ProfileHeader
- DateInput
- TextInput
- DocumentUpload
- Button
- DutyStatusItem
- DateRangePicker

**Navigation:** Second icon in Bottom Nav (Dinas)

---

### 4. Menu Izin & Cuti (Leave & Permission) ✅ IMPLEMENTED
### 4. Menu Izin & Cuti (Leave & Permission) ✅ IMPLEMENTED
**Screen ID:** `1e2e5ccaebc84669bcbdc240d5acebe8`  
**Dimensions:** 780x2506px  
**File:** `src/screens/Izin/IzinScreen.tsx`
**Screenshot:** [View Image](https://lh3.googleusercontent.com/aida/ADBb0ugZQ4HjROSpgfSNhB2MpLJd15UBtxH2yEWM2XN7ry5DlZ3KrWwHRxQHmnB9Pt2gFih-yvBcaaKuYPnyMYjqWIf7197Ay9y2cLwr-cG-xef8ViEsBpspoeJtctQuknzY0NJUMfelH9FwyQdEpLssxnDtP1-llpaTQ5uTTsNXFSZ45xpitepB3hOaf3-ZS7H2xZmuZsTzIYHMshTjevQ6rsxEafgmt4x-PfbVsuC8XQRHD-tm3z2l-4fQeQ)

**Purpose:** Leave request form and history tracking

**Implementation:**
- ProfileHeader with user name
- Form "Pengajuan Izin & Cuti" with 4 fields:
  - Periode Izin/Cuti (DateRangePicker)
  - Jenis Izin/Cuti (Dropdown: Sakit/Izin/Cuti)
  - Alasan/Keterangan (TextArea)
  - Dokumen Pendukung (File picker - opsional)
- PickerModal for jenis selection (center screen, fade animation)
- DateRangePicker with custom title "Pilih Periode Izin/Cuti"
- Min date: today (bisa pilih hari ini untuk sakit mendadak)
- Info card: "Absensi otomatis nonaktif selama X hari"
- Button "Ajukan Izin/Cuti" with arrow icon
- Status Pengajuan (3 data terbaru)

**Components Used:**
- ProfileHeader
- DateInput
- Dropdown
- TextInput
- DocumentUpload
- Button
- DutyStatusItem
- DateRangePicker
- PickerModal

**Navigation:** Fourth icon in Bottom Nav (Izin)

---

### 5. Rekap Absen (Attendance Summary) ✅ IMPLEMENTED + 🔄 API INTEGRATION
**Screen ID:** `c06b12900fde406eba5d519ac1d3d3bf`  
**Dimensions:** 780x1768px  
**File:** `src/screens/Rekap/RekapScreen.tsx`
**Screenshot:** [View Image](https://lh3.googleusercontent.com/aida/ADBb0ugL9wMkT1MjL9woR2-Ki0sgffRzr5H5RW6Rxqg2-2F52kSNk5atXyi-WBgRJPn0WlkqmyJEG5Aiw06xlbFQI8QSJqurlMdGca4JxPx94unuPnW80f82NFvkUT6SmfHsoE_cOGv04MAQp_uHhJ6kynSO6gCfsObmGYsx2i75us4WBXFjq6XEgLZ94p-wXmYHqNA9wG_Gyia5IYiQuHq7l-rLmUWIpv8ntuFWlbckgYSpq5ATnrPOaNF1-w)

**Purpose:** Attendance recap and statistics with calendar view

**Implementation Status:**
- ✅ UI Components (Calendar, List, Filter)
- ✅ Mock Data Display
- 🔄 API Integration (Ready for Backend)

**Implementation:**
- ProfileHeader with user name
- Header "Rekapitulasi" with subtitle "Bulan Oktober 2023"
- Filter button (top right)
- AttendanceCalendar component (react-native-calendars)
  - Custom theme (Emerald Green colors)
  - Marked dates with dots
  - Custom arrow icons (Material Icons)
  - Month label and legend
- AttendanceListItem with 3 status types:
  - Hadir (green) - with check-in/out times
  - Dinas Luar (yellow) - with description
  - Terlambat (red) - with check-in time

**API Integration Ready:**
- GET `/attendance/recap?month=YYYY-MM` - Monthly attendance data
- GET `/attendance/detail/{date}` - Detail per tanggal
- GET `/attendance/statistics?month=YYYY-MM` - Summary statistics

**Components Used:**
- ProfileHeader
- AttendanceCalendar
- AttendanceListItem
- Button (filter)

**Navigation:** Third icon in Bottom Nav (Rekap)

---

### 6. Profil (User Profile) ⏳ BASIC IMPLEMENTATION

---

## 🧩 Component Guidelines

### Buttons & CTAs

#### Primary Action Button (The "Golden Key")
- **Color:** Marawa Gold (`secondary_container`: #fdd400)
- **Use Case:** Main "Absen" button
- **Style:** Gradient from `primary` to `primary_container` for depth
- **Shape:** `lg` (1rem) or `xl` (1.5rem) roundness
- **Typography:** Bold, uppercase label

#### Secondary Actions
- **Color:** Emerald Green (`primary`: #0d631b)
- **Style:** Subtle gradient to `primary_container`
- **Shape:** `lg` roundness

### Cards & Lists

#### Card Structure
- **Background:** `surface-container-lowest` (#ffffff)
- **Elevation:** Place on `surface-container-low` (#f4f4ef) for natural lift
- **NO DIVIDERS:** Use vertical white space (spacing-2 or spacing-3)
- **Ukie Overlay:** 3-5% opacity woodcarving pattern

#### List Items
- **Separation:** Alternating `surface-container` shifts, NOT horizontal lines
- **Padding:** 24px vertical spacing between items
- **Cultural Context:** Each card type (Dinas, Rekap, Izin) has unique pattern placement

### Input Fields

#### Default State
- **Background:** `surface-container-highest` (#e2e3de)
- **Border:** Ghost border using `outline-variant` at 15% opacity

#### Focus State
- **Outline:** Transition to solid `primary` green (2px)
- **Glow:** Subtle `primary_fixed` outer glow
- **Animation:** Smooth 200ms transition

### Navigation

#### Bottom Navigation Bar
- **Layout:** 5-icon horizontal layout
- **Icons:** Absen, Dinas, Rekap, Izin, Profil
- **Style:** Floating glass container
  - Background: `surface-container-lowest` at 80% opacity
  - Backdrop blur: 12px
  - Corner radius: `9999px` (Full)
- **Active State:** Marawa Gold dot beneath icon (NOT background fill)
- **Icon Size:** Minimum 24px for touch targets

### Custom Alert System ✅ IMPLEMENTED

#### Alert Component (CustomAlert)
- **Library:** react-native-modal with fade animations
- **Types:** 4 variants
  - **alert** - Info dengan icon info (primary color)
  - **confirm** - Konfirmasi dengan 2 button (secondary color)
  - **success** - Sukses dengan icon check-circle (primary color)
  - **error** - Error dengan icon error (tertiary color)
- **Design:**
  - Background: `surface` (#f9faf5)
  - Border radius: `lg` (1rem)
  - Icon size: 64px (MaterialIcons)
  - Padding: `xl` (32px)
  - Backdrop opacity: 50%
- **Buttons:**
  - Confirm: Primary color (#0d631b)
  - Cancel: Surface container with outline
  - Height: 48px
  - Border radius: `md` (8px)
- **Animation:** fadeIn/fadeOut (200ms)
- **Usage:** Replace ALL default Alert.alert
- **Hook:** useAlert for state management

### Detail Modal System ✅ IMPLEMENTED

#### DetailModal Component
- **Library:** react-native-modal with slide animations
- **Animation:** slideInUp/slideOutDown from bottom
- **Types:** Support for Field Duty and Leave
- **Design:**
  - Background: `surface` (#f9faf5)
  - Border radius: `xl` top corners only
  - Max height: 90% screen
  - Scrollable content
- **Features:**
  - Status badge with dynamic icons
  - Complete submission details
  - Download document button
  - Close button in footer
- **Usage:** Tap on DutyStatusItem to view details

### Camera & GPS System ✅ IMPLEMENTED

#### CameraView Component
- **Library:** react-native-vision-camera v4.7.3
- **Camera:** Front camera for selfie attendance
- **Design:**
  - 400px height container
  - Circular face frame overlay (280px)
  - Permission request UI
  - Error state handling
- **Features:**
  - Auto permission request
  - Photo capture with flash off
  - Camera active state management
  - Settings redirect for denied permissions

#### LocationStatusCard Component
- **Library:** @react-native-community/geolocation v3.4.0
- **Features:**
  - Real-time GPS coordinates
  - Location accuracy display
  - Radius validation (100m)
  - Refresh location button
  - Loading & error states
- **Design:**
  - Status icon with dynamic colors
  - Accuracy text (e.g., "Akurasi: 15m")
  - Refresh button with primary color

---

## 🎨 Visual Identity

### The Ukie Motif (Minangkabau Woodcarving)
- Traditional West Sumatran decorative pattern
- Applied at 3-5% opacity as texture overlay
- Placement: Top-right or bottom-left for asymmetry
- Purpose: Cultural identity without distraction

### Glassmorphism Implementation
- **Backdrop Filter:** `blur(12px)`
- **Opacity:** 80% for floating elements
- **Use Cases:** Bottom nav, tooltips, modals, **custom alerts**
- **Effect:** Integration with background rather than "pasted on"

### Shadow Guidelines
- **Ambient Shadows Only:** No harsh drop shadows
- **Blur:** 24px minimum
- **Opacity:** 6% maximum
- **Color:** Tinted with `on-surface` color + `primary`
- **Purpose:** Suggest depth, not create heavy separation

---

## ✅ Do's and Don'ts

### ✅ DO:
- Embrace white space - let layout breathe
- Use asymmetry for dynamic, modern feel
- Prioritize legibility (AA accessibility standards)
- Use tonal shifts for boundaries
- Apply Ukie motifs subtly (3-5% opacity)
- Use `on-surface` (#1a1c1a) instead of pure black
- Double spacing tokens when sections feel crowded

### ❌ DON'T:
- Use 1px solid borders for sectioning
- Use 100% opaque borders on cards
- Use generic icon weights (match Plus Jakarta Sans stroke)
- Over-apply patterns (should be felt, not seen)
- Use pure black (#000000) for text
- Use pitch-black shadows
- Create cluttered layouts with heavy dividers

---

## 🔗 Resources

### Stitch Project Links
- **Project URL:** `projects/3029433417509497490`
- **Created:** 2026-04-17T15:33:09Z
- **Last Updated:** 2026-04-17T15:43:50Z

### Screen HTML Downloads
All screens have downloadable HTML code available through Stitch MCP API.

### Design System Asset
- **Asset ID:** `assets/a014faa3901f4993b4e611a6f975143c`
- **Type:** Design System Instance
- **Dimensions:** 960x540px

---

## 📝 Implementation Notes

### React Native Considerations
1. Use `react-native-blur` for glassmorphism effects
2. Implement custom shadow props for ambient shadows
3. Use `react-native-svg` for Ukie pattern overlays
4. Consider `react-native-reanimated` for smooth transitions
5. Implement custom Bottom Tab Navigator for glass effect
6. **Use react-native-vision-camera for camera integration**
7. **Use @react-native-community/geolocation for GPS tracking**
8. **Handle camera & location permissions properly**
9. **Implement modular service architecture**

### Performance Optimization
- Lazy load Ukie pattern assets
- Optimize blur effects for lower-end devices
- Use memoization for complex card components
- Implement virtualized lists for long scrolling content

### Accessibility
- Ensure 15% opacity ghost borders meet contrast requirements
- Provide haptic feedback for primary actions
- Support screen readers with proper labels
- Maintain minimum 44px touch targets (iOS) / 48px (Android)

---

**End of Documentation**
