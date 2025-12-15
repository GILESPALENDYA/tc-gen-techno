
import { GoogleGenAI, Type } from "@google/genai";
import type { TestScenario } from '../types';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
};

const testCaseSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING, description: "A unique identifier for the test case, e.g., 'TC-UI-001'." },
        objective: { type: Type.STRING, description: "A brief description of what this test case is trying to verify." },
        steps: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "A list of actions to perform for the test."
        },
        expectedResult: { type: Type.STRING, description: "The expected outcome after performing the steps." },
    },
    required: ["id", "objective", "steps", "expectedResult"],
};

const testScenariosSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            category: {
                type: Type.STRING,
                description: "The category of the test scenario. Must be one of: 'UI/UX', 'Functional', 'Input Validation', 'Interactions', 'Data Upload', 'General'.",
                enum: ['UI/UX', 'Functional', 'Input Validation', 'Interactions', 'Data Upload', 'General'],
            },
            scenario: { type: Type.STRING, description: "A high-level description of the scenario being tested." },
            testCases: {
                type: Type.ARRAY,
                items: testCaseSchema,
            },
        },
        required: ["category", "scenario", "testCases"],
    },
};

export const generateTestCasesFromImage = async (
  imageFile: File,
  templateImageFile: File | null,
  additionalContext: string,
  language: 'en' | 'id'
): Promise<TestScenario[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({ apiKey });

  const uiImageBase64 = await fileToBase64(imageFile);

  // Construct parts. First part is always the UI image (required).
  const parts: any[] = [
    {
      inlineData: {
        mimeType: imageFile.type,
        data: uiImageBase64,
      },
    },
  ];

  // If a template image is provided, add it as the second part.
  if (templateImageFile) {
    const templateImageBase64 = await fileToBase64(templateImageFile);
    parts.push({
      inlineData: {
        mimeType: templateImageFile.type,
        data: templateImageBase64,
      },
    });
  }

  const languageInstruction = language === 'id' 
    ? "Generate the entire JSON output, including all text values for scenarios, objectives, steps, and expected results, in Indonesian."
    : "Generate the entire JSON output, including all text values for scenarios, objectives, steps, and expected results, in English.";

  const imageTemplateInstruction = templateImageFile
    ? `VISUAL TEMPLATE REFERENCE: The SECOND image provided is a screenshot of the user's Excel/Spreadsheet template. Use this image to understand the visual style, tone, and granularity of the content they expect.`
    : '';

  const prompt = `
    You are an expert Senior QA Engineer specializing in manual testing for web and mobile applications.
    Your task is to analyze the provided user interface screenshot (the FIRST image) and generate a comprehensive set of test scenarios and test cases.
    
    The goal is to cover UI/UX, functionality, button interactions, input validation, data upload, and any other relevant testing areas.
    The generated test cases must be clear, concise, and easy for a manual tester to execute.
    
    ${languageInstruction}
    
    ${additionalContext ? `User has provided additional context: "${additionalContext}". Pay close attention to this.`: ''}

    ${imageTemplateInstruction}
    
    Generate the test plan based strictly on the elements visible in the UI screenshot.
    Return the output as a valid JSON array of test scenarios that adheres to the provided schema. Do not output any markdown formatting or any text outside of the JSON structure.
  `;

  // Add prompt as the last part
  parts.unshift({ text: prompt });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: parts,
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: testScenariosSchema,
    },
  });

  if (!response.text) {
    throw new Error("API returned an empty response.");
  }
  
  try {
    const jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText);
    return parsed as TestScenario[];
  } catch (e) {
    console.error("Failed to parse JSON response:", response.text);
    throw new Error("The AI returned an invalid format. Please try again.");
  }
};
