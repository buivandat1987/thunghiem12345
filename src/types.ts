/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  id: string;
  stt: number;
  idNumber?: string; // Mã định danh
  name: string;
  gender: 'Nam' | 'Nữ';
  birthDate: string; // YYYY-MM-DD
  weight?: number; // kg
  height?: number; // cm
  bmi?: number;
  bmiStatus?: string;
  canSwim: boolean;
  eyeCondition: string; // Bệnh về mắt
  healthStatus: string; // Sức khỏe học kỳ
  handgrip?: number; // Lực bóp tay thuận (Kg)
  sitUps?: number; // Nằm ngửa gập bụng (lần/30 giây)
  longJump?: number; // Bật xa tại chỗ (cm)
  sprint30m?: number; // Chạy 30m XPC (giây)
  shuttleRun?: number; // Chạy con thoi 4x10m (giây)
  enduranceRun?: number; // Chạy tùy sức 5 phút (m)
  fitnessRating?: string; // Đánh giá thể lực tổng quát
}

export type Grade = 1 | 2 | 3 | 4 | 5;

export interface EvaluationCriteria {
  minAge: number;
  maxAge: number;
  gender: 'Nam' | 'Nữ';
  // Standard WHO/MOET thresholds can be complex, adding simple ranges for now
  underweight: number;
  normalMin: number;
  normalMax: number;
  overweightMin: number;
  obeseMin: number;
}
