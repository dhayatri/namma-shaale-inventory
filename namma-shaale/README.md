# Namma-Shaale Inventory
### Digital Asset Auditor – Android Web App
**MindMatrix VTU Internship Program | Project Title: 59**

---

## 📱 Overview
Namma-Shaale Inventory is a mobile-first web application that acts as a "Digital Asset Auditor" for Primary/Secondary schools. Teachers can scan, tag, and track every school asset (lab equipment, sports kits, tablets, furniture) along with their condition status.

---

## 🚀 How to Run

### Option 1 – Open directly in browser
1. Unzip the project folder
2. Double-click `index.html` to open in any modern browser
3. For best experience, open Chrome DevTools → Toggle device toolbar → Select a mobile device

### Option 2 – Local web server (recommended)
```bash
# Python 3
cd namma-shaale
python3 -m http.server 8080
# Then open: http://localhost:8080
```

---

## 📋 Features

| Feature | Description |
|---|---|
| **Dashboard** | Summary stats (Total/Working/Repair/Broken), recent activity, quick actions |
| **Asset Register** | Add, edit, delete assets with name, serial number, category, condition, photo |
| **Monthly Health Check** | Bulk-update condition of all assets; progress tracker (10 items < 2 min) |
| **Issue Log** | Log problems with date, reason, and linked asset |
| **Repair Requests** | Auto-lists all non-Working items; share with SDMC via native share/clipboard |
| **Summary Report** | Visual bar chart, category breakdown; shareable text report |

---

## 🗂️ Project Structure
```
namma-shaale/
├── index.html          # Single-page app shell
├── css/
│   └── style.css       # All styles (mobile-first)
├── js/
│   ├── db.js           # LocalStorage data layer
│   └── app.js          # App logic & rendering
└── README.md
```

---

## 🛠️ Technology Stack
- **HTML5 / CSS3 / Vanilla JavaScript** – No frameworks, no build step
- **LocalStorage** – Persistent client-side storage (simulates Room DB)
- **Web Share API** – Native share for reports
- **FileReader API** – Camera/photo capture (simulates CameraX)
- **Google Fonts** – Nunito + Space Mono

---

## 📊 Demo Data
On first launch, 8 demo assets are loaded automatically:
- Microscope, Football, Samsung Tablet, Lab Bench, Beakers Set, Cricket Bat, HP Laptop, Encyclopedia Set

---

## 🎯 Success Criteria Met
- ✅ Monthly Health Check updates 10 items in under 2 minutes
- ✅ Generates shareable Summary Report
- ✅ Professional and organized UI
- ✅ Filter by Product Category (Lab Equipment, Sports Kit, Technology, etc.)
- ✅ Clean, focused product UI

---

## 🔮 Future Enhancements (for Android Native)
- Room DB integration (replace LocalStorage)
- CameraX for actual photo capture
- Firebase sync for multi-teacher collaboration
- Barcode/QR scanning for asset tagging
- Push notifications for overdue health checks
- PDF export for Summary Reports

---

*Developed for MindMatrix VTU Internship Program*
