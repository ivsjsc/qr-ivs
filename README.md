<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/3b7b2106-050c-4d99-9d11-45c44679a42d

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## New Features: Batch QR Code Generation & Printer Integration

This application now includes powerful new features for generating and printing QR codes at scale:

### 🔹 Batch QR Code Generation
Each QR code contains a unique identifier (serial number, UUID, or URL with parameters) but all point to the same product. Example:
```
https://domain.com/sp-abc?serial=001
https://domain.com/sp-abc?serial=002
https://domain.com/sp-abc?serial=003
...
```

When scanned, all codes lead to the same product page, but the system recognizes and tracks each unique serial number separately.

### 🔹 Batch Creation Process
1. **Prepare Data**: Excel/CSV file containing sequential numbers (001, 002, 003...)
2. **Use Batch QR Generator**: Integrated tool creates multiple QR codes with unique serials
3. **Export Options**: Save as PNG, SVG, PDF formats with appropriate error correction levels

### 🔹 Printer Integration
The system supports various types of label printers:
- Thermal printers (Zebra, Godex, TSC, Xprinter)
- Direct thermal and thermal transfer printing
- Support for standard printer languages (ZPL, TSPL, CPCL, ESC/POS)
- Network connectivity (USB, Wi-Fi, Bluetooth, Ethernet)

### 🔹 Supported Printer Parameters
- **Resolution**: 203 DPI (standard), 300 DPI (high quality), 600 DPI (precision)
- **Media Types**: Roll labels, cut labels, black mark detection
- **QR Code Quality**: High error correction for reliable scanning

### 🔹 How to Use
1. Navigate to the "QR Batch Generation" tab in the application
2. Configure your base URL and serial numbering scheme
3. Generate your batch of unique QR codes
4. Go to the "Printer Integration" tab to configure your label printer
5. Send your QR codes directly to the printer for immediate production

These new features enable efficient mass production of uniquely identifiable QR codes with full printer integration support.