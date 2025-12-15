
export interface TestCase {
  id: string;
  objective: string;
  steps: string[];
  expectedResult: string;
}

export interface TestScenario {
  category: 'UI/UX' | 'Functional' | 'Input Validation' | 'Interactions' | 'Data Upload' | 'General';
  scenario: string;
  testCases: TestCase[];
}
