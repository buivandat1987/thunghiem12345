/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { differenceInYears, parseISO } from 'date-fns';
import { FITNESS_STANDARDS, FitnessConfig, DEFAULT_FITNESS_CONFIG } from './standards';

export function calculateBMI(weight?: number, height?: number): number | undefined {
  if (!weight || !height) return undefined;
  const heightInMeters = height / 100;
  return Number((weight / (heightInMeters * heightInMeters)).toFixed(1));
}

export function getBMIStatus(bmi: number, birthDate: string, gender: string): string {
  const age = differenceInYears(new Date(), parseISO(birthDate));
  
  if (age < 5) return 'Ngoài độ tuổi đánh giá';
  if (age > 18) return 'Ngoài độ tuổi đánh giá';

  if (bmi < 13.5) return 'Gầy (Thiếu cân)';
  if (bmi < 18.5) return 'Bình thường';
  if (bmi < 23) return 'Nguy cơ béo phì';
  if (bmi < 25) return 'Béo phì độ 1';
  return 'Béo phì độ 2';
}

export function getAge(birthDate: string): number {
  try {
    return differenceInYears(new Date(), parseISO(birthDate));
  } catch (e) {
    return 0;
  }
}

type Rating = 'Tốt' | 'Đạt' | 'Chưa đạt';

function rateValue(value: number | undefined, standard: any): Rating | undefined {
  if (value === undefined || value === null) return undefined;
  const { excellent, pass, smallerIsBetter } = standard;
  
  if (smallerIsBetter) {
    if (value < excellent) return 'Tốt';
    if (value <= pass) return 'Đạt';
    return 'Chưa đạt';
  } else {
    if (value > excellent) return 'Tốt';
    if (value >= pass) return 'Đạt';
    return 'Chưa đạt';
  }
}

export function evaluateMotorSkills(student: any, config: FitnessConfig = DEFAULT_FITNESS_CONFIG): string {
  const age = getAge(student.birthDate);
  const gender = student.gender === 'Nữ' ? 'Nữ' : 'Nam';
  
  const standard = FITNESS_STANDARDS[gender][age];
  if (!standard) return '--';

  const results: Rating[] = [];
  
  const handgripRating = rateValue(student.handgrip, standard.handgrip);
  if (handgripRating) results.push(handgripRating);

  const sitUpsRating = rateValue(student.sitUps, standard.sitUps);
  if (sitUpsRating) results.push(sitUpsRating);

  const longJumpRating = rateValue(student.longJump, standard.longJump);
  if (longJumpRating) results.push(longJumpRating);

  const sprintRating = rateValue(student.sprint30m, standard.sprint30m);
  if (sprintRating) results.push(sprintRating);

  const shuttleRating = rateValue(student.shuttleRun, standard.shuttleRun);
  if (shuttleRating) results.push(shuttleRating);

  const enduranceRating = rateValue(student.enduranceRun, standard.enduranceRun);
  if (enduranceRating) results.push(enduranceRating);

  if (results.length < config.minTestsToEval) return 'Chưa đủ dữ liệu';

  const excellentCount = results.filter(r => r === 'Tốt').length;
  const passOrBetterCount = results.filter(r => r === 'Tốt' || r === 'Đạt').length;
  const total = results.length;

  const excellentPercent = (excellentCount / total) * 100;
  const passPercent = (passOrBetterCount / total) * 100;

  if (excellentPercent >= config.excellentThreshold) return 'Tốt';
  if (passPercent >= config.passThreshold) return 'Đạt';
  return 'Chưa đạt';
}
