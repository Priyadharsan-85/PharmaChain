export interface ScanLocation {
  location: string;
  temperature: number;
  humidity: number;
  timestamp: number;
  result: string;
}

export interface Checkpoint {
  location: string;
  temperature: number;
  timestamp: number;
}

export interface Medicine {
  tagUID: string;
  name: string;
  batch: string;
  manufactureDate: string;
  expiryDate: string;
  minSafeTemp: number;
  maxSafeTemp: number;
  status: "genuine" | "counterfeit";
  lastScan: ScanLocation;
  checkpoints: Checkpoint[];
}
