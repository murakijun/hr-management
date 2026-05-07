export type ContractType = '正社員' | '契約社員' | '請負契約' | '派遣契約';
export type EmployeeStatus = '稼働中' | '休止中' | '退職・契約終了';

export interface Certification {
  id: string;
  name: string;
  acquiredDate: string;
  expiryDate?: string;
}

export interface Employee {
  id: string;
  name: string;
  nameKana: string;
  contractType: ContractType;
  status: EmployeeStatus;
  department: string;
  position: string;
  joinDate: string;
  email: string;
  phone: string;
  memo: string;
  skills: string[];
  certifications: Certification[];
  projects: string[];
}

export interface Contract {
  id: string;
  employeeId: string;
  contractType: ContractType;
  startDate: string;
  endDate: string;
  autoRenewal: boolean;
  vendorCompany?: string;
  vendorContact?: string;
  contractDoc?: string;
  memo: string;
}

export interface CostRecord {
  id: string;
  employeeId: string;
  year: number;
  month: number;
  hourlyRate?: number;
  monthlyAmount: number;
  dispatchMarginRate?: number;
  memo: string;
}

export interface WorkRecord {
  id: string;
  employeeId: string;
  year: number;
  month: number;
  scheduledHours: number;
  actualHours: number;
  memo: string;
}

export interface AppData {
  employees: Employee[];
  contracts: Contract[];
  costRecords: CostRecord[];
  workRecords: WorkRecord[];
}
