export interface StudentRecord {
  studentId: string; // Anonymous Wallet Address (e.g., Short Hash)
  activities: string[];
  timestamp: number;
  signedBy?: string;
}

export interface BlockData {
  records: StudentRecord[];
}

export interface Block {
  index: number;
  timestamp: number;
  data: BlockData;
  previousHash: string;
  hash: string;
  nonce: number;
}
