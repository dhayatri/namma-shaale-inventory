// ============================================================
// db.js  –  Simple LocalStorage-backed data layer
// ============================================================

const DB = {

  // ---- Assets ----
  getAssets() {
    return JSON.parse(localStorage.getItem('ns_assets') || '[]');
  },
  saveAssets(arr) {
    localStorage.setItem('ns_assets', JSON.stringify(arr));
  },
  addAsset(asset) {
    const arr = this.getAssets();
    asset.id = Date.now().toString();
    asset.createdAt = new Date().toISOString();
    arr.push(asset);
    this.saveAssets(arr);
    return asset;
  },
  updateAsset(id, updates) {
    const arr = this.getAssets().map(a => a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a);
    this.saveAssets(arr);
  },
  deleteAsset(id) {
    this.saveAssets(this.getAssets().filter(a => a.id !== id));
  },

  // ---- Issues ----
  getIssues() {
    return JSON.parse(localStorage.getItem('ns_issues') || '[]');
  },
  addIssue(issue) {
    const arr = this.getIssues();
    issue.id = Date.now().toString();
    issue.createdAt = new Date().toISOString();
    arr.push(issue);
    localStorage.setItem('ns_issues', JSON.stringify(arr));
    return issue;
  },

  // ---- Activity Log ----
  getActivity() {
    return JSON.parse(localStorage.getItem('ns_activity') || '[]');
  },
  logActivity(text, type = 'blue') {
    const arr = this.getActivity();
    arr.unshift({ text, type, time: new Date().toISOString() });
    if (arr.length > 20) arr.length = 20;
    localStorage.setItem('ns_activity', JSON.stringify(arr));
  },

  // ---- Seed Demo Data ----
  seed() {
    if (this.getAssets().length > 0) return;
    const demos = [
      { name: 'Microscope', serial: 'MIC-2024-001', category: 'Lab Equipment', condition: 'Working', notes: '10x zoom, good condition', photo: '' },
      { name: 'Football', serial: 'SPT-2024-012', category: 'Sports Kit', condition: 'Needs Repair', notes: 'Bladder needs replacement', photo: '' },
      { name: 'Tablet (Samsung)', serial: 'TAB-2024-003', category: 'Technology', condition: 'Working', notes: 'Classroom set #3', photo: '' },
      { name: 'Lab Bench', serial: 'FRN-2023-007', category: 'Furniture', condition: 'Working', notes: 'Chemistry lab', photo: '' },
      { name: 'Beakers Set (12pc)', serial: 'LAB-2024-021', category: 'Lab Equipment', condition: 'Broken', notes: '4 beakers cracked', photo: '' },
      { name: 'Cricket Bat', serial: 'SPT-2024-015', category: 'Sports Kit', condition: 'Working', notes: 'Senior group', photo: '' },
      { name: 'Laptop (HP)', serial: 'TAB-2023-008', category: 'Technology', condition: 'Needs Repair', notes: 'Battery issue', photo: '' },
      { name: 'Encyclopedia Set', serial: 'LIB-2022-004', category: 'Library', condition: 'Working', notes: 'Complete 20 volume set', photo: '' },
    ];
    demos.forEach(d => this.addAsset(d));
    this.logActivity('System initialized with demo data', 'blue');
    this.logActivity('8 assets added to register', 'green');
  }
};

DB.seed();
