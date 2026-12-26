import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReportSummary, toCsv } from '../src/features/teacher-dashboard/reportSummary.ts';

const student = {
  studentID: 's1',
  name: '=Ali',
  learningLevel: 'Beginner',
  teacherID: 't1',
  progress: null,
};

test('summary handles a student with no progress', () => {
  assert.match(buildReportSummary(student), /No completed tasks/);
});

test('CSV neutralises formulas', () => {
  assert.match(toCsv([student]), /"'=Ali"/);
});
