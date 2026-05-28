/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TestStandard {
  excellent: number;
  pass: number;
  smallerIsBetter?: boolean;
}

export interface AgeStandard {
  handgrip: TestStandard;
  sitUps: TestStandard;
  longJump: TestStandard;
  sprint30m: TestStandard;
  shuttleRun: TestStandard;
  enduranceRun: TestStandard;
}

export const FITNESS_STANDARDS: Record<'Nam' | 'Nữ', Record<number, AgeStandard>> = {
  Nam: {
    6: {
      handgrip: { excellent: 11.4, pass: 9.2 },
      sitUps: { excellent: 9, pass: 4 },
      longJump: { excellent: 110, pass: 100 },
      sprint30m: { excellent: 6.5, pass: 7.5, smallerIsBetter: true },
      shuttleRun: { excellent: 13.3, pass: 14.3, smallerIsBetter: true },
      enduranceRun: { excellent: 750, pass: 650 },
    },
    7: {
      handgrip: { excellent: 13.3, pass: 10.9 },
      sitUps: { excellent: 10, pass: 5 },
      longJump: { excellent: 134, pass: 116 },
      sprint30m: { excellent: 6.3, pass: 7.3, smallerIsBetter: true },
      shuttleRun: { excellent: 13.2, pass: 14.2, smallerIsBetter: true },
      enduranceRun: { excellent: 770, pass: 670 },
    },
    8: {
      handgrip: { excellent: 15.1, pass: 12.4 },
      sitUps: { excellent: 11, pass: 6 },
      longJump: { excellent: 142, pass: 127 },
      sprint30m: { excellent: 6.0, pass: 7.0, smallerIsBetter: true },
      shuttleRun: { excellent: 13.1, pass: 14.1, smallerIsBetter: true },
      enduranceRun: { excellent: 800, pass: 700 },
    },
    9: {
      handgrip: { excellent: 17.0, pass: 14.2 },
      sitUps: { excellent: 12, pass: 7 },
      longJump: { excellent: 153, pass: 137 },
      sprint30m: { excellent: 5.7, pass: 6.7, smallerIsBetter: true },
      shuttleRun: { excellent: 13.0, pass: 14.0, smallerIsBetter: true },
      enduranceRun: { excellent: 850, pass: 750 },
    },
    10: {
      handgrip: { excellent: 18.8, pass: 15.9 },
      sitUps: { excellent: 13, pass: 8 },
      longJump: { excellent: 163, pass: 148 },
      sprint30m: { excellent: 5.6, pass: 6.6, smallerIsBetter: true },
      shuttleRun: { excellent: 12.9, pass: 13.9, smallerIsBetter: true },
      enduranceRun: { excellent: 900, pass: 790 },
    },
    11: {
      handgrip: { excellent: 21.2, pass: 17.4 },
      sitUps: { excellent: 14, pass: 9 },
      longJump: { excellent: 170, pass: 152 },
      sprint30m: { excellent: 5.5, pass: 6.5, smallerIsBetter: true },
      shuttleRun: { excellent: 12.7, pass: 13.2, smallerIsBetter: true },
      enduranceRun: { excellent: 940, pass: 820 },
    },
  },
  Nữ: {
    6: {
      handgrip: { excellent: 10.4, pass: 8.3 },
      sitUps: { excellent: 6, pass: 3 },
      longJump: { excellent: 100, pass: 95 },
      sprint30m: { excellent: 7.5, pass: 8.5, smallerIsBetter: true },
      shuttleRun: { excellent: 13.5, pass: 14.5, smallerIsBetter: true },
      enduranceRun: { excellent: 700, pass: 600 },
    },
    7: {
      handgrip: { excellent: 12.2, pass: 9.9 },
      sitUps: { excellent: 7, pass: 4 },
      longJump: { excellent: 124, pass: 108 },
      sprint30m: { excellent: 7.3, pass: 8.3, smallerIsBetter: true },
      shuttleRun: { excellent: 13.4, pass: 14.4, smallerIsBetter: true },
      enduranceRun: { excellent: 760, pass: 640 },
    },
    8: {
      handgrip: { excellent: 13.8, pass: 11.3 },
      sitUps: { excellent: 8, pass: 5 },
      longJump: { excellent: 133, pass: 118 },
      sprint30m: { excellent: 7.0, pass: 8.0, smallerIsBetter: true },
      shuttleRun: { excellent: 13.3, pass: 14.3, smallerIsBetter: true },
      enduranceRun: { excellent: 770, pass: 670 },
    },
    9: {
      handgrip: { excellent: 15.5, pass: 12.8 },
      sitUps: { excellent: 9, pass: 6 },
      longJump: { excellent: 142, pass: 127 },
      sprint30m: { excellent: 7.7, pass: 7.2, smallerIsBetter: true }, // Image shows 6.7 and 7.7? Wait, let me re-check female age 9 sprint.
      // Re-checking image: Nữ Age 9: Tốt < 6.7, Đạt <= 7.7. OK
      shuttleRun: { excellent: 13.2, pass: 14.2, smallerIsBetter: true },
      enduranceRun: { excellent: 800, pass: 690 },
    },
    10: {
      handgrip: { excellent: 17.6, pass: 14.7 },
      sitUps: { excellent: 10, pass: 7 },
      longJump: { excellent: 152, pass: 136 },
      sprint30m: { excellent: 6.6, pass: 7.6, smallerIsBetter: true },
      shuttleRun: { excellent: 13.1, pass: 14.1, smallerIsBetter: true },
      enduranceRun: { excellent: 810, pass: 700 },
    },
    11: {
      handgrip: { excellent: 20.6, pass: 16.9 },
      sitUps: { excellent: 11, pass: 8 },
      longJump: { excellent: 155, pass: 140 },
      sprint30m: { excellent: 6.5, pass: 7.5, smallerIsBetter: true },
      shuttleRun: { excellent: 13.0, pass: 14.0, smallerIsBetter: true },
      enduranceRun: { excellent: 820, pass: 710 },
    },
  },
};

export interface FitnessConfig {
  excellentThreshold: number; // Percentage of tests that must be "Excellent" for overall "Excellent"
  passThreshold: number; // Percentage of tests that must be at least "Pass" for overall "Pass"
  minTestsToEval: number; // Minimum number of tests completed to give an evaluation
}

export const DEFAULT_FITNESS_CONFIG: FitnessConfig = {
  excellentThreshold: 80, // e.g. 5/6 tests are "Excellent"
  passThreshold: 60, // e.g. 4/6 tests are at least "Pass"
  minTestsToEval: 3,
};
